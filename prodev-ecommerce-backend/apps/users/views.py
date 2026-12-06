from django.contrib.auth import get_user_model
from rest_framework import generics
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView
from .serializers import RegisterSerializer, FlexibleTokenObtainPairSerializer

User = get_user_model()


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = [AllowAny]
    serializer_class = RegisterSerializer


class FlexibleTokenObtainPairView(TokenObtainPairView):
    serializer_class = FlexibleTokenObtainPairSerializer


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        is_staff_member = bool(
            user.is_staff or user.is_superuser or getattr(
                user, 'is_admin', False)
        )
        return Response({
            'id': str(user.id),
            'email': user.email,
            'username': getattr(user, 'username', user.email),
            'is_staff': is_staff_member,
            'is_superuser': bool(user.is_superuser or getattr(user, 'is_admin', False)),
        })
