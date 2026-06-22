from django.contrib import admin

from .models import PreorderRequest


@admin.register(PreorderRequest)
class PreorderRequestAdmin(admin.ModelAdmin):
    list_display = ["title", "buyer", "seller", "status", "quoted_price", "created_at"]
    list_filter = ["status"]
