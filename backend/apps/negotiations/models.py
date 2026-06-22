from django.conf import settings
from django.db import models
from django.utils import timezone
from datetime import timedelta


class NegotiationThread(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        COUNTERED = "countered", "Countered"
        ACCEPTED = "accepted", "Accepted"
        REJECTED = "rejected", "Rejected"
        EXPIRED = "expired", "Expired"

    product = models.ForeignKey("products.Product", on_delete=models.CASCADE, related_name="negotiations")
    buyer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="buyer_negotiations",
        limit_choices_to={"role": "buyer"},
    )
    seller = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="seller_negotiations",
        limit_choices_to={"role": "seller"},
    )
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    agreed_price = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    expires_at = models.DateTimeField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ["product", "buyer"]
        ordering = ["-updated_at"]

    def save(self, *args, **kwargs):
        if not self.expires_at:
            self.expires_at = timezone.now() + timedelta(days=3)
        if not self.seller_id:
            self.seller = self.product.seller
        super().save(*args, **kwargs)

    def __str__(self):
        return f"Negotiation #{self.pk} - {self.product.title}"


class NegotiationOffer(models.Model):
    thread = models.ForeignKey(NegotiationThread, on_delete=models.CASCADE, related_name="offers")
    offered_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    message = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]

    def __str__(self):
        return f"{self.offered_by.username}: {self.amount}"
