from django.urls import path

from .views import (
    AdminContactMessageDetailView,
    AdminContactMessageListView,
    AdminContactMessageReadStatusView,
)

urlpatterns = [
    path(
        "",
        AdminContactMessageListView.as_view(),
        name="admin-contact-message-list",
    ),
    path(
        "<int:pk>/",
        AdminContactMessageDetailView.as_view(),
        name="admin-contact-message-detail",
    ),
    path(
        "<int:pk>/read-status/",
        AdminContactMessageReadStatusView.as_view(),
        name="admin-contact-message-read-status",
    ),
]