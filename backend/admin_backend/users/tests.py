from decimal import Decimal

from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from admin_backend.authentication.models import AdminUser
from client_backend.authentication.models import Customer
from client_backend.addresses.models import Address
from client_backend.menu.models import Category, MenuItem
from client_backend.orders.models import Order, OrderItem


class AdminCustomerAPITestCase(APITestCase):

    @classmethod
    def setUpTestData(cls):
        cls.admin = AdminUser(
            email="admin@test.com",
            name="Test Admin",
            role=AdminUser.ROLE_ADMIN,
            is_active=True,
        )
        cls.admin.set_password("AdminPass123!")
        cls.admin.save()

        cls.customer = Customer.objects.create_user(
            email="customer@test.com",
            password="CustomerPass123!",
            first_name="Muhammad",
            last_name="Huzaifa",
            phone="03001234567",
        )

        cls.customer_two = Customer.objects.create_user(
            email="second@test.com",
            password="CustomerPass123!",
            first_name="Second",
            last_name="Customer",
            phone="03009876543",
        )

        cls.inactive_customer = Customer.objects.create_user(
            email="inactive@test.com",
            password="CustomerPass123!",
            first_name="Inactive",
            last_name="Customer",
            phone="03001112222",
        )
        cls.inactive_customer.is_active = False
        cls.inactive_customer.save()

        cls.category = Category.objects.create(
            name="Pizza",
            description="Pizza category",
            is_active=True,
        )

        cls.menu_item = MenuItem.objects.create(
            category=cls.category,
            name="Chicken Tikka Pizza",
            description="Test pizza",
            price=Decimal("899.00"),
            is_available=True,
            is_active=True,
        )

    def setUp(self):
        self.client.force_authenticate(user=None)

        login_url = reverse("admin-login")

        response = self.client.post(
            login_url,
            {
                "email": "admin@test.com",
                "password": "AdminPass123!",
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

    def list_url(self):
        return reverse("admin-customer-list")

    def detail_url(self, customer_id):
        return reverse(
            "admin-customer-detail",
            kwargs={"pk": customer_id},
        )

    def create_address(
        self,
        customer=None,
        label="Home",
        is_default=True,
    ):
        customer = customer or self.customer

        return Address.objects.create(
            customer=customer,
            label=label,
            full_name=customer.full_name,
            phone=customer.phone,
            address_line="123 Test Street",
            area="Test Area",
            city="Peshawar",
            postal_code="25000",
            delivery_instructions="Test instructions",
            is_default=is_default,
        )

    def create_order(
        self,
        customer=None,
        payment_status=Order.PAYMENT_PAID,
        total=Decimal("999.00"),
    ):
        customer = customer or self.customer

        return Order.objects.create(
            customer=customer,
            order_number=(
                f"PP-USER-"
                f"{Order.objects.count() + 1:06d}"
            ),
            status=Order.STATUS_DELIVERED,
            payment_status=payment_status,
            payment_method="cash_on_delivery",
            delivery_full_name=customer.full_name,
            delivery_phone=customer.phone,
            delivery_address="123 Test Street",
            delivery_area="Test Area",
            delivery_city="Peshawar",
            delivery_postal_code="25000",
            delivery_instructions="Test delivery",
            subtotal=total - Decimal("100.00"),
            delivery_fee=Decimal("100.00"),
            discount=Decimal("0.00"),
            total_amount=total,
            notes="Test order",
        )

    def create_order_item(
        self,
        order,
        quantity=1,
        price=Decimal("899.00"),
    ):
        return OrderItem.objects.create(
            order=order,
            menu_item=self.menu_item,
            item_name=self.menu_item.name,
            item_price=price,
            quantity=quantity,
            subtotal=price * quantity,
        )

    # ============================================================
    # AUTHENTICATION
    # ============================================================

    def test_customer_list_requires_admin_authentication(self):
        self.client.credentials()

        response = self.client.get(
            self.list_url()
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_customer_detail_requires_admin_authentication(self):
        self.client.credentials()

        response = self.client.get(
            self.detail_url(self.customer.id)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    # ============================================================
    # LIST
    # ============================================================

    def test_admin_can_list_customers(self):
        response = self.client.get(
            self.list_url()
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            len(response.data),
            3,
        )

    def test_customer_list_contains_expected_fields(self):
        response = self.client.get(
            self.list_url()
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        data = next(
            item
            for item in response.data
            if item["id"] == self.customer.id
        )

        expected_fields = {
            "id",
            "email",
            "full_name",
            "phone",
            "is_active",
            "date_joined",
            "updated_at",
            "order_count",
            "total_spent",
        }

        self.assertEqual(
            set(data.keys()),
            expected_fields,
        )

    def test_customer_full_name_is_returned(self):
        response = self.client.get(
            self.list_url()
        )

        customer_data = next(
            item
            for item in response.data
            if item["id"] == self.customer.id
        )

        self.assertEqual(
            customer_data["full_name"],
            "Muhammad Huzaifa",
        )

    def test_customer_email_is_returned(self):
        response = self.client.get(
            self.list_url()
        )

        customer_data = next(
            item
            for item in response.data
            if item["id"] == self.customer.id
        )

        self.assertEqual(
            customer_data["email"],
            "customer@test.com",
        )

    def test_customer_phone_is_returned(self):
        response = self.client.get(
            self.list_url()
        )

        customer_data = next(
            item
            for item in response.data
            if item["id"] == self.customer.id
        )

        self.assertEqual(
            customer_data["phone"],
            "03001234567",
        )

    # ============================================================
    # ACTIVE FILTER
    # ============================================================

    def test_filter_active_customers(self):
        response = self.client.get(
            self.list_url(),
            {"is_active": "true"},
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            len(response.data),
            2,
        )

        self.assertTrue(
            all(
                item["is_active"]
                for item in response.data
            )
        )

    def test_filter_inactive_customers(self):
        response = self.client.get(
            self.list_url(),
            {"is_active": "false"},
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            len(response.data),
            1,
        )

        self.assertFalse(
            response.data[0]["is_active"]
        )

        self.assertEqual(
            response.data[0]["email"],
            "inactive@test.com",
        )

    def test_active_filter_is_case_insensitive(self):
        response = self.client.get(
            self.list_url(),
            {"is_active": "TRUE"},
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            len(response.data),
            2,
        )

    # ============================================================
    # SEARCH
    # ============================================================

    def test_search_customers_by_email(self):
        response = self.client.get(
            self.list_url(),
            {"search": "customer@test.com"},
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
            response.data[0]["email"],
            "customer@test.com",
        )

    def test_search_customers_by_first_name(self):
        response = self.client.get(
            self.list_url(),
            {"search": "Muhammad"},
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
            response.data[0]["full_name"],
            "Muhammad Huzaifa",
        )

    def test_search_customers_by_last_name(self):
        response = self.client.get(
            self.list_url(),
            {"search": "Huzaifa"},
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            len(response.data),
            1,
        )

    def test_search_customers_by_phone(self):
        response = self.client.get(
            self.list_url(),
            {"search": "03001234567"},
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
            response.data[0]["phone"],
            "03001234567",
        )

    def test_customer_search_is_case_insensitive(self):
        response = self.client.get(
            self.list_url(),
            {"search": "CUSTOMER@TEST.COM"},
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            len(response.data),
            1,
        )

    def test_unknown_customer_search_returns_empty(self):
        response = self.client.get(
            self.list_url(),
            {"search": "does-not-exist"},
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            len(response.data),
            0,
        )

    # ============================================================
    # CUSTOMER DETAIL
    # ============================================================

    def test_admin_can_retrieve_customer_detail(self):
        response = self.client.get(
            self.detail_url(self.customer.id)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["id"],
            self.customer.id,
        )

    def test_customer_detail_contains_addresses(self):
        self.create_address()

        response = self.client.get(
            self.detail_url(self.customer.id)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertIn(
            "addresses",
            response.data,
        )

        self.assertEqual(
            len(response.data["addresses"]),
            1,
        )

        address = response.data["addresses"][0]

        self.assertEqual(
            address["city"],
            "Peshawar",
        )

        self.assertEqual(
            address["area"],
            "Test Area",
        )

    def test_customer_detail_contains_orders(self):
        order = self.create_order()

        response = self.client.get(
            self.detail_url(self.customer.id)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertIn(
            "orders",
            response.data,
        )

        self.assertEqual(
            len(response.data["orders"]),
            1,
        )

        self.assertEqual(
            response.data["orders"][0]["id"],
            order.id,
        )

    # ============================================================
    # ORDER STATISTICS
    # ============================================================

    def test_order_count_is_zero_for_customer_without_orders(self):
        response = self.client.get(
            self.detail_url(self.customer.id)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["order_count"],
            0,
        )

    def test_order_count_counts_all_orders(self):
        self.create_order(
            payment_status=Order.PAYMENT_PAID,
            total=Decimal("999.00"),
        )

        self.create_order(
            customer=self.customer,
            payment_status=Order.PAYMENT_PENDING,
            total=Decimal("599.00"),
        )

        response = self.client.get(
            self.detail_url(self.customer.id)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["order_count"],
            2,
        )

    def test_total_spent_counts_only_paid_orders(self):
        self.create_order(
            payment_status=Order.PAYMENT_PAID,
            total=Decimal("999.00"),
        )

        self.create_order(
            payment_status=Order.PAYMENT_PAID,
            total=Decimal("599.00"),
        )

        self.create_order(
            payment_status=Order.PAYMENT_PENDING,
            total=Decimal("1200.00"),
        )

        response = self.client.get(
            self.detail_url(self.customer.id)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            Decimal(
                str(response.data["total_spent"])
            ),
            Decimal("1598.00"),
        )

    def test_total_spent_is_zero_without_paid_orders(self):
        self.create_order(
            payment_status=Order.PAYMENT_PENDING,
            total=Decimal("999.00"),
        )

        response = self.client.get(
            self.detail_url(self.customer.id)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            Decimal(
                str(response.data["total_spent"])
            ),
            Decimal("0"),
        )

    # ============================================================
    # ORDER DETAIL
    # ============================================================

    def test_customer_order_contains_expected_fields(self):
        order = self.create_order()

        response = self.client.get(
            self.detail_url(self.customer.id)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        order_data = response.data["orders"][0]

        expected_fields = {
            "id",
            "order_number",
            "status",
            "payment_status",
            "payment_method",
            "delivery_full_name",
            "delivery_phone",
            "delivery_address",
            "delivery_area",
            "delivery_city",
            "delivery_postal_code",
            "delivery_instructions",
            "subtotal",
            "delivery_fee",
            "discount",
            "total_amount",
            "notes",
            "items",
            "created_at",
            "updated_at",
        }

        self.assertEqual(
            set(order_data.keys()),
            expected_fields,
        )

        self.assertEqual(
            order_data["order_number"],
            order.order_number,
        )

    def test_customer_order_contains_nested_items(self):
        order = self.create_order()

        order_item = self.create_order_item(
            order=order,
            quantity=2,
        )

        response = self.client.get(
            self.detail_url(self.customer.id)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        items = response.data["orders"][0]["items"]

        self.assertEqual(
            len(items),
            1,
        )

        self.assertEqual(
            items[0]["id"],
            order_item.id,
        )

        self.assertEqual(
            items[0]["item_name"],
            "Chicken Tikka Pizza",
        )

        self.assertEqual(
            items[0]["quantity"],
            2,
        )

    # ============================================================
    # CUSTOMER UPDATE
    # ============================================================

    def test_admin_can_deactivate_customer(self):
        response = self.client.patch(
            self.detail_url(self.customer.id),
            {
                "is_active": False,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.customer.refresh_from_db()

        self.assertFalse(
            self.customer.is_active
        )

    def test_admin_can_reactivate_customer(self):
        self.customer.is_active = False
        self.customer.save()

        response = self.client.patch(
            self.detail_url(self.customer.id),
            {
                "is_active": True,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.customer.refresh_from_db()

        self.assertTrue(
            self.customer.is_active
        )

    def test_customer_email_cannot_be_changed(self):
        original_email = self.customer.email

        response = self.client.patch(
            self.detail_url(self.customer.id),
            {
                "email": "changed@test.com",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.customer.refresh_from_db()

        self.assertEqual(
            self.customer.email,
            original_email,
        )

    def test_customer_full_name_cannot_be_changed(self):
        response = self.client.patch(
            self.detail_url(self.customer.id),
            {
                "full_name": "Changed Name",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.customer.refresh_from_db()

        self.assertEqual(
            self.customer.full_name,
            "Muhammad Huzaifa",
        )

    def test_customer_date_joined_cannot_be_changed(self):
        original_date_joined = (
            self.customer.date_joined
        )

        response = self.client.patch(
            self.detail_url(self.customer.id),
            {
                "date_joined": "2020-01-01T00:00:00Z",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.customer.refresh_from_db()

        self.assertEqual(
            self.customer.date_joined,
            original_date_joined,
        )

    # ============================================================
    # NONEXISTENT CUSTOMER
    # ============================================================

    def test_nonexistent_customer_returns_404(self):
        response = self.client.get(
            self.detail_url(999999)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

    def test_nonexistent_customer_update_returns_404(self):
        response = self.client.patch(
            self.detail_url(999999),
            {
                "is_active": False,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

    # ============================================================
    # CUSTOMER DATA ISOLATION
    # ============================================================

    def test_customer_detail_only_returns_that_customers_addresses(self):
        self.create_address(
            customer=self.customer,
            label="Home",
        )

        self.create_address(
            customer=self.customer_two,
            label="Other Customer Address",
        )

        response = self.client.get(
            self.detail_url(self.customer.id)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        addresses = response.data["addresses"]

        self.assertEqual(
            len(addresses),
            1,
        )

        self.assertEqual(
            addresses[0]["label"],
            "Home",
        )

    def test_customer_detail_only_returns_that_customers_orders(self):
        customer_order = self.create_order(
            customer=self.customer,
        )

        self.create_order(
            customer=self.customer_two,
        )

        response = self.client.get(
            self.detail_url(self.customer.id)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        orders = response.data["orders"]

        self.assertEqual(
            len(orders),
            1,
        )

        self.assertEqual(
            orders[0]["id"],
            customer_order.id,
        )

    # ============================================================
    # ORDER READ-ONLY BEHAVIOR
    # ============================================================

    def test_nested_order_fields_are_read_only(self):
        order = self.create_order()

        self.create_order_item(
            order=order,
        )

        response = self.client.patch(
            self.detail_url(self.customer.id),
            {
                "orders": [],
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        order.refresh_from_db()

        self.assertEqual(
            order.status,
            Order.STATUS_DELIVERED,
        )

    # ============================================================
    # ADDRESS READ-ONLY BEHAVIOR
    # ============================================================

    def test_nested_addresses_are_read_only(self):
        address = self.create_address()

        response = self.client.patch(
            self.detail_url(self.customer.id),
            {
                "addresses": [],
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        address.refresh_from_db()

        self.assertEqual(
            address.customer_id,
            self.customer.id,
        )