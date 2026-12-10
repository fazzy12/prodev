from rest_framework import mixins, permissions, viewsets
from apps.catalog.permissions import IsStaffOrReadOnly
from .models import Order, PaymentChannel, ShippingZone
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


class ShippingZoneViewSet(viewsets.ModelViewSet):
    serializer_class = ShippingZoneSerializer
    permission_classes = [IsStaffOrReadOnly]

    def get_queryset(self):
        qs = ShippingZone.objects.all()
        if _is_staff(self.request.user):
            return qs
        return qs.filter(is_active=True)


class PaymentChannelViewSet(viewsets.ModelViewSet):
    serializer_class = PaymentChannelSerializer
    permission_classes = [IsStaffOrReadOnly]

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
