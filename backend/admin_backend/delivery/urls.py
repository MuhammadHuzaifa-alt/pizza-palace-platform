from django.urls import path

from .views import (
    AdminDeliveryDetailView,
    AdminDeliveryListView,
    AdminRiderDetailView,
    AdminRiderListCreateView,
)


urlpatterns = [
    path(
        "",
        AdminDeliveryListView.as_view(),
        name="admin-delivery-list",
    ),

    path(
        "<int:pk>/",
        AdminDeliveryDetailView.as_view(),
        name="admin-delivery-detail",
    ),

    path(
        "riders/",
        AdminRiderListCreateView.as_view(),
        name="admin-rider-list-create",
    ),

    path(
        "riders/<int:pk>/",
        AdminRiderDetailView.as_view(),
        name="admin-rider-detail",
    ),
]