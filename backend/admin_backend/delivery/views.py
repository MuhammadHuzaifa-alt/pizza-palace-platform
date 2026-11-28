from django.db import transaction
from rest_framework import generics
from rest_framework.exceptions import ValidationError

from admin_backend.authentication.authentication import (
    AdminJWTAuthentication,
)
from admin_backend.authentication.permissions import (
    IsAdminAuthenticated,
)

from client_backend.orders.models import Order

from .models import Rider
from .serializers import (
    AdminDeliverySerializer,
    AdminRiderSerializer,
)


ACTIVE_DELIVERY_STATUSES = [
    "ready",
    "out_for_delivery",
]


def sync_rider_status(rider):
    """
    Keep rider status synchronized with active deliveries.

    If the rider has at least one active delivery:
        on_delivery

    If the rider has no active deliveries:
        available
    """

    if not rider:
        return

    has_active_delivery = Order.objects.filter(
        rider=rider,
        status__in=ACTIVE_DELIVERY_STATUSES,
    ).exists()

    new_status = (
        Rider.STATUS_ON_DELIVERY
        if has_active_delivery
        else Rider.STATUS_AVAILABLE
    )

    if rider.status != new_status:
        Rider.objects.filter(
            pk=rider.pk
        ).update(
            status=new_status
        )

        rider.status = new_status


class AdminDeliveryListView(generics.ListAPIView):
    authentication_classes = [
        AdminJWTAuthentication,
    ]

    permission_classes = [
        IsAdminAuthenticated,
    ]

    serializer_class = AdminDeliverySerializer

    def get_queryset(self):
        queryset = (
            Order.objects
            .select_related(
                "customer",
                "rider",
            )
            .filter(
                status__in=[
                    "ready",
                    "out_for_delivery",
                    "delivered",
                ]
            )
            .order_by("-updated_at")
        )

        status_value = self.request.query_params.get(
            "status"
        )

        if status_value:
            queryset = queryset.filter(
                status=status_value
            )

        search = self.request.query_params.get(
            "search"
        )

        if search:
            queryset = queryset.filter(
                order_number__icontains=search
            )

        return queryset


class AdminDeliveryDetailView(
    generics.RetrieveUpdateAPIView
):
    authentication_classes = [
        AdminJWTAuthentication,
    ]

    permission_classes = [
        IsAdminAuthenticated,
    ]

    serializer_class = AdminDeliverySerializer

    queryset = (
        Order.objects
        .select_related(
            "customer",
            "rider",
        )
        .filter(
            status__in=[
                "ready",
                "out_for_delivery",
                "delivered",
            ]
        )
    )

    @transaction.atomic
    def perform_update(self, serializer):
        order = self.get_object()

        old_rider = order.rider
        old_status = order.status

        new_rider = serializer.validated_data.get(
            "rider",
            old_rider,
        )

        new_status = serializer.validated_data.get(
            "status",
            old_status,
        )

        # ---------------------------------------------------------
        # DELIVERY STATUS FLOW
        # ---------------------------------------------------------

        allowed_transitions = {
            "ready": [
                "ready",
                "out_for_delivery",
            ],
            "out_for_delivery": [
                "out_for_delivery",
                "delivered",
            ],
            "delivered": [
                "delivered",
            ],
        }

        if new_status not in allowed_transitions.get(
            old_status,
            [],
        ):
            raise ValidationError(
                {
                    "status": (
                        f"Invalid delivery status transition: "
                        f"{old_status} → {new_status}."
                    )
                }
            )

        # ---------------------------------------------------------
        # ASSIGN RIDER
        # ---------------------------------------------------------

        if new_rider and new_rider != old_rider:

            # A rider cannot be assigned to another active
            # delivery while already handling one.
            has_other_active_delivery = Order.objects.filter(
                rider=new_rider,
                status__in=ACTIVE_DELIVERY_STATUSES,
            ).exclude(
                pk=order.pk
            ).exists()

            if has_other_active_delivery:
                raise ValidationError(
                    {
                        "rider": (
                            f"{new_rider.name} is already on delivery. "
                            "Please select an available rider."
                        )
                    }
                )

            # Delivered orders do not create an active delivery.
            if new_status != "delivered":
                new_rider.status = Rider.STATUS_ON_DELIVERY

                new_rider.save(
                    update_fields=[
                        "status",
                        "updated_at",
                    ]
                )

        # ---------------------------------------------------------
        # OUT FOR DELIVERY REQUIRES RIDER
        # ---------------------------------------------------------

        if new_status == "out_for_delivery" and not new_rider:
            raise ValidationError(
                {
                    "rider": (
                        "A rider must be assigned before "
                        "an order can be marked Out for Delivery."
                    )
                }
            )

        # ---------------------------------------------------------
        # DELIVERED ORDER REQUIRES RIDER
        # ---------------------------------------------------------

        if new_status == "delivered" and not new_rider:
            raise ValidationError(
                {
                    "rider": (
                        "A rider must be assigned before "
                        "an order can be marked Delivered."
                    )
                }
            )

        # ---------------------------------------------------------
        # SAVE ORDER
        # ---------------------------------------------------------

        serializer.save()

        # ---------------------------------------------------------
        # OLD RIDER
        # ---------------------------------------------------------

        if old_rider and old_rider != new_rider:
            sync_rider_status(old_rider)

        # ---------------------------------------------------------
        # NEW RIDER
        # ---------------------------------------------------------

        if new_rider:
            sync_rider_status(new_rider)

        # ---------------------------------------------------------
        # FINAL RIDER SYNCHRONIZATION
        # ---------------------------------------------------------

        updated_order = (
            Order.objects
            .select_related("rider")
            .get(pk=order.pk)
        )

        if updated_order.status == "delivered":
            sync_rider_status(
                updated_order.rider
            )


