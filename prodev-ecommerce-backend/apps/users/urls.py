from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    FlexibleTokenObtainPairView,
    MeView,
    RegisterView,
    StaffMemberViewSet,
)

router = DefaultRouter()
router.register(r'staff', StaffMemberViewSet, basename='staff-member')

urlpatterns = [
    path('register/', RegisterView.as_view(), name='auth-register'),
    path('login/', FlexibleTokenObtainPairView.as_view(), name='auth-login'),
    path('token/', FlexibleTokenObtainPairView.as_view(), name='auth-token'),
    path('refresh/', TokenRefreshView.as_view(), name='auth-refresh'),
    path('me/', MeView.as_view(), name='auth-me'),
    path('', include(router.urls)),
]
