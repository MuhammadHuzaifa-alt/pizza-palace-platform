from rest_framework import serializers

from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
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
        read_only_fields = [
            "id",
            "item_name",
            "item_price",
            "subtotal",
            "created_at",
        ]


class OrderSerializer(serializers.ModelSerializer):
    customer_email = serializers.EmailField(
        source="customer.email",
        read_only=True,
    )

    items = OrderItemSerializer(
        many=True,
        read_only=True,
    )

    status_display = serializers.CharField(
        source="get_status_display",
        read_only=True,
    )

    payment_status_display = serializers.CharField(
        source="get_payment_status_display",
        read_only=True,
    )

    class Meta:
        model = Order

        fields = [
            "id",
            "order_number",
            "customer_email",
            "status",
            "status_display",
            "payment_status",
            "payment_status_display",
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

        read_only_fields = [
            "id",
            "order_number",
            "customer_email",
            "status",
            "status_display",
            "payment_status",
            "payment_status_display",
            "subtotal",
            "delivery_fee",
            "discount",
            "total_amount",
            "items",
            "created_at",
            "updated_at",
        ]


class OrderTrackingSerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(
        source="get_status_display",
        read_only=True,
    )

    timeline = serializers.SerializerMethodField()

    class Meta:
        model = Order

        fields = [
            "id",
            "order_number",
            "status",
            "status_display",
            "timeline",
            "created_at",
            "updated_at",
        ]

        read_only_fields = fields

    def get_timeline(self, obj):
        statuses = [
            (
                Order.STATUS_PENDING,
                "Pending",
            ),
            (
                Order.STATUS_CONFIRMED,
                "Confirmed",
            ),
            (
                Order.STATUS_PREPARING,
                "Preparing",
            ),
            (
                Order.STATUS_READY,
                "Ready",
            ),
            (
                Order.STATUS_OUT_FOR_DELIVERY,
                "Out for Delivery",
            ),
            (
                Order.STATUS_DELIVERED,
                "Delivered",
            ),
        ]

        current_index = next(
            (
                index
                for index, (status, _) in enumerate(statuses)
                if status == obj.status
            ),
            0,
        )

        return [
            {
                "status": status,
                "label": label,
                "completed": index < current_index,
                "current": index == current_index,
            }
            for index, (status, label) in enumerate(statuses)
        ]