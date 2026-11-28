from django.db import models

from client_backend.orders.models import Order


class Payment(models.Model):
    METHOD_CASH_ON_DELIVERY = "cash_on_delivery"
    METHOD_CARD = "card"
    METHOD_ONLINE = "online"

    PAYMENT_METHOD_CHOICES = [
        (METHOD_CASH_ON_DELIVERY, "Cash on Delivery"),
        (METHOD_CARD, "Card"),
        (METHOD_ONLINE, "Online"),
    ]

    STATUS_PENDING = "pending"
    STATUS_PAID = "paid"
    STATUS_FAILED = "failed"
    STATUS_REFUNDED = "refunded"

    STATUS_CHOICES = [
        (STATUS_PENDING, "Pending"),
        (STATUS_PAID, "Paid"),
        (STATUS_FAILED, "Failed"),
        (STATUS_REFUNDED, "Refunded"),
    ]

    order = models.OneToOneField(
        Order,
        on_delete=models.PROTECT,
        related_name="payment",
    )

    payment_method = models.CharField(
        max_length=30,
        choices=PAYMENT_METHOD_CHOICES,
        default=METHOD_CASH_ON_DELIVERY,
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default=STATUS_PENDING,
    )

    amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
    )

    transaction_id = models.CharField(
        max_length=150,
        blank=True,
        null=True,
        unique=True,
    )

    gateway = models.CharField(
        max_length=50,
        blank=True,
    )

    paid_at = models.DateTimeField(
        blank=True,
        null=True,
    )

    failure_reason = models.TextField(
        blank=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Payment - {self.order.order_number}"