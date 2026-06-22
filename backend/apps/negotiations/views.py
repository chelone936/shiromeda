from decimal import Decimal

from django.utils import timezone
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsBuyer, IsBuyerOrSeller, IsSeller
from apps.cart.models import Cart, CartItem
from apps.products.models import Product

from .models import NegotiationOffer, NegotiationThread
from .serializers import (
    NegotiationCreateSerializer,
    NegotiationRespondSerializer,
    NegotiationThreadSerializer,
)


class NegotiationListCreateView(generics.ListCreateAPIView):
    serializer_class = NegotiationThreadSerializer

    def get_permissions(self):
        if self.request.method == "POST":
            return [IsBuyer()]
        return [IsBuyerOrSeller()]

    def get_queryset(self):
        user = self.request.user
        qs = NegotiationThread.objects.select_related(
            "product", "product__seller", "product__seller__seller_profile", "buyer", "seller"
        ).prefetch_related("offers", "product__images", "product__category")

        if user.role == "buyer":
            return qs.filter(buyer=user)
        if user.role == "seller":
            return qs.filter(seller=user)
        return qs.none()

    def create(self, request, *args, **kwargs):
        serializer = NegotiationCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        try:
            product = Product.objects.get(pk=data["product_id"])
        except Product.DoesNotExist:
            return Response({"detail": "Product not found."}, status=status.HTTP_404_NOT_FOUND)

        if not product.negotiable:
            return Response({"detail": "This product is not negotiable."}, status=status.HTTP_400_BAD_REQUEST)

        thread, created = NegotiationThread.objects.get_or_create(
            product=product,
            buyer=request.user,
            defaults={"seller": product.seller},
        )
        if not created and thread.status in (
            NegotiationThread.Status.ACCEPTED,
            NegotiationThread.Status.REJECTED,
        ):
            return Response({"detail": "Negotiation already closed."}, status=status.HTTP_400_BAD_REQUEST)

        if timezone.now() > thread.expires_at:
            thread.status = NegotiationThread.Status.EXPIRED
            thread.save()
            return Response({"detail": "Negotiation expired."}, status=status.HTTP_400_BAD_REQUEST)

        NegotiationOffer.objects.create(
            thread=thread,
            offered_by=request.user,
            amount=data["amount"],
            message=data.get("message", ""),
        )
        thread.status = NegotiationThread.Status.PENDING
        thread.save()

        return Response(
            NegotiationThreadSerializer(thread, context={"request": request}).data,
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )


class NegotiationRespondView(APIView):
    permission_classes = [IsSeller]

    def patch(self, request, pk):
        try:
            thread = NegotiationThread.objects.select_related("product").get(pk=pk, seller=request.user)
        except NegotiationThread.DoesNotExist:
            return Response({"detail": "Not found."}, status=status.HTTP_404_NOT_FOUND)

        if thread.status in (NegotiationThread.Status.ACCEPTED, NegotiationThread.Status.REJECTED):
            return Response({"detail": "Negotiation already closed."}, status=status.HTTP_400_BAD_REQUEST)

        serializer = NegotiationRespondSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        action = serializer.validated_data["action"]

        if action == "reject":
            thread.status = NegotiationThread.Status.REJECTED
            thread.save()
            return Response(NegotiationThreadSerializer(thread, context={"request": request}).data)

        if action == "counter":
            amount = serializer.validated_data["amount"]
            NegotiationOffer.objects.create(
                thread=thread,
                offered_by=request.user,
                amount=amount,
                message=serializer.validated_data.get("message", ""),
            )
            thread.status = NegotiationThread.Status.COUNTERED
            thread.save()
            return Response(NegotiationThreadSerializer(thread, context={"request": request}).data)

        # accept — use latest offer amount
        latest_offer = thread.offers.order_by("-created_at").first()
        if not latest_offer:
            return Response({"detail": "No offer to accept."}, status=status.HTTP_400_BAD_REQUEST)

        agreed_price = latest_offer.amount
        thread.status = NegotiationThread.Status.ACCEPTED
        thread.agreed_price = agreed_price
        thread.save()

        cart, _ = Cart.objects.get_or_create(user=thread.buyer)
        cart_item, _ = CartItem.objects.get_or_create(cart=cart, product=thread.product)
        cart_item.negotiated_price = agreed_price
        cart_item.quantity = max(cart_item.quantity, 1)
        cart_item.save()

        return Response(NegotiationThreadSerializer(thread, context={"request": request}).data)
