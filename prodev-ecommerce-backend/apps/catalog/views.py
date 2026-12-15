import os
import uuid
from django.core.files.storage import default_storage
from rest_framework import permissions, status, viewsets
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from .filters import ProductFilter
from .models import Category, HeroSlide, Product, ProductReview, PromoBanner
from .permissions import IsStaffOrReadOnly
from .serializers import (
    CategorySerializer,
    HeroSlideSerializer,
    ProductSerializer,
    PromoBannerSerializer,
    ProductReviewSerializer,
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

    def post(self, request, *args, **kwargs):
        image_file = request.FILES.get('image')
        if not image_file:
            return Response(
                {'detail': 'No image file provided under the "image" field.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not image_file.content_type or not image_file.content_type.startswith('image/'):
            return Response(
                {'detail': 'Invalid file type. Only image uploads are allowed.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if image_file.size > 10 * 1024 * 1024:
            return Response(
                {'detail': 'Image exceeds maximum size of 10MB.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        ext = os.path.splitext(image_file.name)[1].lower() or '.jpg'
        filename = f'products/{uuid.uuid4().hex}{ext}'
        saved_path = default_storage.save(filename, image_file)
        file_url = default_storage.url(saved_path)

        if not file_url.startswith(('http://', 'https://')):
            file_url = request.build_absolute_uri(file_url)

        return Response({'image_url': file_url}, status=status.HTTP_201_CREATED)


class ProductReviewViewSet(viewsets.ModelViewSet):
    serializer_class = ProductReviewSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        qs = ProductReview.objects.select_related('product').all()
        if not (self.request.user and self.request.user.is_staff):
            qs = qs.filter(is_approved=True)
        product_id = self.request.query_params.get('product')
        if product_id:
            qs = qs.filter(product_id=product_id)
        return qs

    def get_permissions(self):
        if self.action in ['update', 'partial_update', 'destroy']:
            return [IsStaffOrReadOnly()]
        return [permissions.AllowAny()]
