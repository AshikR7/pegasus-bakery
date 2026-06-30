from datetime import timedelta

from django.db.models import Count, Sum
from django.utils import timezone
from rest_framework import generics, permissions, status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import User
from products.models import Product

from .models import Order
from .serializers import OrderCreateSerializer, OrderSerializer, OrderStatusUpdateSerializer


class IsStaffOrOwner(permissions.BasePermission):
    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role in (User.Role.STAFF, User.Role.OWNER)
        )


class OrderViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSerializer

    def get_queryset(self):
        user = self.request.user
        qs = Order.objects.prefetch_related("items__product").select_related("customer")

        if user.role == User.Role.CUSTOMER:
            return qs.filter(customer=user)

        if user.role in (User.Role.STAFF, User.Role.OWNER):
            status_filter = self.request.query_params.get("status")
            if status_filter:
                return qs.filter(status=status_filter)
            return qs

        return qs.none()

    def get_permissions(self):
        if self.action == "create":
            return [permissions.IsAuthenticated()]
        if self.action in ("update", "partial_update", "destroy"):
            return [IsStaffOrOwner()]
        return [permissions.IsAuthenticated()]

    def get_serializer_class(self):
        if self.action == "create":
            return OrderCreateSerializer
        if self.action == "partial_update":
            return OrderStatusUpdateSerializer
        return OrderSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = serializer.save()
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)

    def partial_update(self, request, *args, **kwargs):
        order = self.get_object()
        serializer = OrderStatusUpdateSerializer(order, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(OrderSerializer(order).data)


class DashboardView(APIView):
    permission_classes = [IsStaffOrOwner]

    def get(self, request):
        today = timezone.now().date()
        today_orders = Order.objects.filter(created_at__date=today)

        popular = (
            Order.objects.filter(created_at__gte=timezone.now() - timedelta(days=30))
            .values("items__product__name")
            .annotate(total_qty=Sum("items__quantity"))
            .order_by("-total_qty")[:5]
        )

        status_counts = (
            Order.objects.exclude(status=Order.Status.COMPLETED)
            .exclude(status=Order.Status.CANCELLED)
            .values("status")
            .annotate(count=Count("id"))
        )

        return Response(
            {
                "today_orders_count": today_orders.count(),
                "today_revenue": today_orders.filter(status=Order.Status.COMPLETED).aggregate(
                    total=Sum("total_amount")
                )["total"]
                or 0,
                "pending_orders": Order.objects.filter(status=Order.Status.PENDING).count(),
                "status_breakdown": {item["status"]: item["count"] for item in status_counts},
                "popular_products": [
                    {"name": p["items__product__name"], "quantity": p["total_qty"]}
                    for p in popular
                    if p["items__product__name"]
                ],
                "total_products": Product.objects.filter(is_available=True).count(),
            }
        )
