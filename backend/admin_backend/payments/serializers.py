from django.utils import timezone
from rest_framework import serializers

from client_backend.payments.models import Payment


class AdminPaymentSerializer(serializers.ModelSerializer):
    order_number = serializers.CharField(
        source="order.order_number",
        read_only=True,
    )

    customer_name = serializers.SerializerMethodField()

    customer_email = serializers.EmailField(
        source="order.customer.email",
        read_only=True,
    )

    class Meta:
        model = Payment

        fields = [
            "id",
            "order",
            "order_number",
            "customer_name",
            "customer_email",
            "payment_method",
            "status",
            "amount",
            "transaction_id",
            "gateway",
            "paid_at",
            "failure_reason",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "order",
            "order_number",
            "customer_name",
            "customer_email",
            "amount",
            "transaction_id",
            "gateway",
            "paid_at",
            "created_at",
            "updated_at",
        ]

    def get_customer_name(self, obj):
        customer = obj.order.customer

        if hasattr(customer, "full_name"):
            return customer.full_name

        return " ".join(
            part
            for part in [
                getattr(customer, "first_name", ""),
                getattr(customer, "last_name", ""),
            ]
            if part
        ).strip()

    def validate_status(self, value):
        instance = self.instance

        if instance is None:
            return value

        # We only allow the admin payment workflow:
        #
        # Pending COD -> Paid
        #
        # Other payment status changes are intentionally blocked here.

        if (
            instance.status == Payment.STATUS_PENDING
            and value == Payment.STATUS_PAID
        ):
            if (
                instance.payment_method
                != Payment.METHOD_CASH_ON_DELIVERY
            ):
                raise serializers.ValidationError(
                    "Only Cash on Delivery payments can be manually marked as paid by the admin."
                )

            return value

        if value == instance.status:
            return value

        raise serializers.ValidationError(
            "Invalid payment status transition."
        )

    def update(self, instance, validated_data):
        new_status = validated_data.get(
            "status",
            instance.status,
        )

        if (
            instance.status == Payment.STATUS_PENDING
            and new_status == Payment.STATUS_PAID
        ):
            instance.status = Payment.STATUS_PAID
            instance.paid_at = timezone.now()

            instance.save(
                update_fields=[
                    "status",
                    "paid_at",
                    "updated_at",
                ]
            )

            # Keep the related order's payment status
            # synchronized with the payment record.
            order = instance.order

            if hasattr(order, "payment_status"):
                order.payment_status = "paid"
                order.save(
                    update_fields=[
                        "payment_status",
                        "updated_at",
                    ]
                )

            return instance

        return super().update(
            instance,
            validated_data,
        )