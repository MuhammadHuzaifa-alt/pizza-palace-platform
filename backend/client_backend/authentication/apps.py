from django.apps import AppConfig


class ClientAuthConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "client_backend.authentication"
    label = "client_auth"