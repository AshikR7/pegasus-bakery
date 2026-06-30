from django.core.management.base import BaseCommand

from accounts.models import User
from products.models import Category, Product


class Command(BaseCommand):
    help = "Seed demo users, categories, and products"

    def handle(self, *args, **options):
        owner, created = User.objects.get_or_create(
            username="owner",
            defaults={
                "email": "owner@bakery.com",
                "role": User.Role.OWNER,
                "first_name": "Bakery",
                "last_name": "Owner",
                "phone": "555-0100",
            },
        )
        owner.set_password("owner123")
        owner.role = User.Role.OWNER
        owner.save()

        staff, created = User.objects.get_or_create(
            username="staff",
            defaults={
                "email": "staff@bakery.com",
                "role": User.Role.STAFF,
                "first_name": "Shop",
                "last_name": "Staff",
                "phone": "555-0101",
            },
        )
        staff.set_password("staff123")
        staff.role = User.Role.STAFF
        staff.save()

        customer, created = User.objects.get_or_create(
            username="customer",
            defaults={
                "email": "customer@example.com",
                "role": User.Role.CUSTOMER,
                "first_name": "Jane",
                "last_name": "Doe",
                "phone": "555-0200",
            },
        )
        customer.set_password("customer123")
        customer.role = User.Role.CUSTOMER
        customer.save()

        bread, _ = Category.objects.get_or_create(name="Breads")
        pastry, _ = Category.objects.get_or_create(name="Pastries")
        cakes, _ = Category.objects.get_or_create(name="Cakes")

        products = [
            ("Sourdough Loaf", "Fresh baked daily", 5.50, bread),
            ("Croissant", "Buttery and flaky", 3.00, pastry),
            ("Chocolate Muffin", "Rich chocolate flavor", 2.50, pastry),
            ("Birthday Cake", "Customizable message", 25.00, cakes),
            ("Baguette", "Classic French bread", 4.00, bread),
        ]

        for name, desc, price, cat in products:
            Product.objects.get_or_create(
                name=name,
                defaults={"description": desc, "price": price, "category": cat},
            )

        self.stdout.write(self.style.SUCCESS("Demo data seeded successfully."))
        self.stdout.write("  owner / owner123")
        self.stdout.write("  staff / staff123")
        self.stdout.write("  customer / customer123")
