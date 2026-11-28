from django.urls import path

from .views import (
    CategoryListView,
    MenuItemDetailView,
    MenuItemListView,
)


urlpatterns = [
    path(
        "",
        MenuItemListView.as_view(),
        name="menu-list",
    ),
    path(
        "categories/",
        CategoryListView.as_view(),
        name="category-list",
    ),
    path(
        "<int:pk>/",
        MenuItemDetailView.as_view(),
        name="menu-detail",
    ),
]