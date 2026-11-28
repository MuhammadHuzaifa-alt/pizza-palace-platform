from django.urls import path

from .views import (
    AdminCategoryDetailView,
    AdminCategoryListCreateView,
    AdminMenuItemDetailView,
    AdminMenuItemListCreateView,
)


urlpatterns = [
    # -------------------------------------------------
    # Categories
    # -------------------------------------------------

    path(
        "categories/",
        AdminCategoryListCreateView.as_view(),
        name="admin-category-list-create",
    ),

    path(
        "categories/<int:pk>/",
        AdminCategoryDetailView.as_view(),
        name="admin-category-detail",
    ),

    # -------------------------------------------------
    # Menu Items
    # -------------------------------------------------

    path(
        "items/",
        AdminMenuItemListCreateView.as_view(),
        name="admin-menu-item-list-create",
    ),

    path(
        "items/<int:pk>/",
        AdminMenuItemDetailView.as_view(),
        name="admin-menu-item-detail",
    ),
]