from decimal import Decimal

from django.conf import settings

from .models import Order


def calculate_order_fees(subtotal: Decimal) -> dict:
    commission_rate = Decimal(str(settings.COMMISSION_RATE))
    delivery_fee = Decimal(str(settings.DELIVERY_FEE))
    commission = (subtotal * commission_rate).quantize(Decimal("0.01"))
    total = subtotal + commission + delivery_fee
    return {
        "subtotal": subtotal,
        "commission": commission,
        "delivery_fee": delivery_fee,
        "total": total,
    }
