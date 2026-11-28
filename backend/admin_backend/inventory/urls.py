from django.urls import path

from .views import (
    AdminInventoryAdjustmentView,
    AdminInventoryDetailView,
    AdminInventoryListCreateView,
)


urlpatterns = [
    path(
        "",
        AdminInventoryListCreateView.as_view(),
        name="admin-inventory-list-create",
    ),
    path(
        "<int:pk>/",
        AdminInventoryDetailView.as_view(),
        name="admin-inventory-detail",
    ),
    path(
        "<int:pk>/adjust/",
        AdminInventoryAdjustmentView.as_view(),
        name="admin-inventory-adjust",
    ),
]