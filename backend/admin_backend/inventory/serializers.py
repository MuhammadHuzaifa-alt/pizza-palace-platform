from rest_framework import serializers

from client_backend.menu.models import MenuItem

from .models import InventoryItem


class AdminInventorySerializer(serializers.ModelSerializer):
    menu_item_name = serializers.CharField(
        source="menu_item.name",
        read_only=True,
    )

    category_name = serializers.CharField(
        source="menu_item.category.name",
        read_only=True,
    )

    menu_item_price = serializers.DecimalField(
        source="menu_item.price",
        max_digits=10,
        decimal_places=2,
        read_only=True,
    )

    is_low_stock = serializers.BooleanField(
        read_only=True,
    )

    class Meta:
        model = InventoryItem
        fields = [
            "id",
            "menu_item",
            "menu_item_name",
            "category_name",
            "menu_item_price",
            "stock_quantity",
            "low_stock_threshold",
            "is_low_stock",
            "is_active",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "menu_item_name",
            "category_name",
            "menu_item_price",
            "is_low_stock",
            "created_at",
            "updated_at",
        ]

    def validate_menu_item(self, value):
        if self.instance is not None:
            existing = (
                InventoryItem.objects
                .filter(menu_item=value)
                .exclude(pk=self.instance.pk)
                .exists()
            )
        else:
            existing = InventoryItem.objects.filter(
                menu_item=value
            ).exists()

        if existing:
            raise serializers.ValidationError(
                "This menu item already has an inventory record."
            )

        return value