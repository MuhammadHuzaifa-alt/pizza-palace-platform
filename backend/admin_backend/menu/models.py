from rest_framework import serializers

from client_backend.menu.models import (
    Category,
    MenuItem,
)


class AdminCategorySerializer(
    serializers.ModelSerializer
):

    item_count = serializers.IntegerField(
        source="items.count",
        read_only=True,
    )

    class Meta:
        model = Category

        fields = [
            "id",
            "name",
            "description",
            "image",
            "is_active",
            "item_count",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "item_count",
            "created_at",
            "updated_at",
        ]


class AdminMenuItemSerializer(
    serializers.ModelSerializer
):

    category_name = serializers.CharField(
        source="category.name",
        read_only=True,
    )

    class Meta:
        model = MenuItem

        fields = [
            "id",
            "category",
            "category_name",
            "name",
            "description",
            "price",
            "image",
            "is_available",
            "is_active",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "category_name",
            "created_at",
            "updated_at",
        ]