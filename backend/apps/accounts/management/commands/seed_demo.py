from decimal import Decimal

from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta

from apps.accounts.models import Address, SellerProfile, User
from apps.cart.models import Cart, CartItem
from apps.negotiations.models import NegotiationOffer, NegotiationThread
from apps.orders.models import Order, OrderItem, OrderStatusHistory
from apps.products.models import Category, Product
from apps.preorders.models import PreorderRequest
from apps.orders.services import calculate_order_fees


class Command(BaseCommand):
    help = "Seed demo data for Shiro Meda Connect"

    def handle(self, *args, **options):
        self.stdout.write("Seeding demo data...")

        admin, _ = User.objects.get_or_create(
            username="admin",
            defaults={
                "email": "admin@shiromeda.et",
                "role": User.Role.ADMIN,
                "is_staff": True,
                "is_superuser": True,
            },
        )
        if not admin.check_password("admin123"):
            admin.set_password("admin123")
            admin.save()

        sellers_data = [
            ("alem_tailors", "Alem Traditional Tailors", "Stall 12, Shiro Meda", True, 4.8),
            ("hanna_fashion", "Hanna Fashion House", "Stall 45, Shiro Meda", True, 4.6),
            ("yohannes_weaving", "Yohannes Weaving", "Stall 78, Shiro Meda", False, 4.2),
        ]
        sellers = []
        for username, shop, stall, verified, rating in sellers_data:
            user, created = User.objects.get_or_create(
                username=username,
                defaults={
                    "email": f"{username}@shiromeda.et",
                    "role": User.Role.SELLER,
                    "is_verified_seller": verified,
                    "first_name": shop.split()[0],
                },
            )
            if created:
                user.set_password("seller123")
                user.save()
            profile, _ = SellerProfile.objects.get_or_create(
                user=user,
                defaults={
                    "shop_name": shop,
                    "stall_location": stall,
                    "bio": f"Authentic Habesha garments from {stall}.",
                    "rating": Decimal(str(rating)),
                    "review_count": 24,
                },
            )
            sellers.append(user)

        buyers_data = [
            ("buyer_sara", "Sara", "Bekele"),
            ("buyer_daniel", "Daniel", "Tesfaye"),
        ]
        buyers = []
        for username, first, last in buyers_data:
            user, created = User.objects.get_or_create(
                username=username,
                defaults={
                    "email": f"{username}@example.com",
                    "role": User.Role.BUYER,
                    "first_name": first,
                    "last_name": last,
                    "phone": "+251911000000",
                },
            )
            if created:
                user.set_password("buyer123")
                user.save()
            Address.objects.get_or_create(
                user=user,
                label="Home",
                defaults={
                    "street": "Bole Road, Building 5",
                    "city": "Addis Ababa",
                    "is_default": True,
                },
            )
            buyers.append(user)

        categories = [
            ("Habesha Kemis", "habesha-kemis", "Traditional Ethiopian women's dress"),
            ("Formal Wear", "formal-wear", "Ceremony and formal occasion garments"),
            ("Accessories", "accessories", "Scarves, shawls, and cultural accessories"),
        ]
        cat_objs = []
        for name, slug, desc in categories:
            cat, _ = Category.objects.get_or_create(
                slug=slug, defaults={"name": name, "description": desc}
            )
            cat_objs.append(cat)

        products_data = [
            ("Classic White Habesha Kemis", sellers[0], cat_objs[0], 4500, True, False, True, "Cotton", ["S", "M", "L", "XL"]),
            ("Embroidered Netela Kemis", sellers[0], cat_objs[0], 6200, True, False, True, "Netela", ["M", "L"]),
            ("Gold Trim Habesha Kemis", sellers[1], cat_objs[0], 7800, True, False, False, "Silk blend", ["S", "M", "L"]),
            ("Wedding Habesha Kemis", sellers[1], cat_objs[0], 12000, True, True, True, "Premium cotton", ["M", "L", "XL"]),
            ("Timkat Festival Kemis", sellers[2], cat_objs[0], 3800, False, False, False, "Cotton", ["S", "M", "L"]),
            ("Modern Slim Kemis", sellers[2], cat_objs[0], 5200, True, False, False, "Linen", ["S", "M"]),
            ("Men's Traditional Suit", sellers[0], cat_objs[1], 8500, True, False, False, "Wool blend", ["M", "L", "XL"]),
            ("Ceremony Shawl", sellers[1], cat_objs[2], 1200, False, False, True, "Cotton", ["One Size"]),
            ("Handwoven Scarf", sellers[2], cat_objs[2], 800, True, False, False, "Cotton", ["One Size"]),
            ("Custom Bridal Kemis", sellers[0], cat_objs[0], 15000, True, True, False, "Silk", ["Custom"]),
            ("Holiday Special Kemis", sellers[1], cat_objs[0], 5500, True, False, True, "Cotton", ["S", "M", "L"]),
            ("Diaspora Gift Set Kemis", sellers[2], cat_objs[0], 6800, False, False, False, "Cotton", ["M", "L"]),
        ]

        products = []
        for title, seller, category, price, negotiable, preorder, featured, fabric, sizes in products_data:
            product, _ = Product.objects.get_or_create(
                title=title,
                seller=seller,
                defaults={
                    "category": category,
                    "description": f"Beautiful {title.lower()} crafted at Shiro Meda Market. "
                    f"Made with premium {fabric.lower()} fabric.",
                    "price": Decimal(str(price)),
                    "stock": 5,
                    "negotiable": negotiable,
                    "is_preorder_only": preorder,
                    "is_featured": featured,
                    "fabric": fabric,
                    "sizes": sizes,
                },
            )
            products.append(product)

        buyer = buyers[0]
        product = products[0]
        thread, _ = NegotiationThread.objects.get_or_create(
            product=product,
            buyer=buyer,
            defaults={
                "seller": product.seller,
                "status": NegotiationThread.Status.COUNTERED,
                "expires_at": timezone.now() + timedelta(days=3),
            },
        )
        if not thread.offers.exists():
            NegotiationOffer.objects.create(
                thread=thread, offered_by=buyer, amount=Decimal("4000"), message="Would you accept 4000 ETB?"
            )
            NegotiationOffer.objects.create(
                thread=thread,
                offered_by=product.seller,
                amount=Decimal("4200"),
                message="Best I can do is 4200 ETB.",
            )

        cart, _ = Cart.objects.get_or_create(user=buyer)
        CartItem.objects.get_or_create(
            cart=cart,
            product=products[2],
            defaults={"quantity": 1},
        )

        subtotal = Decimal("7800")
        fees = calculate_order_fees(subtotal)
        order, created = Order.objects.get_or_create(
            buyer=buyers[1],
            delivery_address="Kazanchis, Addis Ababa",
            defaults={
                "subtotal": fees["subtotal"],
                "commission": fees["commission"],
                "delivery_fee": fees["delivery_fee"],
                "total": fees["total"],
                "status": Order.Status.CONFIRMED,
            },
        )
        if created:
            OrderItem.objects.create(
                order=order,
                product=products[4],
                seller=products[4].seller,
                product_title=products[4].title,
                quantity=1,
                unit_price=products[4].price,
                line_total=products[4].price,
            )
            OrderStatusHistory.objects.create(order=order, status=Order.Status.PLACED, note="Order placed")
            OrderStatusHistory.objects.create(order=order, status=Order.Status.CONFIRMED, note="Seller confirmed")

        PreorderRequest.objects.get_or_create(
            buyer=buyer,
            title="Custom Wedding Kemis",
            defaults={
                "seller": sellers[0],
                "product": products[3],
                "description": "Custom white kemis with gold embroidery for wedding in 6 weeks.",
                "fabric_preference": "Premium cotton",
                "size_preference": "L",
                "status": PreorderRequest.Status.PENDING,
            },
        )

        self.stdout.write(self.style.SUCCESS("Demo data seeded successfully!"))
        self.stdout.write("Accounts:")
        self.stdout.write("  Admin:  admin / admin123")
        self.stdout.write("  Seller: alem_tailors / seller123")
        self.stdout.write("  Buyer:  buyer_sara / buyer123")
