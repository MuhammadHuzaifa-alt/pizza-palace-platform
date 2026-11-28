from decimal import Decimal

from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from admin_backend.authentication.models import AdminUser
from client_backend.authentication.models import Customer
from client_backend.menu.models import Category, MenuItem
from client_backend.orders.models import Order, OrderItem


class AdminOrderTests(APITestCase):
    def setUp(self):
        self.admin = AdminUser.objects.create(
            email="admin@pizzapalace.pk",
            name="Pizza Palace Admin",
            role=AdminUser.ROLE_ADMIN,
            is_active=True,
        )
        self.admin.set_password("AdminPassword123!")
        self.admin.save()

        login_response = self.client.post(
            "/api/admin/auth/login/",
            {
                "email": "admin@pizzapalace.pk",
                "password": "AdminPassword123!",
            },
            format="json",
        )

        self.assertEqual(login_response.status_code, status.HTTP_200_OK)

        access_token = login_response.data["access"]

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {access_token}"
        )

        self.customer = Customer.objects.create_user(
            email="customer@example.com",
            password="CustomerPassword123!",
            first_name="Muhammad",
            last_name="Huzaifa",
            phone="03001234567",
        )

        self.customer_two = Customer.objects.create_user(
            email="customer2@example.com",
            password="CustomerPassword123!",
            first_name="Ali",
            last_name="Khan",
            phone="03111234567",
        )

        self.category = Category.objects.create(
            name="Pizza",
            description="Pizza items",
            is_active=True,
        )

        self.menu_item = MenuItem.objects.create(
            category=self.category,
            name="Chicken Tikka Pizza",
            description="Chicken tikka pizza",
            price=Decimal("899.00"),
            is_available=True,
            is_active=True,
        )

        self.menu_item_two = MenuItem.objects.create(
            category=self.category,
            name="Fajita Pizza",
            description="Fajita pizza",
            price=Decimal("999.00"),
            is_available=True,
            is_active=True,
        )

        self.order = self.create_order(
            customer=self.customer,
            order_number="PP-ORDER-001",
        )

        self.order_two = self.create_order(
            customer=self.customer_two,
            order_number="PP-ORDER-002",
            status=Order.STATUS_CONFIRMED,
        )

    def create_order(
        self,
        customer,
        order_number,
        status=Order.STATUS_PENDING,
        payment_status=Order.PAYMENT_PENDING,
        payment_method="cash_on_delivery",
        notes="Test order",
    ):
        order = Order.objects.create(
            customer=customer,
            order_number=order_number,
            status=status,
            payment_status=payment_status,
            payment_method=payment_method,
            delivery_full_name="Muhammad Huzaifa",
            delivery_phone="03001234567",
            delivery_address="Warsak Road",
            delivery_area="Warsak",
            delivery_city="Peshawar",
            delivery_postal_code="25000",
            delivery_instructions="Call before delivery",
            subtotal=Decimal("899.00"),
            delivery_fee=Decimal("100.00"),
            discount=Decimal("0.00"),
            total_amount=Decimal("999.00"),
            notes=notes,
        )

        OrderItem.objects.create(
            order=order,
            menu_item=self.menu_item,
            item_name=self.menu_item.name,
            item_price=self.menu_item.price,
            quantity=1,
            subtotal=Decimal("899.00"),
        )

        return order

    def order_list_url(self):
        return reverse("admin-order-list")

    def order_detail_url(self, order_id):
        return reverse(
            "admin-order-detail",
            kwargs={"pk": order_id},
        )

    # ---------------------------------------------------------
    # AUTHENTICATION
    # ---------------------------------------------------------

    def test_order_list_requires_admin_authentication(self):
        self.client.credentials()

        response = self.client.get(self.order_list_url())

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_order_detail_requires_admin_authentication(self):
        self.client.credentials()

        response = self.client.get(
            self.order_detail_url(self.order.id)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    # ---------------------------------------------------------
    # ORDER LIST
    # ---------------------------------------------------------

    def test_admin_can_list_orders(self):
        response = self.client.get(self.order_list_url())

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(len(response.data), 2)

    def test_order_list_returns_expected_order_numbers(self):
        response = self.client.get(self.order_list_url())

        order_numbers = {
            item["order_number"]
            for item in response.data
        }

        self.assertIn("PP-ORDER-001", order_numbers)
        self.assertIn("PP-ORDER-002", order_numbers)

    def test_order_list_is_newest_first(self):
        older_order = self.create_order(
            customer=self.customer,
            order_number="PP-ORDER-003",
        )

        response = self.client.get(self.order_list_url())

        self.assertEqual(
            response.data[0]["order_number"],
            older_order.order_number,
        )

    def test_order_list_includes_orders_from_all_customers(self):
        response = self.client.get(self.order_list_url())

        customer_ids = {
            item["customer_database_id"]
            for item in response.data
        }

        self.assertIn(self.customer.id, customer_ids)
        self.assertIn(self.customer_two.id, customer_ids)

    # ---------------------------------------------------------
    # STATUS FILTERING
    # ---------------------------------------------------------

    def test_order_list_can_filter_by_status(self):
        response = self.client.get(
            self.order_list_url(),
            {"status": Order.STATUS_CONFIRMED},
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(len(response.data), 1)
        self.assertEqual(
            response.data[0]["order_number"],
            "PP-ORDER-002",
        )

    def test_order_status_filter_returns_empty_for_no_match(self):
        response = self.client.get(
            self.order_list_url(),
            {"status": Order.STATUS_DELIVERED},
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(len(response.data), 0)

    def test_order_status_filter_supports_preparing(self):
        self.order.status = Order.STATUS_PREPARING
        self.order.save()

        response = self.client.get(
            self.order_list_url(),
            {"status": Order.STATUS_PREPARING},
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(len(response.data), 1)
        self.assertEqual(
            response.data[0]["status"],
            Order.STATUS_PREPARING,
        )

    # ---------------------------------------------------------
    # ORDER DETAIL
    # ---------------------------------------------------------

    def test_admin_can_retrieve_order(self):
        response = self.client.get(
            self.order_detail_url(self.order.id)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["order_number"],
            "PP-ORDER-001",
        )

    def test_order_detail_returns_404_for_missing_order(self):
        response = self.client.get(
            self.order_detail_url(999999)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

    # ---------------------------------------------------------
    # CUSTOMER DATA
    # ---------------------------------------------------------

    def test_order_contains_customer_database_id(self):
        response = self.client.get(
            self.order_detail_url(self.order.id)
        )

        self.assertEqual(
            response.data["customer_database_id"],
            self.customer.id,
        )

    def test_order_contains_customer_name(self):
        response = self.client.get(
            self.order_detail_url(self.order.id)
        )

        self.assertEqual(
            response.data["customer_name"],
            "Muhammad Huzaifa",
        )

    def test_order_contains_customer_email(self):
        response = self.client.get(
            self.order_detail_url(self.order.id)
        )

        self.assertEqual(
            response.data["customer_email"],
            "customer@example.com",
        )

    def test_order_contains_customer_phone(self):
        response = self.client.get(
            self.order_detail_url(self.order.id)
        )

        self.assertEqual(
            response.data["customer_phone"],
            "03001234567",
        )

    # ---------------------------------------------------------
    # ORDER ITEM DATA
    # ---------------------------------------------------------

    def test_order_contains_items(self):
        response = self.client.get(
            self.order_detail_url(self.order.id)
        )

        self.assertEqual(
            len(response.data["items"]),
            1,
        )

    def test_order_item_contains_expected_fields(self):
        response = self.client.get(
            self.order_detail_url(self.order.id)
        )

        item = response.data["items"][0]

        expected_fields = {
            "id",
            "menu_item",
            "item_name",
            "item_price",
            "quantity",
            "subtotal",
            "created_at",
        }

        self.assertEqual(
            set(item.keys()),
            expected_fields,
        )

    def test_order_item_contains_correct_snapshot_values(self):
        response = self.client.get(
            self.order_detail_url(self.order.id)
        )

        item = response.data["items"][0]

        self.assertEqual(
            item["item_name"],
            "Chicken Tikka Pizza",
        )

        self.assertEqual(
            Decimal(str(item["item_price"])),
            Decimal("899.00"),
        )

        self.assertEqual(
            item["quantity"],
            1,
        )

        self.assertEqual(
            Decimal(str(item["subtotal"])),
            Decimal("899.00"),
        )

    # ---------------------------------------------------------
    # ORDER STATUS / PAYMENT DATA
    # ---------------------------------------------------------

    def test_order_contains_status(self):
        response = self.client.get(
            self.order_detail_url(self.order.id)
        )

        self.assertEqual(
            response.data["status"],
            Order.STATUS_PENDING,
        )

    def test_order_contains_payment_status(self):
        response = self.client.get(
            self.order_detail_url(self.order.id)
        )

        self.assertEqual(
            response.data["payment_status"],
            Order.PAYMENT_PENDING,
        )

    def test_order_contains_payment_method(self):
        response = self.client.get(
            self.order_detail_url(self.order.id)
        )

        self.assertEqual(
            response.data["payment_method"],
            "cash_on_delivery",
        )

    # ---------------------------------------------------------
    # DELIVERY INFORMATION
    # ---------------------------------------------------------

    def test_order_contains_delivery_information(self):
        response = self.client.get(
            self.order_detail_url(self.order.id)
        )

        self.assertEqual(
            response.data["delivery_full_name"],
            "Muhammad Huzaifa",
        )

        self.assertEqual(
            response.data["delivery_phone"],
            "03001234567",
        )

        self.assertEqual(
            response.data["delivery_address"],
            "Warsak Road",
        )

        self.assertEqual(
            response.data["delivery_area"],
            "Warsak",
        )

        self.assertEqual(
            response.data["delivery_city"],
            "Peshawar",
        )

        self.assertEqual(
            response.data["delivery_postal_code"],
            "25000",
        )

        self.assertEqual(
            response.data["delivery_instructions"],
            "Call before delivery",
        )

    # ---------------------------------------------------------
    # AMOUNTS
    # ---------------------------------------------------------

    def test_order_contains_correct_amounts(self):
        response = self.client.get(
            self.order_detail_url(self.order.id)
        )

        self.assertEqual(
            Decimal(str(response.data["subtotal"])),
            Decimal("899.00"),
        )

        self.assertEqual(
            Decimal(str(response.data["delivery_fee"])),
            Decimal("100.00"),
        )

        self.assertEqual(
            Decimal(str(response.data["discount"])),
            Decimal("0.00"),
        )

        self.assertEqual(
            Decimal(str(response.data["total_amount"])),
            Decimal("999.00"),
        )

    # ---------------------------------------------------------
    # NOTES
    # ---------------------------------------------------------

    def test_order_contains_notes(self):
        response = self.client.get(
            self.order_detail_url(self.order.id)
        )

        self.assertEqual(
            response.data["notes"],
            "Test order",
        )

    # ---------------------------------------------------------
    # UPDATE ORDER STATUS
    # ---------------------------------------------------------

    def test_admin_can_update_order_status(self):
        response = self.client.patch(
            self.order_detail_url(self.order.id),
            {
                "status": Order.STATUS_CONFIRMED,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.order.refresh_from_db()

        self.assertEqual(
            self.order.status,
            Order.STATUS_CONFIRMED,
        )

        self.assertEqual(
            response.data["status"],
            Order.STATUS_CONFIRMED,
        )

    def test_admin_can_update_order_to_preparing(self):
        response = self.client.patch(
            self.order_detail_url(self.order.id),
            {
                "status": Order.STATUS_PREPARING,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.order.refresh_from_db()

        self.assertEqual(
            self.order.status,
            Order.STATUS_PREPARING,
        )

    def test_admin_can_update_order_to_ready(self):
        response = self.client.patch(
            self.order_detail_url(self.order.id),
            {
                "status": Order.STATUS_READY,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.order.refresh_from_db()

        self.assertEqual(
            self.order.status,
            Order.STATUS_READY,
        )

    def test_admin_can_update_order_to_out_for_delivery(self):
        response = self.client.patch(
            self.order_detail_url(self.order.id),
            {
                "status": Order.STATUS_OUT_FOR_DELIVERY,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.order.refresh_from_db()

        self.assertEqual(
            self.order.status,
            Order.STATUS_OUT_FOR_DELIVERY,
        )

    def test_admin_can_update_order_to_delivered(self):
        response = self.client.patch(
            self.order_detail_url(self.order.id),
            {
                "status": Order.STATUS_DELIVERED,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.order.refresh_from_db()

        self.assertEqual(
            self.order.status,
            Order.STATUS_DELIVERED,
        )

    def test_admin_can_cancel_order(self):
        response = self.client.patch(
            self.order_detail_url(self.order.id),
            {
                "status": Order.STATUS_CANCELLED,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.order.refresh_from_db()

        self.assertEqual(
            self.order.status,
            Order.STATUS_CANCELLED,
        )

    # ---------------------------------------------------------
    # UPDATE DELIVERY / NOTES
    # ---------------------------------------------------------

    def test_admin_can_update_delivery_information(self):
        response = self.client.patch(
            self.order_detail_url(self.order.id),
            {
                "delivery_full_name": "Ali Khan",
                "delivery_phone": "03111234567",
                "delivery_address": "University Road",
                "delivery_area": "University Town",
                "delivery_city": "Peshawar",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.order.refresh_from_db()

        self.assertEqual(
            self.order.delivery_full_name,
            "Ali Khan",
        )

        self.assertEqual(
            self.order.delivery_phone,
            "03111234567",
        )

        self.assertEqual(
            self.order.delivery_address,
            "University Road",
        )

        self.assertEqual(
            self.order.delivery_area,
            "University Town",
        )

        self.assertEqual(
            self.order.delivery_city,
            "Peshawar",
        )

    def test_admin_can_update_order_notes(self):
        response = self.client.patch(
            self.order_detail_url(self.order.id),
            {
                "notes": "Customer requested extra sauce.",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.order.refresh_from_db()

        self.assertEqual(
            self.order.notes,
            "Customer requested extra sauce.",
        )

    def test_admin_can_update_payment_method(self):
        response = self.client.patch(
            self.order_detail_url(self.order.id),
            {
                "payment_method": "card",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.order.refresh_from_db()

        self.assertEqual(
            self.order.payment_method,
            "card",
        )

    # ---------------------------------------------------------
    # READ-ONLY FIELD PROTECTION
    # ---------------------------------------------------------

    def test_payment_status_is_read_only(self):
        original_status = self.order.payment_status

        response = self.client.patch(
            self.order_detail_url(self.order.id),
            {
                "payment_status": Order.PAYMENT_PAID,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.order.refresh_from_db()

        self.assertEqual(
            self.order.payment_status,
            original_status,
        )

    def test_total_amount_is_read_only(self):
        original_total = self.order.total_amount

        response = self.client.patch(
            self.order_detail_url(self.order.id),
            {
                "total_amount": "5000.00",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.order.refresh_from_db()

        self.assertEqual(
            self.order.total_amount,
            original_total,
        )

    def test_subtotal_is_read_only(self):
        original_subtotal = self.order.subtotal

        response = self.client.patch(
            self.order_detail_url(self.order.id),
            {
                "subtotal": "5000.00",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.order.refresh_from_db()

        self.assertEqual(
            self.order.subtotal,
            original_subtotal,
        )

    def test_order_number_is_read_only(self):
        original_order_number = self.order.order_number

        response = self.client.patch(
            self.order_detail_url(self.order.id),
            {
                "order_number": "PP-HACKED-999",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.order.refresh_from_db()

        self.assertEqual(
            self.order.order_number,
            original_order_number,
        )

    def test_customer_is_read_only(self):
        original_customer = self.order.customer_id

        response = self.client.patch(
            self.order_detail_url(self.order.id),
            {
                "customer_database_id": self.customer_two.id,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.order.refresh_from_db()

        self.assertEqual(
            self.order.customer_id,
            original_customer,
        )

    # ---------------------------------------------------------
    # ITEM DATA IS READ-ONLY
    # ---------------------------------------------------------

    def test_order_items_are_read_only(self):
        original_quantity = self.order.items.first().quantity

        response = self.client.patch(
            self.order_detail_url(self.order.id),
            {
                "items": [],
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            self.order.items.count(),
            1,
        )

        self.assertEqual(
            self.order.items.first().quantity,
            original_quantity,
        )