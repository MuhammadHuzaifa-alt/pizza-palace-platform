from rest_framework import generics
from rest_framework.response import Response
from rest_framework.views import APIView

from admin_backend.authentication.authentication import (
    AdminJWTAuthentication,
)
from admin_backend.authentication.permissions import (
    IsAdminAuthenticated,
)
from client_backend.contact.models import ContactMessage

from .serializers import AdminContactMessageSerializer


class AdminContactMessageListView(generics.ListAPIView):
    authentication_classes = [
        AdminJWTAuthentication,
    ]
    permission_classes = [
        IsAdminAuthenticated,
    ]
    serializer_class = AdminContactMessageSerializer

    def get_queryset(self):
        queryset = ContactMessage.objects.all()

        search = self.request.query_params.get(
            "search",
            "",
        ).strip()

        is_read = self.request.query_params.get(
            "is_read",
        )

        if search:
            queryset = queryset.filter(
                name__icontains=search
            ) | queryset.filter(
                email__icontains=search
            ) | queryset.filter(
                subject__icontains=search
            ) | queryset.filter(
                message__icontains=search
            )

        if is_read in {"true", "false"}:
            queryset = queryset.filter(
                is_read=is_read == "true"
            )

        return queryset.order_by("-created_at")


class AdminContactMessageDetailView(
    generics.RetrieveDestroyAPIView
):
    authentication_classes = [
        AdminJWTAuthentication,
    ]
    permission_classes = [
        IsAdminAuthenticated,
    ]
    serializer_class = AdminContactMessageSerializer
    queryset = ContactMessage.objects.all()


class AdminContactMessageReadStatusView(APIView):
    authentication_classes = [
        AdminJWTAuthentication,
    ]
    permission_classes = [
        IsAdminAuthenticated,
    ]

    def patch(self, request, pk):
        try:
            contact_message = ContactMessage.objects.get(
                pk=pk
            )
        except ContactMessage.DoesNotExist:
            return Response(
                {
                    "detail": "Contact message not found."
                },
                status=404,
            )

        is_read = request.data.get("is_read")

        if not isinstance(is_read, bool):
            return Response(
                {
                    "detail": (
                        "is_read must be true or false."
                    )
                },
                status=400,
            )

        contact_message.is_read = is_read
        contact_message.save(
            update_fields=[
                "is_read",
            ]
        )

        return Response(
            AdminContactMessageSerializer(
                contact_message
            ).data
        )