from django.apps import AppConfig


class AuthenticationConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "admin_backend.authentication"
    label = "admin_authentication"
    verbose_name = "Admin Authentication"