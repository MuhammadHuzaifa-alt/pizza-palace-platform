from django.conf import settings
from django.contrib import admin
from django.urls import include, path, re_path
from django.views.static import serve

urlpatterns = [
    path(
        "admin/",
        admin.site.urls,
    ),

    path(
        "api/client/auth/",
        include(
            "client_backend.authentication.urls",
        ),
    ),

    path(
        "api/client/menu/",
        include(
            "client_backend.menu.urls",
        ),
    ),

    path(
        "api/client/addresses/",
        include(
            "client_backend.addresses.urls",
        ),
    ),

    path(
        "api/client/cart/",
        include(
            "client_backend.cart.urls",
        ),
    ),
    path(
        "api/client/orders/",
        include(
            "client_backend.orders.urls",
        ),
    ),
    path(
      "api/client/payments/",
      include("client_backend.payments.urls"),
   ),
   path(
        "api/client/contact/",
        include("client_backend.contact.urls"),
      ),
    path(
      "api/admin/",
     include("admin_backend.urls"),
    ),
]

urlpatterns += [
    re_path(
        r"^media/(?P<path>.*)$",
        serve,
        {
            "document_root": settings.MEDIA_ROOT,
        },
    ),
]