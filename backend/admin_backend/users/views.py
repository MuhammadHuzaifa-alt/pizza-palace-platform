from rest_framework import generics

from admin_backend.authentication.authentication import (
    AdminJWTAuthentication,
)
from admin_backend.authentication.permissions import (
    IsAdminAuthenticated,
)

from client_backend.authentication.models import Customer
from client_backend.orders.models import Order

from .serializers import (
    AdminCustomerDetailSerializer,
    AdminCustomerSerializer,
)


class AdminCustomerListView(
    generics.ListAPIView
):
    authentication_classes = [
        AdminJWTAuthentication,
    ]

    permission_classes = [
        IsAdminAuthenticated,
    ]

    serializer_class = AdminCustomerSerializer

    def get_queryset(self):
        queryset = (
            Customer.objects.all()
            .order_by("-date_joined")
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
                email__icontains=search
            ) | queryset.filter(
                first_name__icontains=search
            ) | queryset.filter(
                last_name__icontains=search
            ) | queryset.filter(
                phone__icontains=search
            )

        return queryset


class AdminCustomerDetailView(
    generics.RetrieveUpdateAPIView
):
    authentication_classes = [
        AdminJWTAuthentication,
    ]

    permission_classes = [
        IsAdminAuthenticated,
    ]

    serializer_class = (
        AdminCustomerDetailSerializer
    )

    queryset = (
        Customer.objects.all()
        .prefetch_related(
            "addresses",
            "orders",
            "orders__items",
        )
    )