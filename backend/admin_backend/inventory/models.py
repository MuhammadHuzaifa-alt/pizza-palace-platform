from django.db import models

from client_backend.menu.models import MenuItem


class InventoryItem(models.Model):

    menu_item = models.OneToOneField(
        MenuItem,
        on_delete=models.CASCADE,
        related_name="inventory",
    )

    stock_quantity = models.PositiveIntegerField(
        default=0
    )

    low_stock_threshold = models.PositiveIntegerField(
        default=5
    )

    is_active = models.BooleanField(
        default=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    class Meta:
        ordering = ["menu_item__name"]

    @property
    def is_low_stock(self):
        return (
            self.stock_quantity
            <= self.low_stock_threshold
        )

    def __str__(self):
        
        return self.menu_item.name