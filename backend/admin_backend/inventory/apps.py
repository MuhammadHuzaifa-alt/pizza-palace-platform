from django.apps import AppConfig


class AdminInventoryConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "admin_backend.inventory"
    label = "admin_inventory"