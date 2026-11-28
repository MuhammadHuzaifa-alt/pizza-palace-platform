from rest_framework import generics, status
from rest_framework.response import Response

from admin_backend.authentication.authentication import AdminJWTAuthentication
from admin_backend.authentication.permissions import IsAdminAuthenticated

from client_backend.menu.models import Category, MenuItem
from client_backend.orders.models import OrderItem

from .serializers import (
    AdminCategorySerializer,
    AdminMenuItemSerializer,
)


class AdminCategoryListCreateView(generics.ListCreateAPIView):
    authentication_classes = [AdminJWTAuthentication]
    permission_classes = [IsAdminAuthenticated]
    queryset = Category.objects.all().order_by("-created_at")
    serializer_class = AdminCategorySerializer


class AdminCategoryDetailView(generics.RetrieveUpdateDestroyAPIView):
    authentication_classes = [AdminJWTAuthentication]
    permission_classes = [IsAdminAuthenticated]
    queryset = Category.objects.all()
    serializer_class = AdminCategorySerializer

    def destroy(self, request, *args, **kwargs):
        category = self.get_object()

        active_item_count = MenuItem.objects.filter(
            category=category,
            is_active=True,
        ).count()

        total_item_count = MenuItem.objects.filter(
            category=category
        ).count()

        # Active menu items still belong to this category.
        # Do not delete or archive the category.
        if active_item_count > 0:
            item_label = (
                "active menu item"
                if active_item_count == 1
                else "active menu items"
            )

            return Response(
                {
                    "detail": (
                        f'"{category.name}" contains '
                        f'{active_item_count} {item_label} '
                        "and cannot be deleted."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        # No active items, but historical/inactive items exist.
        # Archive the category instead of physically deleting it.
        if total_item_count > 0:
            category.is_active = False
            category.save(
                update_fields=[
                    "is_active",
                    "updated_at",
                ]
            )

            return Response(
                {
                    "detail": (
                        f'"{category.name}" was archived because '
                        "it contains historical menu items."
                    )
                },
                status=status.HTTP_200_OK,
            )

        # Category has never had any menu items.
        category.delete()

        return Response(
            status=status.HTTP_204_NO_CONTENT
        )


class AdminMenuItemListCreateView(generics.ListCreateAPIView):
    authentication_classes = [AdminJWTAuthentication]
    permission_classes = [IsAdminAuthenticated]
    queryset = (
        MenuItem.objects
        .select_related("category")
        .all()
        .order_by("-created_at")
    )
    serializer_class = AdminMenuItemSerializer


class AdminMenuItemDetailView(generics.RetrieveUpdateDestroyAPIView):
    authentication_classes = [AdminJWTAuthentication]
    permission_classes = [IsAdminAuthenticated]
    queryset = (
        MenuItem.objects
        .select_related("category")
        .all()
    )
    serializer_class = AdminMenuItemSerializer

    def perform_destroy(self, instance):
        has_historical_orders = OrderItem.objects.filter(
            menu_item=instance
        ).exists()

        # Historical order exists.
        # Keep the MenuItem row for order-history integrity.
        if has_historical_orders:
            instance.is_active = False
            instance.is_available = False

            instance.save(
                update_fields=[
                    "is_active",
                    "is_available",
                    "updated_at",
                ]
            )
            return

        # No historical orders.
        # Safe to physically delete the MenuItem.
        instance.delete()