from django.contrib import admin

from .models import NegotiationOffer, NegotiationThread


class OfferInline(admin.TabularInline):
    model = NegotiationOffer
    extra = 0
    readonly_fields = ["offered_by", "amount", "message", "created_at"]


@admin.register(NegotiationThread)
class NegotiationThreadAdmin(admin.ModelAdmin):
    list_display = ["id", "product", "buyer", "seller", "status", "agreed_price", "expires_at"]
    list_filter = ["status"]
    inlines = [OfferInline]
