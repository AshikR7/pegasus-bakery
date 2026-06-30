from rest_framework import serializers

from accounts.models import User
from products.models import Product

from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)
    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = OrderItem
        fields = ["id", "product", "product_name", "quantity", "unit_price", "subtotal"]


class OrderItemCreateSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1)


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = [
            "id",
            "customer",
            "customer_name",
            "customer_phone",
            "status",
            "source",
            "notes",
            "total_amount",
            "items",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["customer", "total_amount", "created_at", "updated_at"]


class OrderCreateSerializer(serializers.Serializer):
    customer_name = serializers.CharField(max_length=200, required=False, allow_blank=True)
    customer_phone = serializers.CharField(max_length=20, required=False, allow_blank=True)
    source = serializers.ChoiceField(choices=Order.Source.choices, default=Order.Source.WEB)
    notes = serializers.CharField(required=False, allow_blank=True)
    items = OrderItemCreateSerializer(many=True)

    def validate_items(self, value):
        if not value:
            raise serializers.ValidationError("Order must have at least one item.")
        return value

    def validate(self, attrs):
        user = self.context["request"].user
        is_staff = user.role in (User.Role.STAFF, User.Role.OWNER)

        if is_staff:
            if not attrs.get("customer_name", "").strip():
                raise serializers.ValidationError({"customer_name": "Customer name is required."})
            if not attrs.get("customer_phone", "").strip():
                raise serializers.ValidationError({"customer_phone": "Customer phone is required."})
        return attrs

    def create(self, validated_data):
        user = self.context["request"].user
        is_staff = user.role in (User.Role.STAFF, User.Role.OWNER)
        items_data = validated_data.pop("items")

        if is_staff:
            customer = None
            customer_name = validated_data.pop("customer_name").strip()
            customer_phone = validated_data.pop("customer_phone").strip()
            if validated_data.get("source") == Order.Source.WEB:
                validated_data["source"] = Order.Source.WALK_IN
        else:
            customer = user
            customer_name = validated_data.pop("customer_name", "") or user.get_full_name() or user.username
            customer_phone = validated_data.pop("customer_phone", "") or user.phone
            validated_data["source"] = Order.Source.WEB

        order = Order.objects.create(
            customer=customer,
            customer_name=customer_name,
            customer_phone=customer_phone,
            **validated_data,
        )

        for item in items_data:
            product = Product.objects.get(pk=item["product_id"])
            if not product.is_available:
                raise serializers.ValidationError(f"{product.name} is not available.")
            OrderItem.objects.create(
                order=order,
                product=product,
                quantity=item["quantity"],
                unit_price=product.price,
            )

        order.recalculate_total()
        return order


class OrderStatusUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Order
        fields = ["status"]
