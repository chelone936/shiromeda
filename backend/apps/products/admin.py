from django.contrib import admin

from .models import Category, Product, ProductImage


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    prepopulated_fields = {"slug": ("name",)}


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ["title", "seller", "price", "stock", "negotiable", "is_featured"]
    list_filter = ["negotiable", "is_preorder_only", "is_featured", "category"]
    search_fields = ["title", "seller__username"]
    inlines = [ProductImageInline]
