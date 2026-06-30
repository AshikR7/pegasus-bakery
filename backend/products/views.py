from rest_framework import viewsets
from rest_framework.permissions import AllowAny, BasePermission, IsAuthenticated

from accounts.models import User

from .models import Category, Product
from .serializers import CategorySerializer, ProductSerializer


class IsStaffOrOwner(BasePermission):
    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role in (User.Role.STAFF, User.Role.OWNER)
        )


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [AllowAny()]
        return [IsAuthenticated(), IsStaffOrOwner()]


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.select_related("category").all()
    serializer_class = ProductSerializer

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [AllowAny()]
        return [IsAuthenticated(), IsStaffOrOwner()]

    def get_queryset(self):
        qs = super().get_queryset()
        if self.action in ("list", "retrieve") and not self.request.user.is_authenticated:
            return qs.filter(is_available=True)
        available = self.request.query_params.get("available")
        if available == "true":
            return qs.filter(is_available=True)
        return qs
