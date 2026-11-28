from rest_framework import serializers

from client_backend.orders.models import Order, OrderItem


class AdminOrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = [
            "id",
            "menu_item",
            "item_name",
            "item_price",
            "quantity",
            "subtotal",
            "created_at",
        ]
        read_only_fields = fields


class AdminOrderSerializer(serializers.ModelSerializer):
    customer_database_id = serializers.IntegerField(
        source="customer.id",
        read_only=True,
    )

    customer_name = serializers.SerializerMethodField()

    customer_email = serializers.EmailField(
        source="customer.email",
        read_only=True,
    )

    customer_phone = serializers.SerializerMethodField()

    items = AdminOrderItemSerializer(
        many=True,
        read_only=True,
    )

    class Meta:
        model = Order

        fields = [
            "id",
            "order_number",

            # Customer
            "customer_database_id",
            "customer_name",
            "customer_email",
            "customer_phone",

            # Order status
            "status",
            "payment_status",
            "payment_method",

            # Delivery
            "delivery_full_name",
            "delivery_phone",
            "delivery_address",
            "delivery_area",
            "delivery_city",
            "delivery_postal_code",
            "delivery_instructions",

            # Amounts
            "subtotal",
            "delivery_fee",
            "discount",
            "total_amount",

            # Other
            "notes",
            "items",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "order_number",

            "customer_database_id",
            "customer_name",
            "customer_email",
            "customer_phone",

            "payment_status",

            "subtotal",
            "delivery_fee",
            "discount",
            "total_amount",

            "items",
            "created_at",
            "updated_at",
        ]

    def get_customer_name(self, obj):
        customer = obj.customer

        if hasattr(customer, "full_name"):
            return customer.full_name

        return f"{customer.first_name} {customer.last_name}".strip()

    def get_customer_phone(self, obj):
        return obj.customer.phone or ""