from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsBuyer
from apps.products.models import Product

from .models import Cart, CartItem
from .serializers import CartItemUpdateSerializer, CartSerializer


class CartView(APIView):
    permission_classes = [IsBuyer]

    def _get_cart(self, user):
        cart, _ = Cart.objects.get_or_create(user=user)
        return cart

    def get(self, request):
        cart = self._get_cart(request.user)
        cart = Cart.objects.prefetch_related(
            "items__product__images",
            "items__product__seller__seller_profile",
            "items__product__category",
        ).get(pk=cart.pk)
        return Response(CartSerializer(cart, context={"request": request}).data)

    def post(self, request):
        serializer = CartItemUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        product_id = serializer.validated_data["product_id"]
        quantity = serializer.validated_data["quantity"]

        try:
            product = Product.objects.get(pk=product_id)
        except Product.DoesNotExist:
            return Response({"detail": "Product not found."}, status=status.HTTP_404_NOT_FOUND)

        cart = self._get_cart(request.user)

        if quantity == 0:
            CartItem.objects.filter(cart=cart, product=product).delete()
        else:
            item, created = CartItem.objects.get_or_create(cart=cart, product=product)
            item.quantity = quantity
            item.save()

        cart = Cart.objects.prefetch_related(
            "items__product__images",
            "items__product__seller__seller_profile",
            "items__product__category",
        ).get(pk=cart.pk)
        return Response(CartSerializer(cart, context={"request": request}).data)
