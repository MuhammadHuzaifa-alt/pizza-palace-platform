from decimal import Decimal

from rest_framework import status
from rest_framework.test import APITestCase

from admin_backend.authentication.models import AdminUser
from client_backend.menu.models import Category, MenuItem


class AdminMenuTests(APITestCase):
    def setUp(self):
        self.password = "StrongAdminPassword123!"

        self.admin = AdminUser.objects.create(
            email="admin@test.com",
            name="Test Admin",
            role=AdminUser.ROLE_ADMIN,
            is_active=True,
        )
        self.admin.set_password(self.password)
        self.admin.save()

        self.login_url = "/api/admin/auth/login/"
        self.category_url = "/api/admin/menu/categories/"
        self.item_url = "/api/admin/menu/items/"

        login_response = self.client.post(
            self.login_url,
            {
                "email": "admin@test.com",
                "password": self.password,
            },
            format="json",
        )

        self.access_token = login_response.data["access"]

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {self.access_token}"
        )

    # ---------------------------------------------------------
    # HELPERS
    # ---------------------------------------------------------

    def create_category(
        self,
        name="Pizza",
        description="Pizza category",
        is_active=True,
    ):
        return Category.objects.create(
            name=name,
            description=description,
            is_active=is_active,
        )

    def create_menu_item(
        self,
        category=None,
        name="Chicken Tikka Pizza",
        description="Chicken tikka pizza",
        price=Decimal("899.00"),
        is_available=True,
        is_active=True,
    ):
        if category is None:
            category = self.create_category()

        return MenuItem.objects.create(
            category=category,
            name=name,
            description=description,
            price=price,
            is_available=is_available,
            is_active=is_active,
        )

    # ---------------------------------------------------------
    # AUTHENTICATION
    # ---------------------------------------------------------

    def test_category_list_requires_admin_authentication(self):
        self.client.credentials()

        response = self.client.get(
            self.category_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_category_create_requires_admin_authentication(self):
        self.client.credentials()

        response = self.client.post(
            self.category_url,
            {
                "name": "Pizza",
                "description": "Pizza category",
                "is_active": True,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_item_list_requires_admin_authentication(self):
        self.client.credentials()

        response = self.client.get(
            self.item_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_item_create_requires_admin_authentication(self):
        self.client.credentials()

        category = self.create_category()

        response = self.client.post(
            self.item_url,
            {
                "category": category.id,
                "name": "Chicken Tikka Pizza",
                "description": "Pizza",
                "price": "899.00",
                "is_available": True,
                "is_active": True,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    # ---------------------------------------------------------
    # CATEGORY LIST
    # ---------------------------------------------------------

    def test_category_list_returns_all_categories(self):
        category_one = self.create_category(
            name="Pizza"
        )
        category_two = self.create_category(
            name="Burgers"
        )

        response = self.client.get(
            self.category_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            len(response.data),
            2,
        )

        returned_ids = {
            item["id"]
            for item in response.data
        }

        self.assertIn(
            category_one.id,
            returned_ids,
        )
        self.assertIn(
            category_two.id,
            returned_ids,
        )

    def test_category_list_contains_expected_fields(self):
        category = self.create_category()

        response = self.client.get(
            self.category_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        data = response.data[0]

        expected_fields = [
            "id",
            "name",
            "description",
            "image",
            "is_active",
            "item_count",
            "created_at",
            "updated_at",
        ]

        for field in expected_fields:
            self.assertIn(
                field,
                data,
            )

    def test_category_item_count_is_correct(self):
        category = self.create_category()

        self.create_menu_item(
            category=category,
            name="Pizza One",
        )
        self.create_menu_item(
            category=category,
            name="Pizza Two",
        )
        self.create_menu_item(
            category=category,
            name="Pizza Three",
        )

        response = self.client.get(
            self.category_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data[0]["item_count"],
            3,
        )

    # ---------------------------------------------------------
    # CATEGORY CREATE
    # ---------------------------------------------------------

    def test_admin_can_create_category(self):
        response = self.client.post(
            self.category_url,
            {
                "name": "Pizza",
                "description": "Pizza category",
                "is_active": True,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        self.assertEqual(
            response.data["name"],
            "Pizza",
        )

        self.assertEqual(
            response.data["description"],
            "Pizza category",
        )

        self.assertTrue(
            response.data["is_active"]
        )

        self.assertEqual(
            response.data["item_count"],
            0,
        )

        self.assertTrue(
            Category.objects.filter(
                name="Pizza"
            ).exists()
        )

    def test_category_requires_name(self):
        response = self.client.post(
            self.category_url,
            {
                "description": "Pizza category",
                "is_active": True,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertIn(
            "name",
            response.data,
        )

    # ---------------------------------------------------------
    # CATEGORY DETAIL
    # ---------------------------------------------------------

    def test_admin_can_retrieve_category(self):
        category = self.create_category()

        response = self.client.get(
            f"{self.category_url}{category.id}/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["id"],
            category.id,
        )
        self.assertEqual(
            response.data["name"],
            category.name,
        )

    def test_category_detail_returns_404_for_missing_category(self):
        response = self.client.get(
            f"{self.category_url}99999/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

    # ---------------------------------------------------------
    # CATEGORY UPDATE
    # ---------------------------------------------------------

    def test_admin_can_update_category(self):
        category = self.create_category(
            name="Pizza"
        )

        response = self.client.patch(
            f"{self.category_url}{category.id}/",
            {
                "name": "Premium Pizza",
                "description": "Premium pizzas",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        category.refresh_from_db()

        self.assertEqual(
            category.name,
            "Premium Pizza",
        )
        self.assertEqual(
            category.description,
            "Premium pizzas",
        )

    def test_admin_can_deactivate_category(self):
        category = self.create_category(
            is_active=True
        )

        response = self.client.patch(
            f"{self.category_url}{category.id}/",
            {
                "is_active": False,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        category.refresh_from_db()

        self.assertFalse(
            category.is_active
        )

    # ---------------------------------------------------------
    # CATEGORY DELETE
    # ---------------------------------------------------------

    def test_admin_can_delete_category_without_menu_items(self):
        category = self.create_category()

        response = self.client.delete(
            f"{self.category_url}{category.id}/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_204_NO_CONTENT,
        )

        self.assertFalse(
            Category.objects.filter(
                id=category.id
            ).exists()
        )

    # ---------------------------------------------------------
    # MENU ITEM LIST
    # ---------------------------------------------------------

    def test_menu_item_list_returns_all_items(self):
        category = self.create_category()

        item_one = self.create_menu_item(
            category=category,
            name="Chicken Tikka Pizza",
        )
        item_two = self.create_menu_item(
            category=category,
            name="Fajita Pizza",
        )

        response = self.client.get(
            self.item_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            len(response.data),
            2,
        )

        returned_ids = {
            item["id"]
            for item in response.data
        }

        self.assertIn(
            item_one.id,
            returned_ids,
        )
        self.assertIn(
            item_two.id,
            returned_ids,
        )

    def test_menu_item_list_includes_inactive_items(self):
        category = self.create_category()

        active_item = self.create_menu_item(
            category=category,
            name="Active Pizza",
            is_active=True,
        )

        inactive_item = self.create_menu_item(
            category=category,
            name="Inactive Pizza",
            is_active=False,
        )

        response = self.client.get(
            self.item_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        returned_ids = {
            item["id"]
            for item in response.data
        }

        self.assertIn(
            active_item.id,
            returned_ids,
        )
        self.assertIn(
            inactive_item.id,
            returned_ids,
        )

    def test_menu_item_list_includes_unavailable_items(self):
        category = self.create_category()

        unavailable_item = self.create_menu_item(
            category=category,
            name="Unavailable Pizza",
            is_available=False,
        )

        response = self.client.get(
            self.item_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        returned_ids = {
            item["id"]
            for item in response.data
        }

        self.assertIn(
            unavailable_item.id,
            returned_ids,
        )

    def test_menu_item_contains_expected_fields(self):
        category = self.create_category()

        self.create_menu_item(
            category=category,
            name="Chicken Tikka Pizza",
            price=Decimal("899.00"),
        )

        response = self.client.get(
            self.item_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        data = response.data[0]

        expected_fields = [
            "id",
            "category",
            "category_name",
            "name",
            "description",
            "price",
            "image",
            "is_available",
            "is_active",
            "created_at",
            "updated_at",
        ]

        for field in expected_fields:
            self.assertIn(
                field,
                data,
            )

    def test_menu_item_returns_category_name(self):
        category = self.create_category(
            name="Pizza"
        )

        self.create_menu_item(
            category=category,
            name="Chicken Tikka Pizza",
        )

        response = self.client.get(
            self.item_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data[0]["category_name"],
            "Pizza",
        )

    # ---------------------------------------------------------
    # MENU ITEM CREATE
    # ---------------------------------------------------------

    def test_admin_can_create_menu_item(self):
        category = self.create_category(
            name="Pizza"
        )

        response = self.client.post(
            self.item_url,
            {
                "category": category.id,
                "name": "Chicken Tikka Pizza",
                "description": "Chicken tikka pizza",
                "price": "899.00",
                "is_available": True,
                "is_active": True,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        self.assertEqual(
            response.data["name"],
            "Chicken Tikka Pizza",
        )

        self.assertEqual(
            Decimal(str(response.data["price"])),
            Decimal("899.00"),
        )

        self.assertEqual(
            response.data["category"],
            category.id,
        )

        self.assertEqual(
            response.data["category_name"],
            "Pizza",
        )

        self.assertTrue(
            MenuItem.objects.filter(
                name="Chicken Tikka Pizza"
            ).exists()
        )

    def test_menu_item_requires_category(self):
        response = self.client.post(
            self.item_url,
            {
                "name": "Chicken Tikka Pizza",
                "description": "Pizza",
                "price": "899.00",
                "is_available": True,
                "is_active": True,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertIn(
            "category",
            response.data,
        )

    def test_menu_item_requires_name(self):
        category = self.create_category()

        response = self.client.post(
            self.item_url,
            {
                "category": category.id,
                "description": "Pizza",
                "price": "899.00",
                "is_available": True,
                "is_active": True,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertIn(
            "name",
            response.data,
        )

    def test_menu_item_rejects_negative_price(self):
        category = self.create_category()

        response = self.client.post(
            self.item_url,
            {
                "category": category.id,
                "name": "Chicken Tikka Pizza",
                "description": "Pizza",
                "price": "-100.00",
                "is_available": True,
                "is_active": True,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertIn(
            "price",
            response.data,
        )

    def test_menu_item_accepts_zero_price(self):
        category = self.create_category()

        response = self.client.post(
            self.item_url,
            {
                "category": category.id,
                "name": "Free Item",
                "description": "Free item",
                "price": "0.00",
                "is_available": True,
                "is_active": True,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        self.assertEqual(
            Decimal(str(response.data["price"])),
            Decimal("0.00"),
        )

    # ---------------------------------------------------------
    # MENU ITEM DETAIL
    # ---------------------------------------------------------

    def test_admin_can_retrieve_menu_item(self):
        category = self.create_category()

        item = self.create_menu_item(
            category=category
        )

        response = self.client.get(
            f"{self.item_url}{item.id}/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["id"],
            item.id,
        )

        self.assertEqual(
            response.data["name"],
            item.name,
        )

    def test_menu_item_detail_returns_404_for_missing_item(self):
        response = self.client.get(
            f"{self.item_url}99999/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

    # ---------------------------------------------------------
    # MENU ITEM UPDATE
    # ---------------------------------------------------------

    def test_admin_can_update_menu_item(self):
        category = self.create_category()

        item = self.create_menu_item(
            category=category,
            name="Old Pizza",
            price=Decimal("800.00"),
        )

        response = self.client.patch(
            f"{self.item_url}{item.id}/",
            {
                "name": "Updated Pizza",
                "price": "950.00",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        item.refresh_from_db()

        self.assertEqual(
            item.name,
            "Updated Pizza",
        )

        self.assertEqual(
            item.price,
            Decimal("950.00"),
        )

    def test_admin_can_change_menu_item_category(self):
        old_category = self.create_category(
            name="Pizza"
        )

        new_category = self.create_category(
            name="Burgers"
        )

        item = self.create_menu_item(
            category=old_category
        )

        response = self.client.patch(
            f"{self.item_url}{item.id}/",
            {
                "category": new_category.id,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        item.refresh_from_db()

        self.assertEqual(
            item.category_id,
            new_category.id,
        )

        self.assertEqual(
            response.data["category_name"],
            "Burgers",
        )

    def test_admin_can_toggle_menu_item_availability(self):
        category = self.create_category()

        item = self.create_menu_item(
            category=category,
            is_available=True,
        )

        response = self.client.patch(
            f"{self.item_url}{item.id}/",
            {
                "is_available": False,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        item.refresh_from_db()

        self.assertFalse(
            item.is_available
        )

    def test_admin_can_toggle_menu_item_active_status(self):
        category = self.create_category()

        item = self.create_menu_item(
            category=category,
            is_active=True,
        )

        response = self.client.patch(
            f"{self.item_url}{item.id}/",
            {
                "is_active": False,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        item.refresh_from_db()

        self.assertFalse(
            item.is_active
        )

    # ---------------------------------------------------------
    # MENU ITEM DELETE
    # ---------------------------------------------------------

    def test_admin_can_delete_menu_item(self):
        category = self.create_category()

        item = self.create_menu_item(
            category=category
        )

        response = self.client.delete(
            f"{self.item_url}{item.id}/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_204_NO_CONTENT,
        )

        self.assertFalse(
            MenuItem.objects.filter(
                id=item.id
            ).exists()
        )

    # ---------------------------------------------------------
    # CATEGORY ITEM COUNT AFTER CHANGES
    # ---------------------------------------------------------

    def test_category_item_count_updates_after_item_creation(self):
        category = self.create_category()

        response = self.client.get(
            f"{self.category_url}{category.id}/"
        )

        self.assertEqual(
            response.data["item_count"],
            0,
        )

        self.create_menu_item(
            category=category
        )

        response = self.client.get(
            f"{self.category_url}{category.id}/"
        )

        self.assertEqual(
            response.data["item_count"],
            1,
        )

    def test_category_item_count_updates_after_item_deletion(self):
        category = self.create_category()

        item = self.create_menu_item(
            category=category
        )

        response = self.client.get(
            f"{self.category_url}{category.id}/"
        )

        self.assertEqual(
            response.data["item_count"],
            1,
        )

        self.client.delete(
            f"{self.item_url}{item.id}/"
        )

        response = self.client.get(
            f"{self.category_url}{category.id}/"
        )

        self.assertEqual(
            response.data["item_count"],
            0,
        )