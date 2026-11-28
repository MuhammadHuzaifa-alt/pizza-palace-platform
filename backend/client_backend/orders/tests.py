from decimal import Decimal

from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from client_backend.addresses.models import Address
from client_backend.authentication.models import Customer
from client_backend.cart.models import Cart, CartItem
from client_backend.menu.models import Category, MenuItem

from .models import Order, OrderItem


class OrderTestBase(APITestCase):
    def setUp(self):
        self.customer = Customer.objects.create_user(
            email="customer@example.com",
            password="StrongPass123!",
            first_name="Muhammad",
            last_name="Huzaifa",
            phone="03001234567",
        )

        self.other_customer = Customer.objects.create_user(
            email="other@example.com",
            password="StrongPass123!",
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

        self.pizza_two = MenuItem.objects.create(
            category=self.category,
            name="Fajita Pizza",
            description="Fajita pizza",
            price=Decimal("999.00"),
            is_available=True,
            is_active=True,
        )

        self.address = Address.objects.create(
            customer=self.customer,
            label="Home",
            full_name="Muhammad Huzaifa",
            phone="03001234567",
            address_line="Main Street",
            area="Warsak Road",
            city="Peshawar",
            postal_code="25000",
            delivery_instructions="Call before delivery",
            is_default=True,
        )

        self.other_address = Address.objects.create(
            customer=self.other_customer,
            label="Home",
            full_name="Other Customer",
            phone="03111234567",
            address_line="Other Street",
            area="Hayatabad",
            city="Peshawar",
            postal_code="25000",
            delivery_instructions="",
            is_default=True,
        )

        self.cart = Cart.objects.create(
            customer=self.customer,
        )

        self.cart_item = CartItem.objects.create(
            cart=self.cart,
            menu_item=self.pizza,
            quantity=2,
        )

    def authenticate(self):
        self.client.force_authenticate(user=self.customer)

    def create_order(self):
        self.authenticate()

        response = self.client.post(
            reverse("checkout"),
            {
                "address_id": self.address.id,
                "payment_method": "cash_on_delivery",
                "notes": "Please call before delivery.",
            },
            format="json",
        )

        return response


class CheckoutTests(OrderTestBase):
    def test_checkout_requires_authentication(self):
        response = self.client.post(
            reverse("checkout"),
            {
                "address_id": self.address.id,
                "payment_method": "cash_on_delivery",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_checkout_requires_address_id(self):
        self.authenticate()

        response = self.client.post(
            reverse("checkout"),
            {
                "payment_method": "cash_on_delivery",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertEqual(
            response.data["detail"],
            "address_id is required.",
        )

    def test_checkout_rejects_other_customer_address(self):
        self.authenticate()

        response = self.client.post(
            reverse("checkout"),
            {
                "address_id": self.other_address.id,
                "payment_method": "cash_on_delivery",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

    def test_checkout_rejects_empty_cart(self):
        self.authenticate()

        self.cart.items.all().delete()

        response = self.client.post(
            reverse("checkout"),
            {
                "address_id": self.address.id,
                "payment_method": "cash_on_delivery",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertEqual(
            response.data["detail"],
            "Your cart is empty.",
        )

    def test_checkout_creates_order(self):
        response = self.create_order()

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        self.assertEqual(
            Order.objects.count(),
            1,
        )

        order = Order.objects.get()

        self.assertEqual(
            order.customer,
            self.customer,
        )

        self.assertTrue(
            order.order_number.startswith("PP-"),
        )

    def test_checkout_creates_order_items(self):
        response = self.create_order()

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        order = Order.objects.get()

        self.assertEqual(
            order.items.count(),
            1,
        )

        item = order.items.first()

        self.assertEqual(
            item.menu_item,
            self.pizza,
        )

        self.assertEqual(
            item.item_name,
            "Chicken Tikka Pizza",
        )

        self.assertEqual(
            item.item_price,
            Decimal("899.00"),
        )

        self.assertEqual(
            item.quantity,
            2,
        )

        self.assertEqual(
            item.subtotal,
            Decimal("1798.00"),
        )

    def test_checkout_calculates_subtotal(self):
        response = self.create_order()

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        order = Order.objects.get()

        self.assertEqual(
            order.subtotal,
            Decimal("1798.00"),
        )

    def test_checkout_adds_delivery_fee(self):
        response = self.create_order()

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        order = Order.objects.get()

        self.assertEqual(
            order.delivery_fee,
            Decimal("100.00"),
        )

    def test_checkout_calculates_total(self):
        response = self.create_order()

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        order = Order.objects.get()

        self.assertEqual(
            order.total_amount,
            Decimal("1898.00"),
        )

    def test_checkout_discount_is_zero(self):
        response = self.create_order()

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        order = Order.objects.get()

        self.assertEqual(
            order.discount,
            Decimal("0.00"),
        )

    def test_checkout_copies_address_snapshot(self):
        response = self.create_order()

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        order = Order.objects.get()

        self.assertEqual(
            order.delivery_full_name,
            self.address.full_name,
        )

        self.assertEqual(
            order.delivery_phone,
            self.address.phone,
        )

        self.assertEqual(
            order.delivery_address,
            self.address.address_line,
        )

        self.assertEqual(
            order.delivery_area,
            self.address.area,
        )

        self.assertEqual(
            order.delivery_city,
            self.address.city,
        )

        self.assertEqual(
            order.delivery_postal_code,
            self.address.postal_code,
        )

        self.assertEqual(
            order.delivery_instructions,
            self.address.delivery_instructions,
        )

    def test_checkout_copies_payment_method(self):
        response = self.create_order()

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        order = Order.objects.get()

        self.assertEqual(
            order.payment_method,
            "cash_on_delivery",
        )

    def test_checkout_copies_notes(self):
        response = self.create_order()

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        order = Order.objects.get()

        self.assertEqual(
            order.notes,
            "Please call before delivery.",
        )

    def test_checkout_clears_cart(self):
        self.assertEqual(
            self.cart.items.count(),
            1,
        )

        response = self.create_order()

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        self.cart.refresh_from_db()

        self.assertEqual(
            self.cart.items.count(),
            0,
        )

    def test_checkout_response_contains_order_data(self):
        response = self.create_order()

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        self.assertIn(
            "id",
            response.data,
        )

        self.assertIn(
            "order_number",
            response.data,
        )

        self.assertIn(
            "customer_email",
            response.data,
        )

        self.assertIn(
            "items",
            response.data,
        )

        self.assertEqual(
            response.data["customer_email"],
            self.customer.email,
        )

    def test_checkout_multiple_cart_items(self):
        CartItem.objects.create(
            cart=self.cart,
            menu_item=self.pizza_two,
            quantity=1,
        )

        response = self.create_order()

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        order = Order.objects.get()

        self.assertEqual(
            order.items.count(),
            2,
        )

        # 899 * 2 + 999
        self.assertEqual(
            order.subtotal,
            Decimal("2797.00"),
        )

        # subtotal + 100 delivery
        self.assertEqual(
            order.total_amount,
            Decimal("2897.00"),
        )


class OrderListTests(OrderTestBase):
    def setUp(self):
        super().setUp()

        self.order = Order.objects.create(
            customer=self.customer,
            order_number="PP-TESTORDER1",
            payment_method="cash_on_delivery",
            delivery_full_name=self.address.full_name,
            delivery_phone=self.address.phone,
            delivery_address=self.address.address_line,
            delivery_area=self.address.area,
            delivery_city=self.address.city,
            delivery_postal_code=self.address.postal_code,
            delivery_instructions=self.address.delivery_instructions,
            subtotal=Decimal("899.00"),
            delivery_fee=Decimal("100.00"),
            discount=Decimal("0.00"),
            total_amount=Decimal("999.00"),
        )

        OrderItem.objects.create(
            order=self.order,
            menu_item=self.pizza,
            item_name=self.pizza.name,
            item_price=self.pizza.price,
            quantity=1,
            subtotal=self.pizza.price,
        )

        self.other_order = Order.objects.create(
            customer=self.other_customer,
            order_number="PP-OTHERORDER",
            payment_method="cash_on_delivery",
            delivery_full_name=self.other_address.full_name,
            delivery_phone=self.other_address.phone,
            delivery_address=self.other_address.address_line,
            delivery_area=self.other_address.area,
            delivery_city=self.other_address.city,
            delivery_postal_code=self.other_address.postal_code,
            delivery_instructions=self.other_address.delivery_instructions,
            subtotal=Decimal("999.00"),
            delivery_fee=Decimal("100.00"),
            discount=Decimal("0.00"),
            total_amount=Decimal("1099.00"),
        )

    def test_order_list_requires_authentication(self):
        response = self.client.get(
            reverse("order-list"),
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_customer_can_list_own_orders(self):
        self.authenticate()

        response = self.client.get(
            reverse("order-list"),
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            len(response.data),
            1,
        )

        self.assertEqual(
            response.data[0]["order_number"],
            "PP-TESTORDER1",
        )

    def test_order_list_does_not_include_other_customers_orders(self):
        self.authenticate()

        response = self.client.get(
            reverse("order-list"),
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        order_numbers = [
            order["order_number"]
            for order in response.data
        ]

        self.assertIn(
            "PP-TESTORDER1",
            order_numbers,
        )

        self.assertNotIn(
            "PP-OTHERORDER",
            order_numbers,
        )

    def test_order_list_contains_items(self):
        self.authenticate()

        response = self.client.get(
            reverse("order-list"),
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            len(response.data[0]["items"]),
            1,
        )

        self.assertEqual(
            response.data[0]["items"][0]["item_name"],
            "Chicken Tikka Pizza",
        )


class OrderDetailTests(OrderTestBase):
    def setUp(self):
        super().setUp()

        self.order = Order.objects.create(
            customer=self.customer,
            order_number="PP-DETAILTEST",
            payment_method="cash_on_delivery",
            delivery_full_name=self.address.full_name,
            delivery_phone=self.address.phone,
            delivery_address=self.address.address_line,
            delivery_area=self.address.area,
            delivery_city=self.address.city,
            delivery_postal_code=self.address.postal_code,
            delivery_instructions=self.address.delivery_instructions,
            subtotal=Decimal("899.00"),
            delivery_fee=Decimal("100.00"),
            discount=Decimal("0.00"),
            total_amount=Decimal("999.00"),
        )

    def test_order_detail_requires_authentication(self):
        response = self.client.get(
            reverse(
                "order-detail",
                kwargs={"pk": self.order.id},
            ),
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_customer_can_view_own_order(self):
        self.authenticate()

        response = self.client.get(
            reverse(
                "order-detail",
                kwargs={"pk": self.order.id},
            ),
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["order_number"],
            "PP-DETAILTEST",
        )

    def test_customer_cannot_view_other_customer_order(self):
        other_order = Order.objects.create(
            customer=self.other_customer,
            order_number="PP-HIDDENORDER",
            payment_method="cash_on_delivery",
            delivery_full_name=self.other_address.full_name,
            delivery_phone=self.other_address.phone,
            delivery_address=self.other_address.address_line,
            delivery_area=self.other_address.area,
            delivery_city=self.other_address.city,
            delivery_postal_code=self.other_address.postal_code,
            delivery_instructions=self.other_address.delivery_instructions,
            subtotal=Decimal("999.00"),
            delivery_fee=Decimal("100.00"),
            discount=Decimal("0.00"),
            total_amount=Decimal("1099.00"),
        )

        self.authenticate()

        response = self.client.get(
            reverse(
                "order-detail",
                kwargs={"pk": other_order.id},
            ),
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )


class OrderTrackingTests(OrderTestBase):
    def setUp(self):
        super().setUp()

        self.order = Order.objects.create(
            customer=self.customer,
            order_number="PP-TRACKTEST",
            payment_method="cash_on_delivery",
            delivery_full_name=self.address.full_name,
            delivery_phone=self.address.phone,
            delivery_address=self.address.address_line,
            delivery_area=self.address.area,
            delivery_city=self.address.city,
            delivery_postal_code=self.address.postal_code,
            delivery_instructions=self.address.delivery_instructions,
            subtotal=Decimal("899.00"),
            delivery_fee=Decimal("100.00"),
            discount=Decimal("0.00"),
            total_amount=Decimal("999.00"),
        )

    def test_tracking_requires_authentication(self):
        response = self.client.get(
            reverse(
                "order-tracking",
                kwargs={"pk": self.order.id},
            ),
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_customer_can_track_own_order(self):
        self.authenticate()

        response = self.client.get(
            reverse(
                "order-tracking",
                kwargs={"pk": self.order.id},
            ),
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["order_number"],
            "PP-TRACKTEST",
        )

        self.assertIn(
            "timeline",
            response.data,
        )

    def test_tracking_cannot_access_other_customer_order(self):
        other_order = Order.objects.create(
            customer=self.other_customer,
            order_number="PP-OTHERTRACK",
            payment_method="cash_on_delivery",
            delivery_full_name=self.other_address.full_name,
            delivery_phone=self.other_address.phone,
            delivery_address=self.other_address.address_line,
            delivery_area=self.other_address.area,
            delivery_city=self.other_address.city,
            delivery_postal_code=self.other_address.postal_code,
            delivery_instructions=self.other_address.delivery_instructions,
            subtotal=Decimal("999.00"),
            delivery_fee=Decimal("100.00"),
            discount=Decimal("0.00"),
            total_amount=Decimal("1099.00"),
        )

        self.authenticate()

        response = self.client.get(
            reverse(
                "order-tracking",
                kwargs={"pk": other_order.id},
            ),
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

    def test_tracking_timeline_contains_all_statuses(self):
        self.authenticate()

        response = self.client.get(
            reverse(
                "order-tracking",
                kwargs={"pk": self.order.id},
            ),
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        timeline = response.data["timeline"]

        self.assertEqual(
            len(timeline),
            6,
        )

        statuses = [
            item["status"]
            for item in timeline
        ]

        self.assertEqual(
            statuses,
            [
                Order.STATUS_PENDING,
                Order.STATUS_CONFIRMED,
                Order.STATUS_PREPARING,
                Order.STATUS_READY,
                Order.STATUS_OUT_FOR_DELIVERY,
                Order.STATUS_DELIVERED,
            ],
        )

    def test_tracking_pending_status_marks_first_step_current(self):
        self.authenticate()

        self.order.status = Order.STATUS_PENDING
        self.order.save()

        response = self.client.get(
            reverse(
                "order-tracking",
                kwargs={"pk": self.order.id},
            ),
        )

        timeline = response.data["timeline"]

        self.assertTrue(
            timeline[0]["current"],
        )

        self.assertFalse(
            timeline[0]["completed"],
        )

        for item in timeline[1:]:
            self.assertFalse(
                item["current"],
            )

    def test_tracking_preparing_status_marks_previous_steps_completed(self):
        self.authenticate()

        self.order.status = Order.STATUS_PREPARING
        self.order.save()

        response = self.client.get(
            reverse(
                "order-tracking",
                kwargs={"pk": self.order.id},
            ),
        )

        timeline = response.data["timeline"]

        self.assertTrue(
            timeline[0]["completed"],
        )

        self.assertTrue(
            timeline[1]["completed"],
        )

        self.assertTrue(
            timeline[2]["current"],
        )

        self.assertFalse(
            timeline[2]["completed"],
        )

        self.assertFalse(
            timeline[3]["current"],
        )

    def test_tracking_delivered_status_marks_previous_steps_completed(self):
        self.authenticate()

        self.order.status = Order.STATUS_DELIVERED
        self.order.save()

        response = self.client.get(
            reverse(
                "order-tracking",
                kwargs={"pk": self.order.id},
            ),
        )

        timeline = response.data["timeline"]

        for item in timeline[:-1]:
            self.assertTrue(
                item["completed"],
            )

        self.assertTrue(
            timeline[-1]["current"],
        )

        self.assertFalse(
            timeline[-1]["completed"],
        )