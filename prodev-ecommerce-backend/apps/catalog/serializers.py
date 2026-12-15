from rest_framework import serializers
from .models import Category, Product, PromoBanner, HeroSlide, ProductReview


class CategorySerializer(serializers.ModelSerializer):
    product_count = serializers.IntegerField(
        source='products.count', read_only=True
    )

    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'description', 'product_count']
        read_only_fields = ['id', 'slug', 'product_count']


class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(
        source='category.name', read_only=True
    )
    category_slug = serializers.CharField(
        source='category.slug', read_only=True
    )
    is_in_stock = serializers.BooleanField(read_only=True)

    class Meta:
        model = Product
        fields = [
            'id',
            'category',
            'category_name',
            'category_slug',
            'name',
            'slug',
            'description',
            'price',
            'stock_quantity',
            'weight_grams',
            'customization_options',
            'is_in_stock',
            'image_url',
            'is_active',
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'slug',
            'category_name',
            'category_slug',
            'is_in_stock',
            'created_at',
            'updated_at',
        ]


class PromoBannerSerializer(serializers.ModelSerializer):
    class Meta:
        model = PromoBanner
        fields = ['id', 'text', 'cta', 'category_slug', 'is_active', 'order']
        read_only_fields = ['id']


class HeroSlideSerializer(serializers.ModelSerializer):
    class Meta:
        model = HeroSlide
        fields = [
            'id',
            'tab_label',
            'eyebrow',
            'line1',
            'line2',
            'accent',
            'cta_text',
            'category_slug',
            'image_url',
            'is_active',
            'order',
        ]
        read_only_fields = ['id']


class ProductReviewSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    product_slug = serializers.CharField(source='product.slug', read_only=True)

    class Meta:
        model = ProductReview
        fields = [
            'id',
            'product',
            'product_name',
            'product_slug',
            'customer_name',
            'customer_location',
            'rating',
            'title',
            'comment',
            'is_verified_buyer',
            'is_approved',
            'created_at',
        ]
        read_only_fields = [
            'id',
            'product_name',
            'product_slug',
            'is_verified_buyer',
            'created_at',
        ]

    def validate_rating(self, value):
        if value < 1 or value > 5:
            raise serializers.ValidationError(
                'Rating must be between 1 and 5 stars.')
        return value
