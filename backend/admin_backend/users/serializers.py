from django.db.models import Sum
from rest_framework import serializers

from client_backend.addresses.models import Address
from client_backend.authentication.models import Customer
from client_backend.orders.models import Order


class AdminCustomerAddressSerializer(
    serializers.ModelSerializer
):
    class Meta:
        model = Address
        fields = [
            "id",
            "label",
            "full_name",
            "phone",
            "address_line",
            "area",
            "city",
            "postal_code",
            "delivery_instructions",
            "is_default",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
        ]


class AdminCustomerOrderItemSerializer(
    serializers.ModelSerializer
):
    class Meta:
        model = Order.items.rel.related_model
        fields = [
            "id",
            "menu_item",
            "item_name",
            "item_price",
            "quantity",
            "subtotal",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "menu_item",
            "item_name",
            "item_price",
            "quantity",
            "subtotal",
            "created_at",
        ]


class AdminCustomerOrderSerializer(
    serializers.ModelSerializer
):
    items = AdminCustomerOrderItemSerializer(
        many=True,
        read_only=True,
    )

    class Meta:
        model = Order
        fields = [
            "id",
            "order_number",
            "status",
            "payment_status",
            "payment_method",
            "delivery_full_name",
            "delivery_phone",
            "delivery_address",
            "delivery_area",
            "delivery_city",
            "delivery_postal_code",
            "delivery_instructions",
            "subtotal",
            "delivery_fee",
            "discount",
            "total_amount",
            "notes",
            "items",
            "created_at",
            "updated_at",
        ]

        read_only_fields = fields


class AdminCustomerSerializer(
    serializers.ModelSerializer
):
    full_name = serializers.SerializerMethodField()
    order_count = serializers.SerializerMethodField()
    total_spent = serializers.SerializerMethodField()

    class Meta:
        model = Customer
        fields = [
            "id",
            "email",
            "full_name",
            "phone",
            "is_active",
            "date_joined",
            "updated_at",
            "order_count",
            "total_spent",
        ]

        read_only_fields = [
            "id",
            "email",
            "full_name",
            "date_joined",
            "updated_at",
            "order_count",
            "total_spent",
        ]

    def get_full_name(self, obj):
        if hasattr(obj, "full_name"):
            return obj.full_name

        return " ".join(
            part
            for part in [
                getattr(obj, "first_name", ""),
                getattr(obj, "last_name", ""),
            ]
            if part
        ).strip()

    def get_order_count(self, obj):
        return obj.orders.count()

    def get_total_spent(self, obj):
        result = obj.orders.filter(
            payment_status="paid"
        ).aggregate(
            total=Sum("total_amount")
        )

        return result["total"] or 0


class AdminCustomerDetailSerializer(
    AdminCustomerSerializer
):
    addresses = AdminCustomerAddressSerializer(
        many=True,
        read_only=True,
    )

    orders = AdminCustomerOrderSerializer(
        many=True,
        read_only=True,
    )

    class Meta(AdminCustomerSerializer.Meta):
        fields = AdminCustomerSerializer.Meta.fields + [
            "addresses",
            "orders",
        ]

        read_only_fields = (
            AdminCustomerSerializer.Meta.read_only_fields
            + [
                "addresses",
                "orders",
            ]
        )