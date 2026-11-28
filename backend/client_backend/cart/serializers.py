from rest_framework import serializers

from .models import Cart, CartItem


class CartItemSerializer(serializers.ModelSerializer):
    menu_item_name = serializers.CharField(
        source="menu_item.name",
        read_only=True,
    )

    menu_item_price = serializers.DecimalField(
        source="menu_item.price",
        max_digits=10,
        decimal_places=2,
        read_only=True,
    )

    menu_item_image = serializers.SerializerMethodField()

    subtotal = serializers.DecimalField(
        max_digits=12,
        decimal_places=2,
        read_only=True,
    )

    class Meta:
        model = CartItem
        fields = [
            "id",
            "menu_item",
            "menu_item_name",
            "menu_item_price",
            "menu_item_image",
            "quantity",
            "subtotal",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "menu_item_name",
            "menu_item_price",
            "menu_item_image",
            "subtotal",
            "created_at",
            "updated_at",
        ]

    def get_menu_item_image(self, obj):
        if not obj.menu_item.image:
            return None

        request = self.context.get("request")

        if request:
            return request.build_absolute_uri(
                obj.menu_item.image.url
            )

        return obj.menu_item.image.url


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(
        many=True,
        read_only=True,
    )

    total_amount = serializers.DecimalField(
        max_digits=12,
        decimal_places=2,
        read_only=True,
    )

    item_count = serializers.SerializerMethodField()

    class Meta:
        model = Cart
        fields = [
            "id",
            "items",
            "item_count",
            "total_amount",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "items",
            "item_count",
            "total_amount",
            "created_at",
            "updated_at",
        ]

    def get_item_count(self, obj):
        return sum(
            item.quantity
            for item in obj.items.all()
        )