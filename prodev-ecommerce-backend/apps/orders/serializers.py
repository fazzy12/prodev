from decimal import Decimal
from django.db import transaction
from rest_framework import serializers
from apps.catalog.models import Product
from .models import Order, OrderItem, PaymentChannel, ShippingZone


class ShippingZoneSerializer(serializers.ModelSerializer):
    class Meta:
        model = ShippingZone
        fields = [
            'id',
            'name',
            'countries',
            'rate_up_to_2kg',
            'rate_above_2kg',
            'is_active',
            'order',
        ]
        read_only_fields = ['id']


class PaymentChannelSerializer(serializers.ModelSerializer):
    class Meta:
        model = PaymentChannel
        fields = [
            'id',
            'name',
            'account_number_or_handle',
            'instructions',
            'is_active',
            'order',
        ]
        read_only_fields = ['id']


class OrderItemInputSerializer(serializers.Serializer):
    product_id = serializers.UUIDField()
    quantity = serializers.IntegerField(min_value=1)
    unit_price_ngn = serializers.DecimalField(max_digits=12, decimal_places=2)
    weight_grams = serializers.IntegerField(min_value=50, default=300)
    selected_options = serializers.CharField(
        max_length=255, required=False, allow_blank=True, default=''
    )


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = [
            'id',
            'product',
            'product_name',
            'selected_options',
            'unit_price_ngn',
            'weight_grams',
            'quantity',
        ]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    cart_items = OrderItemInputSerializer(many=True, write_only=True)

    class Meta:
        model = Order
        fields = [
            'id',
            'order_number',
            'customer_name',
            'customer_email',
            'customer_phone',
            'shipping_zone',
            'shipping_zone_label',
            'shipping_country',
            'shipping_address',
            'payment_channel',
            'payment_method_label',
            'payment_reference',
            'total_weight_grams',
            'subtotal_ngn',
            'shipping_fee_ngn',
            'total_ngn',
            'status',
            'staff_notes',
            'items',
            'cart_items',
            'created_at',
        ]
        read_only_fields = [
            'id',
            'order_number',
            'shipping_zone_label',
            'payment_method_label',
            'total_weight_grams',
            'subtotal_ngn',
            'shipping_fee_ngn',
            'total_ngn',
            'created_at',
        ]

    def validate_cart_items(self, value):
        if not value:
            raise serializers.ValidationError('Your shopping bag is empty.')
        return value

    @transaction.atomic
    def create(self, validated_data):
        cart_items = validated_data.pop('cart_items')
        zone = validated_data.get('shipping_zone')
        channel = validated_data.get('payment_channel')

        if not zone:
            raise serializers.ValidationError(
                {'shipping_zone': 'Please select a delivery destination zone.'}
            )
        if not channel:
            raise serializers.ValidationError(
                {'payment_channel': 'Please select a payment channel.'}
            )

        subtotal = Decimal('0.00')
        total_weight = 0
        prepared_items = []

        for entry in cart_items:
            product = (
                Product.objects.select_for_update()
                .filter(id=entry['product_id'], is_active=True)
                .first()
            )
            if not product:
                raise serializers.ValidationError(
                    {'cart_items': 'One of the selected units is no longer available.'}
                )
            qty = entry['quantity']
            if product.stock_quantity < qty:
                raise serializers.ValidationError(
                    {'cart_items': f'Only {product.stock_quantity} left for {product.name}.'}
                )

            unit_price = Decimal(entry['unit_price_ngn'])
            weight = int(entry.get('weight_grams')
                         or product.weight_grams or 300)

            subtotal += unit_price * qty
            total_weight += weight * qty

            product.stock_quantity -= qty
            product.save(update_fields=['stock_quantity'])

            prepared_items.append(
                OrderItem(
                    product=product,
                    product_name=product.name,
                    selected_options=entry.get('selected_options', ''),
                    unit_price_ngn=unit_price,
                    weight_grams=weight,
                    quantity=qty,
                )
            )

        shipping_fee = Decimal(zone.calculate_fee(total_weight))
        total = subtotal + shipping_fee

        order = Order.objects.create(
            **validated_data,
            shipping_zone_label=zone.name,
            payment_method_label=channel.name,
            total_weight_grams=total_weight,
            subtotal_ngn=subtotal,
            shipping_fee_ngn=shipping_fee,
            total_ngn=total,
        )

        for oi in prepared_items:
            oi.order = order
        OrderItem.objects.bulk_create(prepared_items)

        return order
