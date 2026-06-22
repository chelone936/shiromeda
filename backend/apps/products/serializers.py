from rest_framework import serializers

from apps.accounts.serializers import SellerProfileSerializer

from .models import Category, Product, ProductImage


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name", "slug", "description"]


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ["id", "image", "alt_text", "is_primary", "order"]


class ProductListSerializer(serializers.ModelSerializer):
    seller_name = serializers.CharField(source="seller.seller_profile.shop_name", read_only=True)
    seller_verified = serializers.BooleanField(source="seller.is_verified_seller", read_only=True)
    seller_rating = serializers.DecimalField(
        source="seller.seller_profile.rating", max_digits=3, decimal_places=2, read_only=True
    )
    category_name = serializers.CharField(source="category.name", read_only=True)
    primary_image = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            "id",
            "title",
            "price",
            "negotiable",
            "is_preorder_only",
            "is_featured",
            "seller_name",
            "seller_verified",
            "seller_rating",
            "category_name",
            "primary_image",
            "fabric",
        ]

    def get_primary_image(self, obj):
        img = obj.images.filter(is_primary=True).first() or obj.images.first()
        if img and img.image:
            request = self.context.get("request")
            if request:
                return request.build_absolute_uri(img.image.url)
            return img.image.url
        return None


class ProductDetailSerializer(ProductListSerializer):
    seller_profile = SellerProfileSerializer(source="seller.seller_profile", read_only=True)
    images = ProductImageSerializer(many=True, read_only=True)
    category = CategorySerializer(read_only=True)
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.all(), source="category", write_only=True, required=False
    )

    class Meta(ProductListSerializer.Meta):
        fields = ProductListSerializer.Meta.fields + [
            "description",
            "stock",
            "sizes",
            "images",
            "seller_profile",
            "category",
            "category_id",
            "created_at",
        ]
        read_only_fields = ["created_at"]


class ProductCreateSerializer(serializers.ModelSerializer):
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.all(), source="category", required=False, allow_null=True
    )

    class Meta:
        model = Product
        fields = [
            "title",
            "description",
            "price",
            "stock",
            "negotiable",
            "is_preorder_only",
            "is_featured",
            "fabric",
            "sizes",
            "category_id",
        ]

    def create(self, validated_data):
        validated_data["seller"] = self.context["request"].user
        return super().create(validated_data)
