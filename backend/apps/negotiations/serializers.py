from decimal import Decimal

from django.utils import timezone
from rest_framework import serializers

from apps.products.serializers import ProductListSerializer

from .models import NegotiationOffer, NegotiationThread


class NegotiationOfferSerializer(serializers.ModelSerializer):
    offered_by_username = serializers.CharField(source="offered_by.username", read_only=True)
    is_buyer = serializers.SerializerMethodField()

    class Meta:
        model = NegotiationOffer
        fields = ["id", "amount", "message", "offered_by_username", "is_buyer", "created_at"]
        read_only_fields = ["created_at"]

    def get_is_buyer(self, obj):
        return obj.offered_by_id == obj.thread.buyer_id


class NegotiationThreadSerializer(serializers.ModelSerializer):
    product = ProductListSerializer(read_only=True)
    product_id = serializers.IntegerField(write_only=True)
    offers = NegotiationOfferSerializer(many=True, read_only=True)
    buyer_username = serializers.CharField(source="buyer.username", read_only=True)
    seller_name = serializers.CharField(source="seller.seller_profile.shop_name", read_only=True)

    class Meta:
        model = NegotiationThread
        fields = [
            "id",
            "product",
            "product_id",
            "buyer_username",
            "seller_name",
            "status",
            "agreed_price",
            "expires_at",
            "offers",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["status", "agreed_price", "expires_at", "created_at", "updated_at"]


class NegotiationCreateSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    amount = serializers.DecimalField(max_digits=12, decimal_places=2)
    message = serializers.CharField(required=False, allow_blank=True, default="")


class NegotiationRespondSerializer(serializers.Serializer):
    action = serializers.ChoiceField(choices=["accept", "reject", "counter"])
    amount = serializers.DecimalField(max_digits=12, decimal_places=2, required=False)
    message = serializers.CharField(required=False, allow_blank=True, default="")

    def validate(self, attrs):
        if attrs["action"] == "counter" and attrs.get("amount") is None:
            raise serializers.ValidationError({"amount": "Required for counter offers."})
        return attrs
