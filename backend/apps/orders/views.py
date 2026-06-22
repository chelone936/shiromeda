from decimal import Decimal

from django.db import transaction
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import Address
from apps.accounts.permissions import IsBuyer, IsBuyerOrSeller, IsBuyerSellerOrAdmin, IsSellerOrAdmin
from apps.cart.models import Cart

from .models import Order, OrderItem, OrderStatusHistory
from .serializers import OrderCreateSerializer, OrderSerializer, OrderStatusUpdateSerializer
from .services import calculate_order_fees

VALID_STATUS_TRANSITIONS = {
    Order.Status.PLACED: [Order.Status.CONFIRMED, Order.Status.CANCELLED],
    Order.Status.CONFIRMED: [Order.Status.SHIPPED, Order.Status.CANCELLED],
    Order.Status.SHIPPED: [Order.Status.DELIVERED],
    Order.Status.DELIVERED: [Order.Status.COMPLETED],
}


class OrderListCreateView(generics.ListCreateAPIView):
    serializer_class = OrderSerializer

    def get_permissions(self):
        if self.request.method == "POST":
            return [IsBuyer()]
        return [IsBuyerOrSeller()]

    def get_queryset(self):
        user = self.request.user
        qs = Order.objects.prefetch_related("items", "status_history").select_related("buyer")
        if user.role == "buyer":
            return qs.filter(buyer=user)
        if user.role == "seller":
            return qs.filter(items__seller=user).distinct()
        if user.role == "admin" or user.is_superuser:
            return qs
        return qs.none()

    @transaction.atomic
    def create(self, request, *args, **kwargs):
        serializer = OrderCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        try:
            cart = Cart.objects.prefetch_related("items__product").get(user=request.user)
        except Cart.DoesNotExist:
            return Response({"detail": "Cart is empty."}, status=status.HTTP_400_BAD_REQUEST)

        cart_items = list(cart.items.select_related("product").all())
        if not cart_items:
            return Response({"detail": "Cart is empty."}, status=status.HTTP_400_BAD_REQUEST)

        if data.get("address_id"):
            try:
                address = Address.objects.get(pk=data["address_id"], user=request.user)
                delivery_address = f"{address.street}, {address.city}"
                delivery_city = address.city
            except Address.DoesNotExist:
                return Response({"detail": "Address not found."}, status=status.HTTP_404_NOT_FOUND)
        else:
            delivery_address = data["delivery_address"]
            delivery_city = data.get("delivery_city", "Addis Ababa")

        subtotal = sum(item.line_total for item in cart_items)
        fees = calculate_order_fees(Decimal(subtotal))

        order = Order.objects.create(
            buyer=request.user,
            subtotal=fees["subtotal"],
            commission=fees["commission"],
            delivery_fee=fees["delivery_fee"],
            total=fees["total"],
            delivery_address=delivery_address,
            delivery_city=delivery_city,
            notes=data.get("notes", ""),
        )

        for item in cart_items:
            OrderItem.objects.create(
                order=order,
                product=item.product,
                seller=item.product.seller,
                product_title=item.product.title,
                quantity=item.quantity,
                unit_price=item.unit_price,
                line_total=item.line_total,
            )
            if item.product.stock >= item.quantity:
                item.product.stock -= item.quantity
                item.product.save(update_fields=["stock"])

        OrderStatusHistory.objects.create(
            order=order, status=Order.Status.PLACED, note="Order placed"
        )

        cart.items.all().delete()

        return Response(
            OrderSerializer(order).data,
            status=status.HTTP_201_CREATED,
        )


class OrderDetailView(generics.RetrieveAPIView):
    serializer_class = OrderSerializer
    permission_classes = [IsBuyerSellerOrAdmin]

    def get_queryset(self):
        user = self.request.user
        qs = Order.objects.prefetch_related("items", "status_history").select_related("buyer")
        if user.role == "buyer":
            return qs.filter(buyer=user)
        if user.role == "seller":
            return qs.filter(items__seller=user).distinct()
        if user.role == "admin" or user.is_superuser:
            return qs
        return qs.none()


class OrderStatusUpdateView(APIView):
    permission_classes = [IsSellerOrAdmin]

    def patch(self, request, pk):
        user = request.user
        try:
            if user.role == "seller":
                order = Order.objects.prefetch_related("items").get(pk=pk, items__seller=user)
            else:
                order = Order.objects.get(pk=pk)
        except Order.DoesNotExist:
            return Response({"detail": "Not found."}, status=status.HTTP_404_NOT_FOUND)

        serializer = OrderStatusUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        new_status = serializer.validated_data["status"]
        note = serializer.validated_data.get("note", "")

        allowed = VALID_STATUS_TRANSITIONS.get(order.status, [])
        if new_status not in allowed and not (user.is_superuser or user.role == "admin"):
            return Response(
                {"detail": f"Cannot transition from {order.status} to {new_status}."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        order.status = new_status
        order.save(update_fields=["status", "updated_at"])
        OrderStatusHistory.objects.create(order=order, status=new_status, note=note)

        return Response(OrderSerializer(order).data)
