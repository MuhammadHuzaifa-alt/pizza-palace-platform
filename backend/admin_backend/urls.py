from django.urls import include, path


urlpatterns = [
    path("auth/", include("admin_backend.authentication.urls")),
    path("dashboard/", include("admin_backend.dashboard.urls")),
    path("menu/", include("admin_backend.menu.urls")),
    path("orders/", include("admin_backend.orders.urls")),
    path("payments/", include("admin_backend.payments.urls")),
    path("users/", include("admin_backend.users.urls")),
    path("delivery/", include("admin_backend.delivery.urls")),
    path("inventory/", include("admin_backend.inventory.urls")),
    path("reports/", include("admin_backend.reports.urls")),
    path("contact-messages/", include("admin_backend.contact.urls")),
]