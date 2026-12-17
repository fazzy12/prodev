from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import (
    OrderViewSet,
    PaymentChannelViewSet,
    PaystackInitializeView,
    PaystackVerifyView,
    PaystackWebhookView,
    ShippingZoneViewSet,
)

router = DefaultRouter()
router.register(r'shipping-zones', ShippingZoneViewSet,
                basename='shipping-zone')
router.register(r'payment-channels', PaymentChannelViewSet,
                basename='payment-channel')
router.register(r'orders', OrderViewSet, basename='order')

urlpatterns = [
    path('orders/paystack/initialize/',
         PaystackInitializeView.as_view(), name='paystack-initialize'),
    path('orders/paystack/verify/',
         PaystackVerifyView.as_view(), name='paystack-verify'),
    path('orders/paystack/webhook/',
         PaystackWebhookView.as_view(), name='paystack-webhook'),
    path('', include(router.urls)),
]
