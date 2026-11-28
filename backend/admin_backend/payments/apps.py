from django.apps import AppConfig


class AdminPaymentsConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "admin_backend.payments"
    label = "admin_payments"