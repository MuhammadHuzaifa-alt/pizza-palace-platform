from rest_framework import generics

from admin_backend.authentication.authentication import AdminJWTAuthentication
from admin_backend.authentication.permissions import IsAdminAuthenticated

from client_backend.orders.models import Order

from .serializers import AdminOrderSerializer


class AdminOrderListView(generics.ListAPIView):
    authentication_classes = [AdminJWTAuthentication]
    permission_classes = [IsAdminAuthenticated]

    serializer_class = AdminOrderSerializer

    queryset = (
        Order.objects
        .select_related("customer")
        .prefetch_related("items")
        .all()
        .order_by("-created_at")
    )

    def get_queryset(self):
        queryset = super().get_queryset()

        status = self.request.query_params.get("status")

        if status:
            queryset = queryset.filter(status=status)

        return queryset


class AdminOrderDetailView(generics.RetrieveUpdateAPIView):
    authentication_classes = [AdminJWTAuthentication]
    permission_classes = [IsAdminAuthenticated]

    serializer_class = AdminOrderSerializer

    queryset = (
        Order.objects
        .select_related("customer")
        .prefetch_related("items")
        .all()
    )