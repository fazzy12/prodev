from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import (
    CategoryViewSet,
    HeroSlideViewSet,
    ImageUploadView,
    ProductViewSet,
    PromoBannerViewSet,
    ProductReviewViewSet,
)

router = DefaultRouter()
router.register(r'categories', CategoryViewSet, basename='category')
router.register(r'products', ProductViewSet, basename='product')
router.register(r'promos', PromoBannerViewSet, basename='promo')
router.register(r'hero-slides', HeroSlideViewSet, basename='hero-slide')
router.register(r'reviews', ProductReviewViewSet, basename='product-review')

urlpatterns = [
    path('upload-image/', ImageUploadView.as_view(), name='upload-image'),
    path('', include(router.urls)),
]
