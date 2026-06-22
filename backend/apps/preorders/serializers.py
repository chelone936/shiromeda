from rest_framework import serializers

from apps.products.serializers import ProductListSerializer

from .models import PreorderRequest


class PreorderSerializer(serializers.ModelSerializer):
    product = ProductListSerializer(read_only=True)
    product_id = serializers.IntegerField(write_only=True, required=False, allow_null=True)
    seller_id = serializers.IntegerField(write_only=True, required=False, allow_null=True)
    buyer_username = serializers.CharField(source="buyer.username", read_only=True)
    seller_name = serializers.SerializerMethodField()

    class Meta:
        model = PreorderRequest
        fields = [
            "id",
            "title",
            "description",
            "fabric_preference",
            "size_preference",
            "quoted_price",
            "status",
            "product",
            "product_id",
            "seller_id",
            "buyer_username",
            "seller_name",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["quoted_price", "status", "created_at", "updated_at"]

    def get_seller_name(self, obj):
        if obj.seller and hasattr(obj.seller, "seller_profile"):
            return obj.seller.seller_profile.shop_name
        return None
