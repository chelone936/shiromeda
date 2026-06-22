from django.urls import path

from .views import CategoryListView, ProductDetailView, ProductImageUploadView, ProductListCreateView

urlpatterns = [
    path("categories/", CategoryListView.as_view(), name="product-categories"),
    path("", ProductListCreateView.as_view(), name="product-list"),
    path("<int:pk>/", ProductDetailView.as_view(), name="product-detail"),
    path("<int:product_id>/images/", ProductImageUploadView.as_view(), name="product-image-upload"),
]
