from django.urls import path

from .views import (
    CheckoutView,
    OrderDetailView,
    OrderListView,
    OrderTrackingView,
)

urlpatterns = [
    path(
        "checkout/",
        CheckoutView.as_view(),
        name="checkout",
    ),
    path(
        "",
        OrderListView.as_view(),
        name="order-list",
    ),
    path(
        "<int:pk>/",
        OrderDetailView.as_view(),
        name="order-detail",
    ),

    path(
     "<int:pk>/tracking/",
     OrderTrackingView.as_view(),
     name="order-tracking",
    ),
]