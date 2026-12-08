import os
import uuid
from django.core.files.storage import default_storage
from rest_framework import status, viewsets
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from .filters import ProductFilter
from .models import Category, HeroSlide, Product, PromoBanner
from .permissions import IsStaffOrReadOnly
from .serializers import (
    CategorySerializer,
    HeroSlideSerializer,
    ProductSerializer,
    PromoBannerSerializer,
)

ALLOWED_IMAGE_TYPES = {'image/jpeg', 'image/png', 'image/webp', 'image/gif'}
MAX_IMAGE_SIZE = 10 * 1024 * 1024  # 10 MB


def _is_staff_member(user) -> bool:
    return bool(
        user
        and user.is_authenticated
        and (user.is_staff or user.is_superuser or getattr(user, 'is_admin', False))
    )


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [IsStaffOrReadOnly]
    lookup_field = 'slug'


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.select_related('category').all()
    serializer_class = ProductSerializer
    permission_classes = [IsStaffOrReadOnly]
    filterset_class = ProductFilter
    search_fields = ['name', 'description', 'category__name']
    ordering_fields = ['price', 'created_at', 'name']
    lookup_field = 'slug'

    def get_queryset(self):
        qs = super().get_queryset()
        if _is_staff_member(self.request.user):
            return qs
        return qs.filter(is_active=True)


class PromoBannerViewSet(viewsets.ModelViewSet):
    queryset = PromoBanner.objects.all()
    serializer_class = PromoBannerSerializer
    permission_classes = [IsStaffOrReadOnly]

    def get_queryset(self):
        qs = super().get_queryset()
        if _is_staff_member(self.request.user):
            return qs
        return qs.filter(is_active=True)


class HeroSlideViewSet(viewsets.ModelViewSet):
    queryset = HeroSlide.objects.all()
    serializer_class = HeroSlideSerializer
    permission_classes = [IsStaffOrReadOnly]

    def get_queryset(self):
        qs = super().get_queryset()
        if _is_staff_member(self.request.user):
            return qs
        return qs.filter(is_active=True)


class ImageUploadView(APIView):
    permission_classes = [IsStaffOrReadOnly]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        file_obj = request.FILES.get('image')
        if not file_obj:
            return Response(
                {'detail': 'No image file provided under key "image".'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if file_obj.content_type not in ALLOWED_IMAGE_TYPES:
            return Response(
                {'detail': 'Unsupported image format. Please upload PNG, JPG, or WEBP.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if file_obj.size > MAX_IMAGE_SIZE:
            return Response(
                {'detail': 'Image exceeds maximum 10MB file size.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        ext = os.path.splitext(file_obj.name)[1].lower() or '.jpg'
        filename = f'products/{uuid.uuid4().hex}{ext}'
        saved_path = default_storage.save(filename, file_obj)
        file_url = default_storage.url(saved_path)

        if file_url.startswith('/'):
            file_url = request.build_absolute_uri(file_url)

        return Response({'image_url': file_url}, status=status.HTTP_201_CREATED)
