from rest_framework.permissions import BasePermission, SAFE_METHODS
from rest_framework import permissions


class IsStaffOrReadOnly(BasePermission):
    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_authenticated and request.user.is_staff)


class IsOwnerOnly(permissions.BasePermission):
    """Only allows superusers (Store Owners) to manage staff and payment/shipping settings."""

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_superuser
        )
