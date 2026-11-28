from rest_framework import generics

from admin_backend.authentication.authentication import (
    AdminJWTAuthentication,
)
from admin_backend.authentication.permissions import (
    IsAdminAuthenticated,
)

from client_backend.menu.models import Category, MenuItem

from .serializers import (
    AdminCategorySerializer,
    AdminMenuItemSerializer,
)


class AdminCategoryListCreateView(generics.ListCreateAPIView):
    """
    GET:
        List all categories.

    POST:
        Create a new category.
    """

    authentication_classes = [AdminJWTAuthentication]
    permission_classes = [IsAdminAuthenticated]

    queryset = Category.objects.all().order_by("-created_at")
    serializer_class = AdminCategorySerializer


class AdminCategoryDetailView(
    generics.RetrieveUpdateDestroyAPIView
):
    """
    GET:
        Get one category.

    PUT/PATCH:
        Update a category.

    DELETE:
        Delete a category.
    """

    authentication_classes = [AdminJWTAuthentication]
    permission_classes = [IsAdminAuthenticated]

    queryset = Category.objects.all()
    serializer_class = AdminCategorySerializer


class AdminMenuItemListCreateView(generics.ListCreateAPIView):
    """
    GET:
        List all menu items.

    POST:
        Create a new menu item.
    """

    authentication_classes = [AdminJWTAuthentication]
    permission_classes = [IsAdminAuthenticated]

    queryset = MenuItem.objects.select_related(
        "category"
    ).all().order_by("-created_at")

    serializer_class = AdminMenuItemSerializer


class AdminMenuItemDetailView(
    generics.RetrieveUpdateDestroyAPIView
):
    """
    GET:
        Get one menu item.

    PUT/PATCH:
        Update a menu item.

    DELETE:
        Delete a menu item.
    """

    authentication_classes = [AdminJWTAuthentication]
    permission_classes = [IsAdminAuthenticated]

    queryset = MenuItem.objects.select_related(
        "category"
    ).all()

    serializer_class = AdminMenuItemSerializer