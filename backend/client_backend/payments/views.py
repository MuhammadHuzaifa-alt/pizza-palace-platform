import uuid

from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone

from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from client_backend.orders.models import Order

from .models import Payment
from .serializers import PaymentSerializer


class PaymentCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        order_id = request.data.get("order_id")
        payment_method = request.data.get("payment_method")

        if not order_id:
            return Response(
                {"detail": "order_id is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not payment_method:
            return Response(
                {"detail": "payment_method is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        allowed_methods = {
            Payment.METHOD_CASH_ON_DELIVERY,
            Payment.METHOD_CARD,
            Payment.METHOD_ONLINE,
        }

        if payment_method not in allowed_methods:
            return Response(
                {
                    "detail": (
                        "Invalid payment method. "
                        "Choose cash_on_delivery, card, or online."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        order = get_object_or_404(
            Order,
            pk=order_id,
            customer=request.user,
        )

        # Prevent duplicate payments for the same order.
        if hasattr(order, "payment"):
            return Response(
                {
                    "detail": "A payment already exists for this order."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        payment = Payment.objects.create(
            order=order,
            payment_method=payment_method,
            status=Payment.STATUS_PENDING,
            amount=order.total_amount,
        )

        serializer = PaymentSerializer(
            payment,
            context={"request": request},
        )

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED,
        )


class PaymentListView(generics.ListAPIView):
    serializer_class = PaymentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return (
            Payment.objects
            .filter(order__customer=self.request.user)
            .select_related("order")
        )


class PaymentDetailView(generics.RetrieveAPIView):
    serializer_class = PaymentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return (
            Payment.objects
            .filter(order__customer=self.request.user)
            .select_related("order")
        )


class CashOnDeliveryPaymentView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        order_id = request.data.get("order_id")

        if not order_id:
            return Response(
                {"detail": "order_id is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        order = get_object_or_404(
            Order,
            pk=order_id,
            customer=request.user,
        )

        if hasattr(order, "payment"):
            return Response(
                {
                    "detail": (
                        "A payment already exists for this order."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        payment = Payment.objects.create(
            order=order,
            payment_method=Payment.METHOD_CASH_ON_DELIVERY,
            status=Payment.STATUS_PENDING,
            amount=order.total_amount,
        )

        serializer = PaymentSerializer(
            payment,
            context={"request": request},
        )

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED,
        )