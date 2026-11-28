from rest_framework import serializers

from client_backend.orders.models import Order

from .models import Rider


class AdminDeliverySerializer(serializers.ModelSerializer):
    customer_name = serializers.SerializerMethodField()

    customer_email = serializers.EmailField(
        source="customer.email",
        read_only=True,
    )

    customer_phone = serializers.SerializerMethodField()

    rider_name = serializers.SerializerMethodField()
    rider_phone = serializers.SerializerMethodField()
    rider_vehicle = serializers.SerializerMethodField()

    class Meta:
        model = Order

        fields = [
            "id",
            "order_number",

            "customer_name",
            "customer_email",
            "customer_phone",

            "delivery_full_name",
            "delivery_phone",
            "delivery_address",
            "delivery_area",
            "delivery_city",
            "delivery_postal_code",
            "delivery_instructions",

            "rider",
            "rider_name",
            "rider_phone",
            "rider_vehicle",

            "status",
            "payment_status",
            "payment_method",

            "total_amount",
            "notes",

            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "order_number",

            "customer_name",
            "customer_email",
            "customer_phone",

            "delivery_full_name",
            "delivery_phone",
            "delivery_address",
            "delivery_area",
            "delivery_city",
            "delivery_postal_code",
            "delivery_instructions",

            "rider_name",
            "rider_phone",
            "rider_vehicle",

            "payment_status",
            "payment_method",
            "total_amount",

            "created_at",
            "updated_at",
        ]

    def get_customer_name(self, obj):
        customer = obj.customer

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

    def get_customer_phone(self, obj):
        return getattr(
            obj.customer,
            "phone",
            "",
        )

    def get_rider_name(self, obj):
        if not obj.rider:
            return ""

        return obj.rider.name

    def get_rider_phone(self, obj):
        if not obj.rider:
            return ""

        return obj.rider.phone

    def get_rider_vehicle(self, obj):
        if not obj.rider:
            return ""

        return obj.rider.get_vehicle_display()


class AdminRiderSerializer(serializers.ModelSerializer):
    deliveries = serializers.SerializerMethodField()

    joined_date = serializers.DateTimeField(
        source="created_at",
        read_only=True,
    )

    class Meta:
        model = Rider

        fields = [
            "id",
            "name",
            "phone",
            "vehicle",
            "vehicle_number",
            "status",
            "is_active",
            "deliveries",
            "joined_date",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "deliveries",
            "joined_date",
            "created_at",
            "updated_at",
        ]

    def get_deliveries(self, obj):
        return obj.orders.filter(
            status__in=[
                "out_for_delivery",
                "delivered",
            ]
        ).count()