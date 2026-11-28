from rest_framework import generics

from admin_backend.authentication.authentication import (
    AdminJWTAuthentication,
)
from admin_backend.authentication.permissions import (
    IsAdminAuthenticated,
)

from client_backend.payments.models import Payment

from .serializers import AdminPaymentSerializer


class AdminPaymentListView(generics.ListAPIView):
    authentication_classes = [
        AdminJWTAuthentication,
    ]

    permission_classes = [
        IsAdminAuthenticated,
    ]

    serializer_class = AdminPaymentSerializer

    def get_queryset(self):
        queryset = (
            Payment.objects
            .select_related(
                "order",
                "order__customer",
            )
            .all()
            .order_by("-created_at")
        )

        status_value = self.request.query_params.get(
            "status"
        )

        if status_value:
            queryset = queryset.filter(
                status=status_value
            )

        payment_method = (
            self.request.query_params.get(
                "payment_method"
            )
        )

        if payment_method:
            queryset = queryset.filter(
                payment_method=payment_method
            )

        search = self.request.query_params.get(
            "search"
        )

        if search:
            queryset = queryset.filter(
                order__order_number__icontains=search
            )

        return queryset


class AdminPaymentDetailView(
    generics.RetrieveUpdateAPIView
):
    authentication_classes = [
        AdminJWTAuthentication,
    ]

    permission_classes = [
        IsAdminAuthenticated,
    ]

    serializer_class = AdminPaymentSerializer

    queryset = (
        Payment.objects
        .select_related(
            "order",
            "order__customer",
        )
        .all()
    )