class AdminRiderListCreateView(
    generics.ListCreateAPIView
):
    authentication_classes = [
        AdminJWTAuthentication,
    ]

    permission_classes = [
        IsAdminAuthenticated,
    ]

    serializer_class = AdminRiderSerializer

    queryset = Rider.objects.all()

    def get_queryset(self):
        queryset = super().get_queryset()

        status_value = self.request.query_params.get(
            "status"
        )

        if status_value:
            queryset = queryset.filter(
                status=status_value
            )

        active = self.request.query_params.get(
            "is_active"
        )

        if active is not None:
            queryset = queryset.filter(
                is_active=active.lower() == "true"
            )

        search = self.request.query_params.get(
            "search"
        )

        if search:
            queryset = queryset.filter(
                name__icontains=search
            ) | queryset.filter(
                phone__icontains=search
            )

        return queryset

    @transaction.atomic
    def perform_create(self, serializer):
        requested_status = self.request.data.get(
            "status",
            Rider.STATUS_AVAILABLE,
        )

        # A newly created rider cannot be On Delivery
        # because they do not have an active delivery yet.
        if requested_status == Rider.STATUS_ON_DELIVERY:
            raise ValidationError(
                {
                    "status": (
                        "A new rider cannot be set to "
                        "On Delivery without an active delivery."
                    )
                }
            )

        # Only Available and Offline are valid when creating
        # a rider without an active delivery.
        if requested_status not in [
            Rider.STATUS_AVAILABLE,
            Rider.STATUS_OFFLINE,
        ]:
            requested_status = Rider.STATUS_AVAILABLE

        serializer.save(
            status=requested_status
        )


class AdminRiderDetailView(
    generics.RetrieveUpdateDestroyAPIView
):
    authentication_classes = [
        AdminJWTAuthentication,
    ]

    permission_classes = [
        IsAdminAuthenticated,
    ]

    serializer_class = AdminRiderSerializer

    queryset = Rider.objects.all()

    @transaction.atomic
    def perform_update(self, serializer):
        rider = self.get_object()

        has_active_delivery = Order.objects.filter(
            rider=rider,
            status__in=ACTIVE_DELIVERY_STATUSES,
        ).exists()

        requested_status = serializer.validated_data.get(
            "status",
            rider.status,
        )

        # ---------------------------------------------------------
        # RIDER HAS ACTIVE DELIVERY
        # ---------------------------------------------------------

        if has_active_delivery:

            # Rider must remain On Delivery while handling
            # an active order.
            if requested_status != Rider.STATUS_ON_DELIVERY:
                raise ValidationError(
                    {
                        "status": (
                            f"{rider.name} currently has an "
                            "active delivery and must remain "
                            "On Delivery until that delivery "
                            "is completed."
                        )
                    }
                )

            serializer.save(
                status=Rider.STATUS_ON_DELIVERY
            )

            return

        # ---------------------------------------------------------
        # NO ACTIVE DELIVERY
        # ---------------------------------------------------------

        # A rider cannot manually become On Delivery.
        # Assignment to an active order handles this automatically.
        if requested_status == Rider.STATUS_ON_DELIVERY:
            raise ValidationError(
                {
                    "status": (
                        "A rider cannot be set to On Delivery "
                        "without an active delivery."
                    )
                }
            )

        serializer.save(
            status=requested_status
        )

    @transaction.atomic
    def perform_destroy(self, instance):
        has_active_delivery = Order.objects.filter(
            rider=instance,
            status__in=ACTIVE_DELIVERY_STATUSES,
        ).exists()

        # Do not allow deleting a rider who is currently
        # handling an active delivery.
        if has_active_delivery:
            raise ValidationError(
                {
                    "detail": (
                        f"{instance.name} cannot be deleted "
                        "while handling an active delivery."
                    )
                }
            )

        instance.delete()