from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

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

if settings.DEBUG:
    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT,
    )