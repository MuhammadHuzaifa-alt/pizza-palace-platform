from django.urls import path

from .views import AdminReportsView


urlpatterns = [
    path(
        "",
        AdminReportsView.as_view(),
        name="admin-reports",
    ),
]