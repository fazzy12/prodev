from django.contrib.auth import authenticate, get_user_model
from rest_framework import serializers
from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ('id', 'email', 'username', 'password')

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'email', 'username', 'is_admin',
                  'is_staff', 'is_superuser', 'date_joined')
        read_only_fields = ('id', 'email', 'is_admin',
                            'is_staff', 'is_superuser', 'date_joined')


class FlexibleTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        login_id = (attrs.get(self.username_field) or '').strip()
        password = attrs.get('password')

        user = (
            User.objects.filter(email__iexact=login_id).first()
            if '@' in login_id
            else User.objects.filter(username__iexact=login_id).first()
        )

        if not user or not user.check_password(password) or not user.is_active:
            raise AuthenticationFailed(
                'No active account found with the given credentials')

        refresh = self.get_token(user)
        return {
            'refresh': str(refresh),
            'access': str(refresh.access_token),
        }
