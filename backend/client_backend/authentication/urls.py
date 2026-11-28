from django.urls import path

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

from .views import (
    CurrentCustomerView,
    CustomerProfileUpdateView,
    CustomerRegistrationView,
)


urlpatterns = [
    path(
        "register/",
        CustomerRegistrationView.as_view(),
        name="customer-register",
    ),
    path(
        "login/",
        TokenObtainPairView.as_view(),
        name="customer-login",
    ),
    path(
        "token/refresh/",
        TokenRefreshView.as_view(),
        name="token-refresh",
    ),
    path(
        "me/",
        CurrentCustomerView.as_view(),
        name="current-customer",
    ),
    path(
        "profile/",
        CustomerProfileUpdateView.as_view(),
        name="customer-profile",
    ),
]