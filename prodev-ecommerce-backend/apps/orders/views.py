import hashlib
import hmac
import json
import uuid
from decimal import Decimal

import requests
from django.conf import settings
from django.db import transaction
from django.db.models import F
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt
from rest_framework import mixins, permissions, status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.decorators import action

from apps.catalog.models import Product
from apps.catalog.permissions import IsStaffOrReadOnly, IsOwnerOnly
from .models import Order, OrderItem, PaymentChannel, ShippingZone
from .serializers import (
    OrderSerializer,
    PaymentChannelSerializer,
    ShippingZoneSerializer,
)


def _is_staff(user) -> bool:
    return bool(
        user
        and user.is_authenticated
        and (user.is_staff or user.is_superuser or getattr(user, 'is_admin', False))
    )


def _finalize_paid_order(order: Order, paystack_ref: str) -> Order:
    with transaction.atomic():
        locked = Order.objects.select_for_update().get(pk=order.pk)
        if locked.status == 'PENDING_VERIFICATION':
            locked.status = 'CONFIRMED'
        locked.payment_reference = paystack_ref
        if not locked.stock_deducted:
            for item in locked.items.select_related('product').all():
                if item.product_id:
                    Product.objects.filter(pk=item.product_id).update(
                        stock_quantity=F('stock_quantity') - item.quantity
                    )
            locked.stock_deducted = True
        locked.save()
        return locked


class ShippingZoneViewSet(viewsets.ModelViewSet):
    serializer_class = ShippingZoneSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.AllowAny()]
        return [IsOwnerOnly()]

    def get_queryset(self):
        qs = ShippingZone.objects.all()
        if _is_staff(self.request.user):
            return qs
        return qs.filter(is_active=True)


class PaymentChannelViewSet(viewsets.ModelViewSet):
    serializer_class = PaymentChannelSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.AllowAny()]
        return [IsOwnerOnly()]

    def get_queryset(self):
        qs = PaymentChannel.objects.all()
        if _is_staff(self.request.user):
            return qs
        return qs.filter(is_active=True)


class OrderViewSet(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    viewsets.GenericViewSet,
):
    queryset = Order.objects.prefetch_related('items').all()
    serializer_class = OrderSerializer

    def get_permissions(self):
        if self.action == 'create':
            return [permissions.AllowAny()]
        return [IsStaffOrReadOnly()]

    @action(
        detail=False,
        methods=['get'],
        url_path='my-orders',
        permission_classes=[permissions.IsAuthenticated],
    )
    def my_orders(self, request):
        """Return orders belonging to the currently logged-in customer (matched by email)."""
        user_email = (request.user.email or '').strip()
        if not user_email:
            return Response([])

        qs = (
            Order.objects.filter(customer_email__iexact=user_email)
            .prefetch_related('items')
            .order_by('-created_at')
        )
        serializer = self.get_serializer(qs, many=True)
        return Response(serializer.data)



class PaystackInitializeView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request, *args, **kwargs):
        secret_key = getattr(settings, 'PAYSTACK_SECRET_KEY', '')
        if not secret_key:
            return Response(
                {'detail': 'Paystack is not configured on the server yet.'},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        data = request.data
        customer_name = (data.get('customer_name') or '').strip()
        customer_email = (data.get('customer_email') or '').strip()
        customer_phone = (data.get('customer_phone') or '').strip()
        shipping_country = (data.get('shipping_country') or '').strip()
        shipping_address = (data.get('shipping_address') or '').strip()
        zone_id = data.get('shipping_zone')
        cart_items = data.get('cart_items') or []

        if not all([customer_name, customer_email, customer_phone, shipping_address, zone_id]):
            return Response(
                {'detail': 'Please complete all customer and delivery fields.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not cart_items:
            return Response(
                {'detail': 'Your hair bag is empty.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            zone = ShippingZone.objects.get(pk=zone_id, is_active=True)
        except ShippingZone.DoesNotExist:
            return Response(
                {'detail': 'Invalid delivery zone selected.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        subtotal = Decimal('0.00')
        total_weight = 0
        validated_lines = []

        for raw_item in cart_items:
            try:
                product = Product.objects.get(
                    pk=raw_item.get('product_id'), is_active=True)
            except Product.DoesNotExist:
                return Response(
                    {'detail': 'One or more products in your bag are no longer available.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            qty = max(1, int(raw_item.get('quantity', 1)))
            if product.stock_quantity < qty:
                return Response(
                    {'detail': f'Only {product.stock_quantity} unit(s) of {product.name} left in stock.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            unit_price = Decimal(
                str(raw_item.get('unit_price_ngn', product.price)))
            if unit_price < product.price:
                unit_price = product.price

            weight = int(raw_item.get('weight_grams')
                         or product.weight_grams or 300)
            subtotal += unit_price * qty
            total_weight += weight * qty
            validated_lines.append({
                'product': product,
                'product_name': product.name,
                'selected_options': (raw_item.get('selected_options') or '')[:255],
                'unit_price_ngn': unit_price,
                'weight_grams': weight,
                'quantity': qty,
            })

        shipping_fee = Decimal(str(zone.calculate_fee(total_weight)))
        grand_total = subtotal + shipping_fee
        paystack_ref = f'NWS-PS-{uuid.uuid4().hex[:12].upper()}'

        order = Order.objects.create(
            customer_name=customer_name,
            customer_email=customer_email,
            customer_phone=customer_phone,
            shipping_zone=zone,
            shipping_zone_label=zone.name,
            shipping_country=shipping_country,
            shipping_address=shipping_address,
            payment_provider='PAYSTACK',
            payment_method_label='Paystack (Card / Bank / USSD)',
            payment_reference=paystack_ref,
            paystack_reference=paystack_ref,
            total_weight_grams=total_weight,
            subtotal_ngn=subtotal,
            shipping_fee_ngn=shipping_fee,
            total_ngn=grand_total,
            status='PENDING_VERIFICATION',
        )

        OrderItem.objects.bulk_create([
            OrderItem(
                order=order,
                product=line['product'],
                product_name=line['product_name'],
                selected_options=line['selected_options'],
                unit_price_ngn=line['unit_price_ngn'],
                weight_grams=line['weight_grams'],
                quantity=line['quantity'],
            )
            for line in validated_lines
        ])

        amount_kobo = int(grand_total * 100)
        try:
            ps_resp = requests.post(
                'https://api.paystack.co/transaction/initialize',
                headers={
                    'Authorization': f'Bearer {secret_key}',
                    'Content-Type': 'application/json',
                },
                json={
                    'email': customer_email,
                    'amount': amount_kobo,
                    'currency': 'NGN',
                    'reference': paystack_ref,
                    'metadata': {
                        'order_number': order.order_number,
                        'customer_name': customer_name,
                        'customer_phone': customer_phone,
                        'shipping_country': shipping_country,
                    },
                },
                timeout=15,
            )
            ps_data = ps_resp.json()
        except requests.RequestException:
            return Response(
                {'detail': 'Unable to reach Paystack right now. Please try again or use Bank Transfer.'},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        if not ps_resp.ok or not ps_data.get('status'):
            return Response(
                {'detail': ps_data.get(
                    'message', 'Paystack initialization failed.')},
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response(
            {
                'order_number': order.order_number,
                'reference': paystack_ref,
                'access_code': ps_data['data']['access_code'],
                'authorization_url': ps_data['data']['authorization_url'],
            },
            status=status.HTTP_201_CREATED,
        )


class PaystackVerifyView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request, *args, **kwargs):
        secret_key = getattr(settings, 'PAYSTACK_SECRET_KEY', '')
        reference = (request.data.get('reference') or '').strip()
        if not reference:
            return Response(
                {'detail': 'Payment reference is required.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            order = Order.objects.get(paystack_reference=reference)
        except Order.DoesNotExist:
            return Response(
                {'detail': 'Order not found for this Paystack reference.'},
                status=status.HTTP_404_NOT_FOUND,
            )

        if order.status == 'CONFIRMED' and order.stock_deducted:
            return Response({
                'order_number': order.order_number,
                'status': order.status,
            })

        try:
            ps_resp = requests.get(
                f'https://api.paystack.co/transaction/verify/{reference}',
                headers={'Authorization': f'Bearer {secret_key}'},
                timeout=15,
            )
            ps_data = ps_resp.json()
        except requests.RequestException:
            return Response(
                {'detail': 'Could not verify payment with Paystack right now.'},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        tx_data = ps_data.get('data') or {}
        expected_kobo = int(order.total_ngn * 100)

        if (
            ps_resp.ok
            and ps_data.get('status')
            and tx_data.get('status') == 'success'
            and int(tx_data.get('amount', 0)) >= expected_kobo
        ):
            confirmed = _finalize_paid_order(order, reference)
            return Response({
                'order_number': confirmed.order_number,
                'status': confirmed.status,
            })

        return Response(
            {'detail': 'Payment has not been completed on Paystack yet.'},
            status=status.HTTP_400_BAD_REQUEST,
        )


@method_decorator(csrf_exempt, name='dispatch')
class PaystackWebhookView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request, *args, **kwargs):
        secret_key = getattr(settings, 'PAYSTACK_SECRET_KEY', '')
        signature = request.headers.get('x-paystack-signature', '')
        computed = hmac.new(
            secret_key.encode('utf-8'),
            request.body,
            hashlib.sha512,
        ).hexdigest()

        if not hmac.compare_digest(computed, signature):
            return Response(status=status.HTTP_401_UNAUTHORIZED)

        payload = json.loads(request.body.decode('utf-8') or '{}')
        if payload.get('event') == 'charge.success':
            tx_data = payload.get('data') or {}
            reference = tx_data.get('reference')
            if reference:
                order = Order.objects.filter(
                    paystack_reference=reference).first()
                if order and int(tx_data.get('amount', 0)) >= int(order.total_ngn * 100):
                    _finalize_paid_order(order, reference)

        return Response({'received': True}, status=status.HTTP_200_OK)
#test