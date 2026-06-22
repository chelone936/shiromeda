from django.db.models import Q
from rest_framework import generics, permissions, status
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsSeller

from .models import Category, Product, ProductImage
from .serializers import (
    CategorySerializer,
    ProductCreateSerializer,
    ProductDetailSerializer,
    ProductImageSerializer,
    ProductListSerializer,
)


class ProductListCreateView(generics.ListCreateAPIView):
    def get_permissions(self):
        if self.request.method == "GET":
            return [permissions.AllowAny()]
        return [IsSeller()]

    def get_serializer_class(self):
        if self.request.method == "POST":
            return ProductCreateSerializer
        return ProductListSerializer

    def get_queryset(self):
        qs = Product.objects.select_related(
            "seller", "seller__seller_profile", "category"
        ).prefetch_related("images")

        seller_id = self.request.query_params.get("seller")
        if seller_id:
            qs = qs.filter(seller_id=seller_id)
        elif (
            self.request.user.is_authenticated
            and self.request.user.role == "seller"
            and self.request.query_params.get("mine") == "true"
        ):
            qs = qs.filter(seller=self.request.user)

        category = self.request.query_params.get("category")
        if category:
            if category.isdigit():
                qs = qs.filter(category_id=int(category))
            else:
                qs = qs.filter(category__slug=category)

        search = self.request.query_params.get("search")
        if search:
            qs = qs.filter(
                Q(title__icontains=search)
                | Q(description__icontains=search)
                | Q(fabric__icontains=search)
            )

        negotiable = self.request.query_params.get("negotiable")
        if negotiable is not None:
            qs = qs.filter(negotiable=negotiable.lower() == "true")

        if self.request.query_params.get("featured") == "true":
            qs = qs.filter(is_featured=True)

        return qs


class ProductDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Product.objects.select_related(
        "seller", "seller__seller_profile", "category"
    ).prefetch_related("images")

    def get_permissions(self):
        if self.request.method == "GET":
            return [permissions.AllowAny()]
        return [IsSeller()]

    def get_serializer_class(self):
        if self.request.method in ("PUT", "PATCH"):
            return ProductCreateSerializer
        return ProductDetailSerializer

    def perform_update(self, serializer):
        serializer.save(seller=self.request.user)

    def get_queryset(self):
        qs = super().get_queryset()
        if self.request.method != "GET" and self.request.user.is_authenticated:
            return qs.filter(seller=self.request.user)
        return qs


class CategoryListView(generics.ListAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]


class ProductImageUploadView(APIView):
    permission_classes = [IsSeller]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request, product_id):
        try:
            product = Product.objects.get(pk=product_id, seller=request.user)
        except Product.DoesNotExist:
            return Response({"detail": "Not found."}, status=status.HTTP_404_NOT_FOUND)

        serializer = ProductImageSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        if serializer.validated_data.get("is_primary"):
            product.images.update(is_primary=False)
        serializer.save(product=product)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
