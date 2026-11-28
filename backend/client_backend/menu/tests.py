from decimal import Decimal

from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Category, MenuItem


class MenuTests(APITestCase):
    def setUp(self):
        self.pizza_category = Category.objects.create(
            name="Pizza",
            description="Fresh pizzas",
            is_active=True,
        )

        self.burger_category = Category.objects.create(
            name="Burgers",
            description="Fresh burgers",
            is_active=True,
        )

        self.inactive_category = Category.objects.create(
            name="Inactive Category",
            description="Hidden category",
            is_active=False,
        )

        self.pizza = MenuItem.objects.create(
            category=self.pizza_category,
            name="Chicken Tikka Pizza",
            description="Chicken tikka pizza",
            price=Decimal("899.00"),
            is_available=True,
            is_active=True,
        )

        self.fajita = MenuItem.objects.create(
            category=self.pizza_category,
            name="Fajita Pizza",
            description="Fajita pizza",
            price=Decimal("999.00"),
            is_available=True,
            is_active=True,
        )

        self.burger = MenuItem.objects.create(
            category=self.burger_category,
            name="Zinger Burger",
            description="Zinger burger",
            price=Decimal("599.00"),
            is_available=True,
            is_active=True,
        )

        self.inactive_item = MenuItem.objects.create(
            category=self.pizza_category,
            name="Inactive Pizza",
            description="Inactive pizza",
            price=Decimal("700.00"),
            is_available=True,
            is_active=False,
        )

        self.unavailable_item = MenuItem.objects.create(
            category=self.pizza_category,
            name="Unavailable Pizza",
            description="Unavailable pizza",
            price=Decimal("750.00"),
            is_available=False,
            is_active=True,
        )

        self.inactive_category_item = MenuItem.objects.create(
            category=self.inactive_category,
            name="Hidden Pizza",
            description="Pizza from inactive category",
            price=Decimal("800.00"),
            is_available=True,
            is_active=True,
        )

        self.menu_url = "/api/client/menu/"
        self.categories_url = "/api/client/menu/categories/"

    def test_menu_list_returns_active_available_items(self):
        response = self.client.get(self.menu_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            len(response.data),
            3,
        )

        returned_names = {
            item["name"]
            for item in response.data
        }

        self.assertEqual(
            returned_names,
            {
                "Chicken Tikka Pizza",
                "Fajita Pizza",
                "Zinger Burger",
            },
        )

    def test_menu_list_excludes_inactive_items(self):
        response = self.client.get(self.menu_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        returned_names = {
            item["name"]
            for item in response.data
        }

        self.assertNotIn(
            "Inactive Pizza",
            returned_names,
        )

    def test_menu_list_excludes_unavailable_items(self):
        response = self.client.get(self.menu_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        returned_names = {
            item["name"]
            for item in response.data
        }

        self.assertNotIn(
            "Unavailable Pizza",
            returned_names,
        )

    def test_menu_list_excludes_items_from_inactive_categories(self):
        response = self.client.get(self.menu_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        returned_names = {
            item["name"]
            for item in response.data
        }

        self.assertNotIn(
            "Hidden Pizza",
            returned_names,
        )

    def test_menu_item_contains_expected_data(self):
        response = self.client.get(
            f"{self.menu_url}{self.pizza.id}/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["name"],
            "Chicken Tikka Pizza",
        )

        self.assertEqual(
            Decimal(str(response.data["price"])),
            Decimal("899.00"),
        )

    def test_menu_item_detail_returns_active_available_item(self):
        response = self.client.get(
            f"{self.menu_url}{self.fajita.id}/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["id"],
            self.fajita.id,
        )

    def test_menu_item_detail_rejects_inactive_item(self):
        response = self.client.get(
            f"{self.menu_url}{self.inactive_item.id}/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

    def test_menu_item_detail_rejects_unavailable_item(self):
        response = self.client.get(
            f"{self.menu_url}{self.unavailable_item.id}/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

    def test_menu_item_detail_rejects_item_from_inactive_category(self):
        response = self.client.get(
            f"{self.menu_url}{self.inactive_category_item.id}/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

    def test_menu_category_filter(self):
        response = self.client.get(
            self.menu_url,
            {
                "category": self.pizza_category.id,
            },
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        returned_names = {
            item["name"]
            for item in response.data
        }

        self.assertEqual(
            returned_names,
            {
                "Chicken Tikka Pizza",
                "Fajita Pizza",
            },
        )

    def test_menu_category_filter_does_not_return_other_categories(self):
        response = self.client.get(
            self.menu_url,
            {
                "category": self.burger_category.id,
            },
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        returned_names = {
            item["name"]
            for item in response.data
        }

        self.assertEqual(
            returned_names,
            {
                "Zinger Burger",
            },
        )

    def test_menu_invalid_category_returns_empty_list(self):
        response = self.client.get(
            self.menu_url,
            {
                "category": 999999,
            },
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data,
            [],
        )

    def test_category_list_returns_active_categories(self):
        response = self.client.get(
            self.categories_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        returned_names = {
            category["name"]
            for category in response.data
        }

        self.assertEqual(
            returned_names,
            {
                "Pizza",
                "Burgers",
            },
        )

        self.assertNotIn(
            "Inactive Category",
            returned_names,
        )

    def test_category_list_contains_related_menu_items(self):
        response = self.client.get(
            self.categories_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        pizza_category = next(
            category
            for category in response.data
            if category["name"] == "Pizza"
        )

        self.assertIn(
            "items",
            pizza_category,
        )

        item_names = {
            item["name"]
            for item in pizza_category["items"]
        }

        self.assertIn(
            "Chicken Tikka Pizza",
            item_names,
        )

        self.assertIn(
            "Fajita Pizza",
            item_names,
        )

    def test_category_list_is_public(self):
        response = self.client.get(
            self.categories_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )