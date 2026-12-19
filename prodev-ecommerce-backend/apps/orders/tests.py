import hashlib
import hmac
import json
from decimal import Decimal
from unittest.mock import MagicMock, patch

from django.contrib.auth import get_user_model
from django.test import override_settings
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from apps.catalog.models import Category, Product
from apps.orders.models import Order, PaymentChannel, ShippingZone

User = get_user_model()


@override_settings(PAYSTACK_SECRET_KEY='sk_test_mock_secret')
class StoreCriticalFlowsTests(APITestCase):
    def setUp(self):
        self.owner = User.objects.create_superuser(
            username='owner_test',
            email='owner@test.com',
            password='password123',
        )
        self.staff = User.objects.create_user(
            username='staff_test',
            email='staff@test.com',
            password='password123',
            is_staff=True,
            is_superuser=False,
        )

        self.category = Category.objects.create(name='Raw Bundles')
        self.product = Product.objects.create(
            name='22" Raw Vietnamese Body Wave',
            category=self.category,
            price=Decimal('250000.00'),
            stock_quantity=5,
            weight_grams=1000,
            description='Single donor raw hair.',
            is_active=True,
        )

        self.zone = ShippingZone.objects.create(
            name='UK & Ireland',
            countries=[{'name': 'United Kingdom', 'iso': 'GB'}],
            rate_up_to_2kg=Decimal('45000.00'),
            rate_above_2kg=Decimal('60000.00'),
            is_active=True,
        )

        self.channel = PaymentChannel.objects.create(
            name='Moniepoint',
            account_number_or_handle='1234567890',
            instructions='Transfer to Nature Wig Shop.',
            is_active=True,
        )

    def test_shipping_fee_weight_brackets(self):
        self.assertEqual(self.zone.calculate_fee(1000), 45000)   # 1.0 kg
        self.assertEqual(self.zone.calculate_fee(2000), 45000)   # 2.0 kg
        self.assertEqual(self.zone.calculate_fee(2500), 60000)   # 2.5 kg
        self.assertEqual(self.zone.calculate_fee(
            3000), 75000)   # 3.0 kg (+15k step)

    def test_staff_blocked_from_owner_endpoints(self):
        self.client.force_authenticate(user=self.staff)

        res_staff = self.client.get('/api/auth/staff/')
        self.assertEqual(res_staff.status_code, status.HTTP_403_FORBIDDEN)

        res_zone = self.client.patch(
            f'/api/shipping-zones/{self.zone.id}/',
            {'rate_up_to_2kg': 1000},
            format='json',
        )
        self.assertEqual(res_zone.status_code, status.HTTP_403_FORBIDDEN)

        res_chan = self.client.delete(
            f'/api/payment-channels/{self.channel.id}/')
        self.assertEqual(res_chan.status_code, status.HTTP_403_FORBIDDEN)

    def test_owner_can_access_staff_and_settings(self):
        self.client.force_authenticate(user=self.owner)

        res_staff = self.client.get('/api/auth/staff/')
        self.assertEqual(res_staff.status_code, status.HTTP_200_OK)

        res_zone = self.client.patch(
            f'/api/shipping-zones/{self.zone.id}/',
            {'rate_up_to_2kg': 50000},
            format='json',
        )
        self.assertEqual(res_zone.status_code, status.HTTP_200_OK)

    @patch('apps.orders.views.requests.post')
    def test_paystack_initialize_blocks_price_tampering(self, mock_post):
        mock_resp = MagicMock()
        mock_resp.ok = True
        mock_resp.json.return_value = {
            'status': True,
            'data': {
                'access_code': 'acc_test_123',
                'authorization_url': 'https://checkout.paystack.com/test',
            },
        }
        mock_post.return_value = mock_resp

        res = self.client.post(
            reverse('paystack-initialize'),
            {
                'customer_name': 'Ada Test',
                'customer_email': 'ada@test.com',
                'customer_phone': '+447700900077',
                'shipping_zone': str(self.zone.id),
                'shipping_country': 'United Kingdom',
                'shipping_address': '10 Downing St',
                'cart_items': [
                    {
                        'product_id': str(self.product.id),
                        'quantity': 1,
                        'unit_price_ngn': 100,  # tampered low price
                        'weight_grams': 1000,
                    }
                ],
            },
            format='json',
        )

        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        order = Order.objects.get(order_number=res.data['order_number'])
        self.assertEqual(order.subtotal_ngn, Decimal('250000.00'))
        self.assertEqual(order.shipping_fee_ngn, Decimal('45000.00'))
        self.assertEqual(order.total_ngn, Decimal('295000.00'))

    def test_paystack_initialize_blocks_overselling(self):
        res = self.client.post(
            reverse('paystack-initialize'),
            {
                'customer_name': 'Ada Test',
                'customer_email': 'ada@test.com',
                'customer_phone': '+447700900077',
                'shipping_zone': str(self.zone.id),
                'shipping_country': 'United Kingdom',
                'shipping_address': '10 Downing St',
                'cart_items': [
                    {
                        'product_id': str(self.product.id),
                        'quantity': 99,  # only 5 in stock
                        'unit_price_ngn': 250000,
                        'weight_grams': 1000,
                    }
                ],
            },
            format='json',
        )
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_paystack_webhook_rejects_bad_signature(self):
        body = json.dumps({'event': 'charge.success',
                          'data': {}}).encode('utf-8')
        res = self.client.post(
            reverse('paystack-webhook'),
            data=body,
            content_type='application/json',
            HTTP_X_PAYSTACK_SIGNATURE='invalid_sig',
        )
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_paystack_webhook_confirms_and_deducts_stock_once(self):
        order = Order.objects.create(
            customer_name='Ada Test',
            customer_email='ada@test.com',
            customer_phone='+447700900077',
            shipping_zone=self.zone,
            shipping_zone_label=self.zone.name,
            shipping_country='United Kingdom',
            shipping_address='10 Downing St',
            payment_provider='PAYSTACK',
            paystack_reference='NWS-PS-TESTREF001',
            subtotal_ngn=Decimal('250000.00'),
            shipping_fee_ngn=Decimal('45000.00'),
            total_ngn=Decimal('295000.00'),
            status='PENDING_VERIFICATION',
        )
        order.items.create(
            product=self.product,
            product_name=self.product.name,
            unit_price_ngn=Decimal('250000.00'),
            weight_grams=1000,
            quantity=2,
        )

        payload = json.dumps({
            'event': 'charge.success',
            'data': {
                'reference': 'NWS-PS-TESTREF001',
                'amount': 29500000,
            },
        }).encode('utf-8')

        sig = hmac.new(
            b'sk_test_mock_secret',
            payload,
            hashlib.sha512,
        ).hexdigest()

        # First webhook call
        res1 = self.client.post(
            reverse('paystack-webhook'),
            data=payload,
            content_type='application/json',
            HTTP_X_PAYSTACK_SIGNATURE=sig,
        )
        self.assertEqual(res1.status_code, status.HTTP_200_OK)

        # Duplicate webhook retry
        res2 = self.client.post(
            reverse('paystack-webhook'),
            data=payload,
            content_type='application/json',
            HTTP_X_PAYSTACK_SIGNATURE=sig,
        )
        self.assertEqual(res2.status_code, status.HTTP_200_OK)

        order.refresh_from_db()
        self.product.refresh_from_db()
        self.assertEqual(order.status, 'CONFIRMED')
        self.assertTrue(order.stock_deducted)
        self.assertEqual(self.product.stock_quantity, 3)  # 5 - 2, not 5 - 4
