from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import Address, SellerProfile, User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ["username", "email", "role", "is_verified_seller", "is_staff"]
    list_filter = ["role", "is_verified_seller", "is_staff"]
    fieldsets = BaseUserAdmin.fieldsets + (
        ("Shiro Meda", {"fields": ("role", "phone", "is_verified_seller")}),
    )
    add_fieldsets = BaseUserAdmin.add_fieldsets + (
        ("Shiro Meda", {"fields": ("role", "phone")}),
    )


@admin.register(SellerProfile)
class SellerProfileAdmin(admin.ModelAdmin):
    list_display = ["shop_name", "user", "stall_location", "rating", "review_count"]
    search_fields = ["shop_name", "user__username"]


@admin.register(Address)
class AddressAdmin(admin.ModelAdmin):
    list_display = ["user", "label", "city", "is_default"]
