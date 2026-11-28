from django.db import models
from django.db.models import Q
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from admin_backend.authentication.authentication import (
    AdminJWTAuthentication,
)
from admin_backend.authentication.permissions import (
    IsAdminAuthenticated,
)

from .models import InventoryItem
from .serializers import AdminInventorySerializer


class AdminInventoryListCreateView(
    generics.ListCreateAPIView
):
    authentication_classes = [
        AdminJWTAuthentication,
    ]

    permission_classes = [
        IsAdminAuthenticated,
    ]

    serializer_class = AdminInventorySerializer

    def get_queryset(self):
        queryset = (
            InventoryItem.objects
            .select_related(
                "menu_item",
                "menu_item__category",
            )
            .all()
        )

        low_stock = self.request.query_params.get(
            "low_stock"
        )

        if low_stock and low_stock.lower() == "true":
            queryset = queryset.filter(
                stock_quantity__lte=
                models.F("low_stock_threshold")
            )

        is_active = self.request.query_params.get(
            "is_active"
        )

        if is_active is not None:
            queryset = queryset.filter(
                is_active=is_active.lower() == "true"
            )

        search = self.request.query_params.get(
            "search"
        )

        if search:
            queryset = queryset.filter(
                Q(menu_item__name__icontains=search)
                | Q(
                    menu_item__category__name__icontains=
                    search
                )
            )

        return queryset


class AdminInventoryDetailView(
    generics.RetrieveUpdateDestroyAPIView
):
    authentication_classes = [
        AdminJWTAuthentication,
    ]

    permission_classes = [
        IsAdminAuthenticated,
    ]

    serializer_class = AdminInventorySerializer

    queryset = (
        InventoryItem.objects
        .select_related(
            "menu_item",
            "menu_item__category",
        )
        .all()
    )


class AdminInventoryAdjustmentView(APIView):
    authentication_classes = [
        AdminJWTAuthentication,
    ]

    permission_classes = [
        IsAdminAuthenticated,
    ]

    def post(self, request, pk):
        try:
            inventory = (
                InventoryItem.objects
                .select_related("menu_item")
                .get(pk=pk)
            )
        except InventoryItem.DoesNotExist:
            return Response(
                {
                    "detail": (
                        "Inventory item not found."
                    )
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        quantity = request.data.get("quantity")

        if quantity is None:
            return Response(
                {
                    "detail": (
                        "quantity is required."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            quantity = int(quantity)
        except (TypeError, ValueError):
            return Response(
                {
                    "detail": (
                        "quantity must be an integer."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        new_quantity = (
            inventory.stock_quantity + quantity
        )

        if new_quantity < 0:
            return Response(
                {
                    "detail": (
                        "Stock quantity cannot be negative."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        inventory.stock_quantity = new_quantity
        inventory.save(
            update_fields=[
                "stock_quantity",
                "updated_at",
            ]
        )

        return Response(
            {
                "message": (
                    "Inventory stock updated successfully."
                ),
                "inventory": AdminInventorySerializer(
                    inventory
                ).data,
            },
            status=status.HTTP_200_OK,
        )