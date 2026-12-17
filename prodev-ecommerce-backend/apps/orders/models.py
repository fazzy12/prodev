import math
import uuid
from django.db import models
from apps.catalog.models import Product


class ShippingZone(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=180, unique=True)
    countries = models.JSONField(
        default=list,
        blank=True,
        help_text='List of {"name": "United Kingdom", "iso": "GB"} objects for dynamic flag & search display.',
    )
    rate_up_to_2kg = models.DecimalField(max_digits=12, decimal_places=2)
    rate_above_2kg = models.DecimalField(max_digits=12, decimal_places=2)
    is_active = models.BooleanField(default=True)
    order = models.PositiveIntegerField(default=0)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['order', 'name']

    def calculate_fee(self, total_weight_grams: int) -> int:
        weight_kg = max(0.5, total_weight_grams / 1000.0)
        base_2kg = int(self.rate_up_to_2kg)
        base_2_5kg = int(self.rate_above_2kg)
        if weight_kg <= 2.0:
            return base_2kg
        if weight_kg <= 2.5:
            return base_2_5kg
        extra_blocks = math.ceil((weight_kg - 2.5) / 0.5)
        step_fee = max(0, base_2_5kg - base_2kg)
        return base_2_5kg + (extra_blocks * step_fee)

    def __str__(self):
        return self.name


class PaymentChannel(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=120, unique=True)
    account_number_or_handle = models.CharField(max_length=120, blank=True)
    instructions = models.TextField(
        help_text='Bank name, account name, SWIFT code, or remittance receiver instructions.'
    )
    is_active = models.BooleanField(default=True)
    order = models.PositiveIntegerField(default=0)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['order', 'name']

    def __str__(self):
        return self.name


class Order(models.Model):
    PROVIDER_CHOICES = [
        ('MANUAL', 'Manual Bank Transfer / Remittance'),
        ('PAYSTACK', 'Paystack Instant Checkout'),
    ]

    STATUS_CHOICES = [
        ('PENDING_VERIFICATION', 'Pending Payment Verification'),
        ('CONFIRMED', 'Payment Confirmed'),
        ('PROCESSING', 'In Production / Wigging'),
        ('DISPATCHED', 'Dispatched via DHL'),
        ('DELIVERED', 'Delivered'),
        ('CANCELLED', 'Cancelled'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    order_number = models.CharField(max_length=24, unique=True, blank=True)
    customer_name = models.CharField(max_length=160)
    customer_email = models.EmailField()
    customer_phone = models.CharField(max_length=50)

    shipping_zone = models.ForeignKey(
        ShippingZone,
        related_name='orders',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
    )
    shipping_zone_label = models.CharField(max_length=180, blank=True)
    shipping_country = models.CharField(max_length=100)
    shipping_address = models.TextField()

    payment_provider = models.CharField(
        max_length=16,
        choices=PROVIDER_CHOICES,
        default='MANUAL',
    )
    payment_channel = models.ForeignKey(
        PaymentChannel,
        related_name='orders',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
    )
    payment_method_label = models.CharField(max_length=120, blank=True)
    payment_reference = models.CharField(max_length=180, blank=True)
    paystack_reference = models.CharField(
        max_length=120,
        unique=True,
        null=True,
        blank=True,
    )

    total_weight_grams = models.PositiveIntegerField(default=1000)
    subtotal_ngn = models.DecimalField(max_digits=12, decimal_places=2)
    shipping_fee_ngn = models.DecimalField(max_digits=12, decimal_places=2)
    total_ngn = models.DecimalField(max_digits=12, decimal_places=2)

    status = models.CharField(
        max_length=30, choices=STATUS_CHOICES, default='PENDING_VERIFICATION'
    )
    stock_deducted = models.BooleanField(default=False)
    staff_notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.order_number:
            self.order_number = f'NWS-{uuid.uuid4().hex[:8].upper()}'
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.order_number} · {self.customer_name}'


class OrderItem(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    order = models.ForeignKey(
        Order, related_name='items', on_delete=models.CASCADE
    )
    product = models.ForeignKey(
        Product, related_name='order_items', on_delete=models.SET_NULL, null=True
    )
    product_name = models.CharField(max_length=220)
    selected_options = models.CharField(max_length=255, blank=True)
    unit_price_ngn = models.DecimalField(max_digits=12, decimal_places=2)
    weight_grams = models.PositiveIntegerField(default=300)
    quantity = models.PositiveIntegerField(default=1)

    def __str__(self):
        return f'{self.quantity}x {self.product_name}'
