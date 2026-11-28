from django.apps import AppConfig


class AdminUsersConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "admin_backend.users"
    label = "admin_users"