from django.urls import path

from .views import (
    CashOnDeliveryPaymentView,
    PaymentCreateView,
    PaymentDetailView,
    PaymentListView,
)


urlpatterns = [
    path(
        "create/",
        PaymentCreateView.as_view(),
        name="payment-create",
    ),
    path(
        "cash-on-delivery/",
        CashOnDeliveryPaymentView.as_view(),
        name="cash-on-delivery-payment",
    ),
    path(
        "",
        PaymentListView.as_view(),
        name="payment-list",
    ),
    path(
        "<int:pk>/",
        PaymentDetailView.as_view(),
        name="payment-detail",
    ),
]