from decimal import Decimal

from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from admin_backend.authentication.models import AdminUser
from client_backend.menu.models import Category, MenuItem

from .models import InventoryItem


class AdminInventoryAPITestCase(APITestCase):
    @classmethod
    def setUpTestData(cls):
        cls.admin = AdminUser.objects.create(
            email="inventory-admin@test.com",
            name="Inventory Admin",
            role=AdminUser.ROLE_ADMIN,
            is_active=True,
        )
        cls.admin.set_password("AdminPass123!")
        cls.admin.save()

        cls.manager = AdminUser.objects.create(
            email="inventory-manager@test.com",
            name="Inventory Manager",
            role=AdminUser.ROLE_MANAGER,
            is_active=True,
        )
        cls.manager.set_password("ManagerPass123!")
        cls.manager.save()

        cls.category = Category.objects.create(
            name="Pizza",
            description="Pizza items",
            is_active=True,
        )

        cls.second_category = Category.objects.create(
            name="Drinks",
            description="Drinks",
            is_active=True,
        )

        cls.menu_item = MenuItem.objects.create(
            category=cls.category,
            name="Chicken Tikka Pizza",
            description="Chicken tikka pizza",
            price=Decimal("899.00"),
            is_available=True,
            is_active=True,
        )

        cls.second_menu_item = MenuItem.objects.create(
            category=cls.category,
            name="Fajita Pizza",
            description="Chicken fajita pizza",
            price=Decimal("999.00"),
            is_available=True,
            is_active=True,
        )

        cls.drink_menu_item = MenuItem.objects.create(
            category=cls.second_category,
            name="Pepsi",
            description="Chilled Pepsi",
            price=Decimal("120.00"),
            is_available=True,
            is_active=True,
        )

    def setUp(self):
        self.client.credentials()

    def login(self, email, password):
        url = reverse("admin-login")
        response = self.client.post(
            url,
            {
                "email": email,
                "password": password,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        access_token = response.data["access"]
        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {access_token}"
        )

        return response

    def admin_login(self):
        return self.login(
            "inventory-admin@test.com",
            "AdminPass123!",
        )

    def manager_login(self):
        return self.login(
            "inventory-manager@test.com",
            "ManagerPass123!",
        )

    def list_url(self):
        return reverse(
            "admin-inventory-list-create"
        )

    def detail_url(self, inventory_id):
        return reverse(
            "admin-inventory-detail",
            kwargs={"pk": inventory_id},
        )

    def adjustment_url(self, inventory_id):
        return reverse(
            "admin-inventory-adjust",
            kwargs={"pk": inventory_id},
        )

    def create_inventory(
        self,
        menu_item=None,
        stock_quantity=10,
        low_stock_threshold=5,
        is_active=True,
    ):
        return InventoryItem.objects.create(
            menu_item=menu_item or self.menu_item,
            stock_quantity=stock_quantity,
            low_stock_threshold=low_stock_threshold,
            is_active=is_active,
        )

    # =========================================================
    # AUTHENTICATION
    # =========================================================

    def test_inventory_list_requires_admin_authentication(self):
        response = self.client.get(
            self.list_url()
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_inventory_detail_requires_admin_authentication(self):
        inventory = self.create_inventory()

        response = self.client.get(
            self.detail_url(inventory.id)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_inventory_adjustment_requires_admin_authentication(self):
        inventory = self.create_inventory()

        response = self.client.post(
            self.adjustment_url(inventory.id),
            {"quantity": 5},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_authenticated_admin_can_access_inventory(self):
        self.admin_login()

        response = self.client.get(
            self.list_url()
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

    def test_authenticated_manager_can_access_inventory(self):
        self.manager_login()

        response = self.client.get(
            self.list_url()
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

    # =========================================================
    # LIST
    # =========================================================

    def test_inventory_list_returns_inventory_records(self):
        self.create_inventory(
            stock_quantity=10,
            low_stock_threshold=5,
        )
        self.create_inventory(
            menu_item=self.second_menu_item,
            stock_quantity=3,
            low_stock_threshold=5,
        )

        self.admin_login()

        response = self.client.get(
            self.list_url()
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            len(response.data),
            2,
        )

    def test_inventory_list_returns_expected_fields(self):
        inventory = self.create_inventory(
            stock_quantity=10,
            low_stock_threshold=5,
        )

        self.admin_login()

        response = self.client.get(
            self.list_url()
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        item = next(
            item
            for item in response.data
            if item["id"] == inventory.id
        )

        expected_fields = {
            "id",
            "menu_item",
            "menu_item_name",
            "category_name",
            "menu_item_price",
            "stock_quantity",
            "low_stock_threshold",
            "is_low_stock",
            "is_active",
            "created_at",
            "updated_at",
        }

        self.assertEqual(
            set(item.keys()),
            expected_fields,
        )

    def test_inventory_list_includes_menu_item_name(self):
        self.create_inventory()

        self.admin_login()

        response = self.client.get(
            self.list_url()
        )

        item = response.data[0]

        self.assertEqual(
            item["menu_item_name"],
            "Chicken Tikka Pizza",
        )

    def test_inventory_list_includes_category_name(self):
        self.create_inventory()

        self.admin_login()

        response = self.client.get(
            self.list_url()
        )

        item = response.data[0]

        self.assertEqual(
            item["category_name"],
            "Pizza",
        )

    def test_inventory_list_includes_menu_item_price(self):
        self.create_inventory()

        self.admin_login()

        response = self.client.get(
            self.list_url()
        )

        item = response.data[0]

        self.assertEqual(
            Decimal(str(item["menu_item_price"])),
            Decimal("899.00"),
        )

    # =========================================================
    # CREATE
    # =========================================================

    def test_admin_can_create_inventory_record(self):
        self.admin_login()

        response = self.client.post(
            self.list_url(),
            {
                "menu_item": self.second_menu_item.id,
                "stock_quantity": 20,
                "low_stock_threshold": 7,
                "is_active": True,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        inventory = InventoryItem.objects.get(
            menu_item=self.second_menu_item
        )

        self.assertEqual(
            inventory.stock_quantity,
            20,
        )

        self.assertEqual(
            inventory.low_stock_threshold,
            7,
        )

        self.assertTrue(
            inventory.is_active
        )

    def test_inventory_creation_returns_related_menu_data(self):
        self.admin_login()

        response = self.client.post(
            self.list_url(),
            {
                "menu_item": self.second_menu_item.id,
                "stock_quantity": 20,
                "low_stock_threshold": 7,
                "is_active": True,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        self.assertEqual(
            response.data["menu_item_name"],
            "Fajita Pizza",
        )

        self.assertEqual(
            response.data["category_name"],
            "Pizza",
        )

        self.assertEqual(
            Decimal(
                str(response.data["menu_item_price"])
            ),
            Decimal("999.00"),
        )

    def test_inventory_creation_calculates_low_stock_status(self):
        self.admin_login()

        response = self.client.post(
            self.list_url(),
            {
                "menu_item": self.second_menu_item.id,
                "stock_quantity": 3,
                "low_stock_threshold": 5,
                "is_active": True,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        self.assertTrue(
            response.data["is_low_stock"]
        )

    def test_inventory_creation_allows_zero_stock(self):
        self.admin_login()

        response = self.client.post(
            self.list_url(),
            {
                "menu_item": self.second_menu_item.id,
                "stock_quantity": 0,
                "low_stock_threshold": 5,
                "is_active": True,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        inventory = InventoryItem.objects.get(
            menu_item=self.second_menu_item
        )

        self.assertEqual(
            inventory.stock_quantity,
            0,
        )

    def test_inventory_creation_rejects_duplicate_menu_item(self):
        self.create_inventory(
            menu_item=self.menu_item
        )

        self.admin_login()

        response = self.client.post(
            self.list_url(),
            {
                "menu_item": self.menu_item.id,
                "stock_quantity": 20,
                "low_stock_threshold": 5,
                "is_active": True,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertIn(
            "menu_item",
            response.data,
        )

    # =========================================================
    # DETAIL
    # =========================================================

    def test_admin_can_retrieve_inventory_detail(self):
        inventory = self.create_inventory(
            stock_quantity=15,
            low_stock_threshold=5,
        )

        self.admin_login()

        response = self.client.get(
            self.detail_url(inventory.id)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["id"],
            inventory.id,
        )

        self.assertEqual(
            response.data["stock_quantity"],
            15,
        )

    def test_inventory_detail_returns_404_for_missing_inventory(self):
        self.admin_login()

        response = self.client.get(
            self.detail_url(999999)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

    # =========================================================
    # UPDATE
    # =========================================================

    def test_admin_can_update_stock_quantity(self):
        inventory = self.create_inventory(
            stock_quantity=10,
        )

        self.admin_login()

        response = self.client.patch(
            self.detail_url(inventory.id),
            {
                "stock_quantity": 25,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        inventory.refresh_from_db()

        self.assertEqual(
            inventory.stock_quantity,
            25,
        )

    def test_admin_can_update_low_stock_threshold(self):
        inventory = self.create_inventory(
            stock_quantity=10,
            low_stock_threshold=5,
        )

        self.admin_login()

        response = self.client.patch(
            self.detail_url(inventory.id),
            {
                "low_stock_threshold": 12,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        inventory.refresh_from_db()

        self.assertEqual(
            inventory.low_stock_threshold,
            12,
        )

        self.assertTrue(
            inventory.is_low_stock
        )

    def test_admin_can_update_inventory_active_status(self):
        inventory = self.create_inventory(
            is_active=True,
        )

        self.admin_login()

        response = self.client.patch(
            self.detail_url(inventory.id),
            {
                "is_active": False,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        inventory.refresh_from_db()

        self.assertFalse(
            inventory.is_active
        )

    def test_admin_can_update_inventory_menu_item(self):
        inventory = self.create_inventory(
            menu_item=self.menu_item
        )

        self.admin_login()

        response = self.client.patch(
            self.detail_url(inventory.id),
            {
                "menu_item": self.second_menu_item.id,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        inventory.refresh_from_db()

        self.assertEqual(
            inventory.menu_item_id,
            self.second_menu_item.id,
        )

    def test_inventory_update_rejects_duplicate_menu_item(self):
        inventory_one = self.create_inventory(
            menu_item=self.menu_item
        )

        self.create_inventory(
            menu_item=self.second_menu_item
        )

        self.admin_login()

        response = self.client.patch(
            self.detail_url(inventory_one.id),
            {
                "menu_item": self.second_menu_item.id,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        inventory_one.refresh_from_db()

        self.assertEqual(
            inventory_one.menu_item_id,
            self.menu_item.id,
        )

    def test_inventory_update_does_not_change_read_only_menu_name(
        self,
    ):
        inventory = self.create_inventory()

        self.admin_login()

        response = self.client.patch(
            self.detail_url(inventory.id),
            {
                "menu_item_name": "Changed Name",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        inventory.refresh_from_db()

        self.assertEqual(
            inventory.menu_item.name,
            "Chicken Tikka Pizza",
        )

    # =========================================================
    # DELETE
    # =========================================================

    def test_admin_can_delete_inventory(self):
        inventory = self.create_inventory()

        inventory_id = inventory.id

        self.admin_login()

        response = self.client.delete(
            self.detail_url(inventory_id)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_204_NO_CONTENT,
        )

        self.assertFalse(
            InventoryItem.objects.filter(
                pk=inventory_id
            ).exists()
        )

    # =========================================================
    # LOW STOCK PROPERTY
    # =========================================================

    def test_is_low_stock_is_true_when_stock_equals_threshold(
        self,
    ):
        inventory = self.create_inventory(
            stock_quantity=5,
            low_stock_threshold=5,
        )

        self.assertTrue(
            inventory.is_low_stock
        )

    def test_is_low_stock_is_true_when_stock_is_below_threshold(
        self,
    ):
        inventory = self.create_inventory(
            stock_quantity=3,
            low_stock_threshold=5,
        )

        self.assertTrue(
            inventory.is_low_stock
        )

    def test_is_low_stock_is_false_when_stock_is_above_threshold(
        self,
    ):
        inventory = self.create_inventory(
            stock_quantity=10,
            low_stock_threshold=5,
        )

        self.assertFalse(
            inventory.is_low_stock
        )

    # =========================================================
    # LOW STOCK FILTER
    # =========================================================

    def test_low_stock_filter_returns_only_low_stock_items(self):
        low_stock_item = self.create_inventory(
            menu_item=self.menu_item,
            stock_quantity=3,
            low_stock_threshold=5,
        )

        normal_stock_item = self.create_inventory(
            menu_item=self.second_menu_item,
            stock_quantity=20,
            low_stock_threshold=5,
        )

        self.admin_login()

        response = self.client.get(
            self.list_url(),
            {
                "low_stock": "true",
            },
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
            low_stock_item.id,
            returned_ids,
        )

        self.assertNotIn(
            normal_stock_item.id,
            returned_ids,
        )

    def test_low_stock_filter_is_case_insensitive(self):
        inventory = self.create_inventory(
            stock_quantity=2,
            low_stock_threshold=5,
        )

        self.admin_login()

        response = self.client.get(
            self.list_url(),
            {
                "low_stock": "TRUE",
            },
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
            inventory.id,
            returned_ids,
        )

    # =========================================================
    # ACTIVE FILTER
    # =========================================================

    def test_is_active_true_filter(self):
        active_inventory = self.create_inventory(
            menu_item=self.menu_item,
            is_active=True,
        )

        inactive_inventory = self.create_inventory(
            menu_item=self.second_menu_item,
            is_active=False,
        )

        self.admin_login()

        response = self.client.get(
            self.list_url(),
            {
                "is_active": "true",
            },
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
            active_inventory.id,
            returned_ids,
        )

        self.assertNotIn(
            inactive_inventory.id,
            returned_ids,
        )

    def test_is_active_false_filter(self):
        active_inventory = self.create_inventory(
            menu_item=self.menu_item,
            is_active=True,
        )

        inactive_inventory = self.create_inventory(
            menu_item=self.second_menu_item,
            is_active=False,
        )

        self.admin_login()

        response = self.client.get(
            self.list_url(),
            {
                "is_active": "false",
            },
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
            inactive_inventory.id,
            returned_ids,
        )

        self.assertNotIn(
            active_inventory.id,
            returned_ids,
        )

    # =========================================================
    # SEARCH
    # =========================================================

    def test_inventory_search_by_menu_item_name(self):
        chicken_inventory = self.create_inventory(
            menu_item=self.menu_item,
        )

        self.create_inventory(
            menu_item=self.second_menu_item,
        )

        self.admin_login()

        response = self.client.get(
            self.list_url(),
            {
                "search": "Chicken",
            },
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
            chicken_inventory.id,
            returned_ids,
        )

        self.assertEqual(
            len(returned_ids),
            1,
        )

    def test_inventory_search_by_category_name(self):
        pizza_inventory = self.create_inventory(
            menu_item=self.menu_item,
        )

        self.create_inventory(
            menu_item=self.drink_menu_item,
        )

        self.admin_login()

        response = self.client.get(
            self.list_url(),
            {
                "search": "Pizza",
            },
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
            pizza_inventory.id,
            returned_ids,
        )

        self.assertEqual(
            len(returned_ids),
            1,
        )

    def test_inventory_search_is_case_insensitive(self):
        inventory = self.create_inventory(
            menu_item=self.menu_item,
        )

        self.admin_login()

        response = self.client.get(
            self.list_url(),
            {
                "search": "chIcKeN",
            },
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
            inventory.id,
            returned_ids,
        )

    # =========================================================
    # STOCK ADJUSTMENT
    # =========================================================

    def test_stock_adjustment_increases_stock(self):
        inventory = self.create_inventory(
            stock_quantity=10,
        )

        self.admin_login()

        response = self.client.post(
            self.adjustment_url(inventory.id),
            {
                "quantity": 5,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        inventory.refresh_from_db()

        self.assertEqual(
            inventory.stock_quantity,
            15,
        )

        self.assertEqual(
            response.data["message"],
            "Inventory stock updated successfully.",
        )

        self.assertEqual(
            response.data["inventory"]["stock_quantity"],
            15,
        )

    def test_stock_adjustment_decreases_stock(self):
        inventory = self.create_inventory(
            stock_quantity=10,
        )

        self.admin_login()

        response = self.client.post(
            self.adjustment_url(inventory.id),
            {
                "quantity": -4,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        inventory.refresh_from_db()

        self.assertEqual(
            inventory.stock_quantity,
            6,
        )

    def test_stock_adjustment_allows_stock_to_reach_zero(self):
        inventory = self.create_inventory(
            stock_quantity=10,
        )

        self.admin_login()

        response = self.client.post(
            self.adjustment_url(inventory.id),
            {
                "quantity": -10,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        inventory.refresh_from_db()

        self.assertEqual(
            inventory.stock_quantity,
            0,
        )

    def test_stock_adjustment_rejects_negative_result(self):
        inventory = self.create_inventory(
            stock_quantity=5,
        )

        self.admin_login()

        response = self.client.post(
            self.adjustment_url(inventory.id),
            {
                "quantity": -6,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertEqual(
            response.data["detail"],
            "Stock quantity cannot be negative.",
        )

        inventory.refresh_from_db()

        self.assertEqual(
            inventory.stock_quantity,
            5,
        )

    def test_stock_adjustment_requires_quantity(self):
        inventory = self.create_inventory(
            stock_quantity=10,
        )

        self.admin_login()

        response = self.client.post(
            self.adjustment_url(inventory.id),
            {},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertEqual(
            response.data["detail"],
            "quantity is required.",
        )

    def test_stock_adjustment_rejects_non_integer_quantity(
        self,
    ):
        inventory = self.create_inventory(
            stock_quantity=10,
        )

        self.admin_login()

        response = self.client.post(
            self.adjustment_url(inventory.id),
            {
                "quantity": "abc",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertEqual(
            response.data["detail"],
            "quantity must be an integer.",
        )

    def test_stock_adjustment_accepts_integer_string(self):
        inventory = self.create_inventory(
            stock_quantity=10,
        )

        self.admin_login()

        response = self.client.post(
            self.adjustment_url(inventory.id),
            {
                "quantity": "5",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        inventory.refresh_from_db()

        self.assertEqual(
            inventory.stock_quantity,
            15,
        )

    def test_stock_adjustment_missing_inventory_returns_404(
        self,
    ):
        self.admin_login()

        response = self.client.post(
            self.adjustment_url(999999),
            {
                "quantity": 5,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

        self.assertEqual(
            response.data["detail"],
            "Inventory item not found.",
        )

    def test_stock_adjustment_updates_low_stock_state(self):
        inventory = self.create_inventory(
            stock_quantity=3,
            low_stock_threshold=5,
        )

        self.assertTrue(
            inventory.is_low_stock
        )

        self.admin_login()

        response = self.client.post(
            self.adjustment_url(inventory.id),
            {
                "quantity": 5,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        inventory.refresh_from_db()

        self.assertEqual(
            inventory.stock_quantity,
            8,
        )

        self.assertFalse(
            inventory.is_low_stock
        )

    def test_stock_adjustment_can_make_item_low_stock(self):
        inventory = self.create_inventory(
            stock_quantity=10,
            low_stock_threshold=5,
        )

        self.assertFalse(
            inventory.is_low_stock
        )

        self.admin_login()

        response = self.client.post(
            self.adjustment_url(inventory.id),
            {
                "quantity": -5,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        inventory.refresh_from_db()

        self.assertEqual(
            inventory.stock_quantity,
            5,
        )

        self.assertTrue(
            inventory.is_low_stock
        )

    # =========================================================
    # DEFAULT VALUES
    # =========================================================

    def test_inventory_default_stock_quantity_is_zero(self):
        inventory = InventoryItem.objects.create(
            menu_item=self.menu_item,
        )

        self.assertEqual(
            inventory.stock_quantity,
            0,
        )

    def test_inventory_default_low_stock_threshold_is_five(self):
        inventory = InventoryItem.objects.create(
            menu_item=self.menu_item,
        )

        self.assertEqual(
            inventory.low_stock_threshold,
            5,
        )

    def test_inventory_default_is_active_is_true(self):
        inventory = InventoryItem.objects.create(
            menu_item=self.menu_item,
        )

        self.assertTrue(
            inventory.is_active
        )

    # =========================================================
    # MODEL RELATIONSHIP
    # =========================================================

    def test_inventory_has_one_to_one_menu_item_relationship(
        self,
    ):
        inventory = self.create_inventory()

        self.assertEqual(
            inventory.menu_item,
            self.menu_item,
        )

        self.assertEqual(
            self.menu_item.inventory,
            inventory,
        )

    def test_inventory_string_representation(self):
        inventory = self.create_inventory()

        self.assertEqual(
            str(inventory),
            "Chicken Tikka Pizza",
        )