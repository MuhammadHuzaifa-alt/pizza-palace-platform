from rest_framework import generics, permissions

from .models import Category, MenuItem
from .serializers import CategorySerializer, MenuItemSerializer


class MenuItemListView(generics.ListAPIView):
    serializer_class = MenuItemSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        queryset = MenuItem.objects.filter(
            is_active=True,
            is_available=True,
            category__is_active=True,
        ).select_related("category")

        category_id = self.request.query_params.get("category")

        if category_id:
            queryset = queryset.filter(category_id=category_id)

        return queryset


class MenuItemDetailView(generics.RetrieveAPIView):
    serializer_class = MenuItemSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return MenuItem.objects.filter(
            is_active=True,
            is_available=True,
            category__is_active=True,
        ).select_related("category")


class CategoryListView(generics.ListAPIView):
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return Category.objects.filter(
            is_active=True,
        ).prefetch_related(
            "items",
        )