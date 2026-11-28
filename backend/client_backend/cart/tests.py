from decimal import Decimal

from rest_framework import status
from rest_framework.test import APITestCase

from client_backend.authentication.models import Customer
from client_backend.menu.models import Category, MenuItem

from .models import Cart, CartItem


class CartTests(APITestCase):
    cart_url = "/api/client/cart/"
    cart_items_url = "/api/client/cart/items/"

    def setUp(self):
        self.customer = Customer.objects.create_user(
            email="customer@test.com",
            password="TestPassword123!",
            first_name="Muhammad",
            last_name="Huzaifa",
            phone="03001234567",
        )

        self.other_customer = Customer.objects.create_user(
            email="other@test.com",
            password="TestPassword123!",
            first_name="Other",
            last_name="Customer",
            phone="03111234567",
        )

        self.category = Category.objects.create(
            name="Pizza",
            description="Pizza category",
            is_active=True,
        )

        self.pizza = MenuItem.objects.create(
            category=self.category,
            name="Chicken Tikka Pizza",
            description="Chicken tikka pizza",
            price=Decimal("899.00"),
            is_available=True,
            is_active=True,
        )

        self.fajita = MenuItem.objects.create(
            category=self.category,
            name="Fajita Pizza",
            description="Fajita pizza",
            price=Decimal("999.00"),
            is_available=True,
            is_active=True,
        )

        self.inactive_item = MenuItem.objects.create(
            category=self.category,
            name="Inactive Pizza",
            description="Inactive pizza",
            price=Decimal("700.00"),
            is_available=True,
            is_active=False,
        )

        self.unavailable_item = MenuItem.objects.create(
            category=self.category,
            name="Unavailable Pizza",
            description="Unavailable pizza",
            price=Decimal("750.00"),
            is_available=False,
            is_active=True,
        )

    def authenticate_customer(self):
        response = self.client.post(
            "/api/client/auth/login/",
            {
                "email": "customer@test.com",
                "password": "TestPassword123!",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {response.data['access']}"
        )

    def test_cart_requires_authentication(self):
        response = self.client.get(self.cart_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_add_cart_item_requires_authentication(self):
        response = self.client.post(
            self.cart_items_url,
            {
                "menu_item": self.pizza.id,
                "quantity": 1,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_authenticated_customer_can_get_empty_cart(self):
        self.authenticate_customer()

        response = self.client.get(self.cart_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["items"],
            [],
        )

        self.assertEqual(
            response.data["item_count"],
            0,
        )

        self.assertEqual(
            Decimal(str(response.data["total_amount"])),
            Decimal("0.00"),
        )

    def test_add_cart_item(self):
        self.authenticate_customer()

        response = self.client.post(
            self.cart_items_url,
            {
                "menu_item": self.pizza.id,
                "quantity": 2,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        self.assertEqual(
            response.data["menu_item"],
            self.pizza.id,
        )

        self.assertEqual(
            response.data["quantity"],
            2,
        )

        self.assertEqual(
            Decimal(str(response.data["subtotal"])),
            Decimal("1798.00"),
        )

        self.assertTrue(
            CartItem.objects.filter(
                cart__customer=self.customer,
                menu_item=self.pizza,
                quantity=2,
            ).exists()
        )

    def test_adding_same_item_increases_quantity(self):
        self.authenticate_customer()

        first_response = self.client.post(
            self.cart_items_url,
            {
                "menu_item": self.pizza.id,
                "quantity": 2,
            },
            format="json",
        )

        self.assertEqual(
            first_response.status_code,
            status.HTTP_201_CREATED,
        )

        second_response = self.client.post(
            self.cart_items_url,
            {
                "menu_item": self.pizza.id,
                "quantity": 3,
            },
            format="json",
        )

        self.assertEqual(
            second_response.status_code,
            status.HTTP_201_CREATED,
        )

        self.assertEqual(
            second_response.data["quantity"],
            5,
        )

        self.assertEqual(
            Decimal(str(second_response.data["subtotal"])),
            Decimal("4495.00"),
        )

        self.assertEqual(
            CartItem.objects.filter(
                cart__customer=self.customer,
                menu_item=self.pizza,
            ).count(),
            1,
        )

    def test_add_multiple_menu_items(self):
        self.authenticate_customer()

        pizza_response = self.client.post(
            self.cart_items_url,
            {
                "menu_item": self.pizza.id,
                "quantity": 2,
            },
            format="json",
        )

        fajita_response = self.client.post(
            self.cart_items_url,
            {
                "menu_item": self.fajita.id,
                "quantity": 1,
            },
            format="json",
        )

        self.assertEqual(
            pizza_response.status_code,
            status.HTTP_201_CREATED,
        )

        self.assertEqual(
            fajita_response.status_code,
            status.HTTP_201_CREATED,
        )

        cart_response = self.client.get(
            self.cart_url
        )

        self.assertEqual(
            cart_response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            len(cart_response.data["items"]),
            2,
        )

        self.assertEqual(
            cart_response.data["item_count"],
            3,
        )

        self.assertEqual(
            Decimal(str(cart_response.data["total_amount"])),
            Decimal("2797.00"),
        )

    def test_cart_item_update_quantity(self):
        self.authenticate_customer()

        create_response = self.client.post(
            self.cart_items_url,
            {
                "menu_item": self.pizza.id,
                "quantity": 2,
            },
            format="json",
        )

        cart_item_id = create_response.data["id"]

        response = self.client.patch(
            f"{self.cart_items_url}{cart_item_id}/",
            {
                "quantity": 5,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["quantity"],
            5,
        )

        self.assertEqual(
            Decimal(str(response.data["subtotal"])),
            Decimal("4495.00"),
        )

    def test_cart_item_quantity_cannot_be_less_than_one(self):
        self.authenticate_customer()

        create_response = self.client.post(
            self.cart_items_url,
            {
                "menu_item": self.pizza.id,
                "quantity": 2,
            },
            format="json",
        )

        cart_item_id = create_response.data["id"]

        response = self.client.patch(
            f"{self.cart_items_url}{cart_item_id}/",
            {
                "quantity": 0,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertIn(
            "quantity",
            response.data,
        )

    def test_add_cart_item_requires_menu_item(self):
        self.authenticate_customer()

        response = self.client.post(
            self.cart_items_url,
            {
                "quantity": 1,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertEqual(
            response.data["detail"],
            "menu_item is required.",
        )

    def test_add_cart_item_rejects_invalid_quantity(self):
        self.authenticate_customer()

        response = self.client.post(
            self.cart_items_url,
            {
                "menu_item": self.pizza.id,
                "quantity": "invalid",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertEqual(
            response.data["detail"],
            "quantity must be a valid integer.",
        )

    def test_add_cart_item_rejects_zero_quantity(self):
        self.authenticate_customer()

        response = self.client.post(
            self.cart_items_url,
            {
                "menu_item": self.pizza.id,
                "quantity": 0,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertEqual(
            response.data["detail"],
            "quantity must be at least 1.",
        )

    def test_add_cart_item_rejects_negative_quantity(self):
        self.authenticate_customer()

        response = self.client.post(
            self.cart_items_url,
            {
                "menu_item": self.pizza.id,
                "quantity": -1,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertEqual(
            response.data["detail"],
            "quantity must be at least 1.",
        )

    def test_add_inactive_menu_item_returns_not_found(self):
        self.authenticate_customer()

        response = self.client.post(
            self.cart_items_url,
            {
                "menu_item": self.inactive_item.id,
                "quantity": 1,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

    def test_add_unavailable_menu_item_returns_not_found(self):
        self.authenticate_customer()

        response = self.client.post(
            self.cart_items_url,
            {
                "menu_item": self.unavailable_item.id,
                "quantity": 1,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

    def test_add_nonexistent_menu_item_returns_not_found(self):
        self.authenticate_customer()

        response = self.client.post(
            self.cart_items_url,
            {
                "menu_item": 999999,
                "quantity": 1,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

    def test_cart_item_delete(self):
        self.authenticate_customer()

        create_response = self.client.post(
            self.cart_items_url,
            {
                "menu_item": self.pizza.id,
                "quantity": 2,
            },
            format="json",
        )

        cart_item_id = create_response.data["id"]

        response = self.client.delete(
            f"{self.cart_items_url}{cart_item_id}/delete/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_204_NO_CONTENT,
        )

        self.assertFalse(
            CartItem.objects.filter(
                id=cart_item_id
            ).exists()
        )

    def test_customer_cannot_update_other_customer_cart_item(self):
        other_cart = Cart.objects.create(
            customer=self.other_customer
        )

        other_cart_item = CartItem.objects.create(
            cart=other_cart,
            menu_item=self.pizza,
            quantity=2,
        )

        self.authenticate_customer()

        response = self.client.patch(
            f"{self.cart_items_url}{other_cart_item.id}/",
            {
                "quantity": 5,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

        other_cart_item.refresh_from_db()

        self.assertEqual(
            other_cart_item.quantity,
            2,
        )

    def test_customer_cannot_delete_other_customer_cart_item(self):
        other_cart = Cart.objects.create(
            customer=self.other_customer
        )

        other_cart_item = CartItem.objects.create(
            cart=other_cart,
            menu_item=self.pizza,
            quantity=2,
        )

        self.authenticate_customer()

        response = self.client.delete(
            f"{self.cart_items_url}{other_cart_item.id}/delete/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

        self.assertTrue(
            CartItem.objects.filter(
                id=other_cart_item.id
            ).exists()
        )

    def test_cart_isolated_between_customers(self):
        other_cart = Cart.objects.create(
            customer=self.other_customer
        )

        CartItem.objects.create(
            cart=other_cart,
            menu_item=self.pizza,
            quantity=4,
        )

        self.authenticate_customer()

        response = self.client.get(
            self.cart_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["items"],
            [],
        )

        self.assertEqual(
            response.data["item_count"],
            0,
        )