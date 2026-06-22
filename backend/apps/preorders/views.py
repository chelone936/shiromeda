from rest_framework import generics

from apps.accounts.models import User
from apps.accounts.permissions import IsBuyer, IsBuyerOrSeller, IsSeller
from apps.products.models import Product

from .models import PreorderRequest
from .serializers import PreorderSerializer


class PreorderListCreateView(generics.ListCreateAPIView):
    serializer_class = PreorderSerializer

    def get_permissions(self):
        if self.request.method == "POST":
            return [IsBuyer()]
        return [IsBuyerOrSeller()]

    def get_queryset(self):
        user = self.request.user
        qs = PreorderRequest.objects.select_related(
            "buyer", "seller", "seller__seller_profile", "product"
        ).prefetch_related("product__images", "product__category")
        if user.role == "buyer":
            return qs.filter(buyer=user)
        if user.role == "seller":
            return qs.filter(seller=user)
        return qs.none()

    def perform_create(self, serializer):
        product_id = self.request.data.get("product_id")
        seller_id = self.request.data.get("seller_id")
        product = None
        seller = None

        if product_id:
            product = Product.objects.select_related("seller").filter(pk=product_id).first()
            if product:
                seller = product.seller
        elif seller_id:
            seller = User.objects.filter(pk=seller_id, role=User.Role.SELLER).first()

        serializer.save(buyer=self.request.user, product=product, seller=seller)


class PreorderDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = PreorderSerializer
    permission_classes = [IsBuyerOrSeller]

    def get_queryset(self):
        user = self.request.user
        qs = PreorderRequest.objects.select_related(
            "buyer", "seller", "seller__seller_profile", "product"
        )
        if user.role == "buyer":
            return qs.filter(buyer=user)
        if user.role == "seller":
            return qs.filter(seller=user)
        return qs.none()

    def get_permissions(self):
        if self.request.method in ("PUT", "PATCH"):
            return [IsSeller()]
        return [IsBuyerOrSeller()]

    def perform_update(self, serializer):
        status_val = self.request.data.get("status")
        quoted_price = self.request.data.get("quoted_price")
        update_fields = {}
        if status_val:
            update_fields["status"] = status_val
        if quoted_price is not None:
            update_fields["quoted_price"] = quoted_price
        serializer.save(**update_fields)
