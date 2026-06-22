from rest_framework import serializers

from .models import Order, OrderItem, OrderStatusHistory


class OrderStatusHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderStatusHistory
        fields = ["status", "note", "created_at"]


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ["id", "product_title", "quantity", "unit_price", "line_total", "seller"]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    status_history = OrderStatusHistorySerializer(many=True, read_only=True)
    buyer_username = serializers.CharField(source="buyer.username", read_only=True)

    class Meta:
        model = Order
        fields = [
            "id",
            "buyer_username",
            "status",
            "payment_status",
            "subtotal",
            "commission",
            "delivery_fee",
            "total",
            "delivery_address",
            "delivery_city",
            "notes",
            "items",
            "status_history",
            "created_at",
            "updated_at",
        ]


class OrderCreateSerializer(serializers.Serializer):
    address_id = serializers.IntegerField(required=False)
    delivery_address = serializers.CharField(required=False)
    delivery_city = serializers.CharField(required=False, default="Addis Ababa")
    notes = serializers.CharField(required=False, allow_blank=True, default="")

    def validate(self, attrs):
        if not attrs.get("address_id") and not attrs.get("delivery_address"):
            raise serializers.ValidationError(
                "Provide address_id or delivery_address."
            )
        return attrs


class OrderStatusUpdateSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=Order.Status.choices)
    note = serializers.CharField(required=False, allow_blank=True, default="")
