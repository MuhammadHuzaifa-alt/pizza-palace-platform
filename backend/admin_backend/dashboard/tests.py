from decimal import Decimal
from datetime import timedelta

from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from admin_backend.authentication.models import AdminUser

from client_backend.authentication.models import Customer
from client_backend.contact.models import ContactMessage
from client_backend.menu.models import Category, MenuItem
from client_backend.orders.models import Order
from client_backend.payments.models import Payment


class AdminDashboardTests(APITestCase):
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

        self.dashboard_url = "/api/admin/dashboard/"

        self.client.post(
            "/api/admin/auth/login/",
            {
                "email": "admin@test.com",
                "password": self.password,
            },
            format="json",
        )

        login_response = self.client.post(
            "/api/admin/auth/login/",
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
    # AUTHENTICATION
    # ---------------------------------------------------------

    def test_dashboard_requires_admin_authentication(self):
        self.client.credentials()

        response = self.client.get(self.dashboard_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_dashboard_accepts_valid_admin_token(self):
        response = self.client.get(self.dashboard_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

    def test_dashboard_rejects_invalid_admin_token(self):
        self.client.credentials(
            HTTP_AUTHORIZATION="Bearer invalid-token"
        )

        response = self.client.get(self.dashboard_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    # ---------------------------------------------------------
    # EMPTY DASHBOARD
    # ---------------------------------------------------------

    def test_empty_dashboard_returns_zero_counts(self):
        response = self.client.get(self.dashboard_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        summary = response.data["summary"]
        orders = response.data["orders"]
        payments = response.data["payments"]
        menu = response.data["menu"]
        contacts = response.data["contacts"]

        self.assertEqual(summary["total_orders"], 0)
        self.assertEqual(summary["pending_orders"], 0)
        self.assertEqual(summary["today_orders"], 0)
        self.assertEqual(
            Decimal(str(summary["total_revenue"])),
            Decimal("0.00"),
        )
        self.assertEqual(
            Decimal(str(summary["today_revenue"])),
            Decimal("0.00"),
        )

        self.assertEqual(summary["total_customers"], 0)
        self.assertEqual(summary["active_customers"], 0)

        self.assertEqual(summary["total_menu_items"], 0)
        self.assertEqual(summary["active_menu_items"], 0)
        self.assertEqual(summary["available_menu_items"], 0)

        self.assertEqual(summary["unread_contact_messages"], 0)

        self.assertEqual(orders["total"], 0)
        self.assertEqual(orders["pending"], 0)
        self.assertEqual(orders["confirmed"], 0)
        self.assertEqual(orders["preparing"], 0)
        self.assertEqual(orders["ready"], 0)
        self.assertEqual(orders["out_for_delivery"], 0)
        self.assertEqual(orders["delivered"], 0)
        self.assertEqual(orders["cancelled"], 0)
        self.assertEqual(orders["today"], 0)

        self.assertEqual(payments["pending"], 0)
        self.assertEqual(payments["paid"], 0)
        self.assertEqual(payments["failed"], 0)

        self.assertEqual(menu["total"], 0)
        self.assertEqual(menu["active"], 0)
        self.assertEqual(menu["available"], 0)

        self.assertEqual(contacts["total"], 0)
        self.assertEqual(contacts["unread"], 0)

        self.assertEqual(
            response.data["recent_orders"],
            [],
        )

    # ---------------------------------------------------------
    # RESPONSE STRUCTURE
    # ---------------------------------------------------------

    def test_dashboard_contains_expected_top_level_sections(self):
        response = self.client.get(self.dashboard_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertIn("summary", response.data)
        self.assertIn("orders", response.data)
        self.assertIn("payments", response.data)
        self.assertIn("menu", response.data)
        self.assertIn("contacts", response.data)
        self.assertIn("recent_orders", response.data)

    def test_dashboard_summary_contains_expected_fields(self):
        response = self.client.get(self.dashboard_url)

        summary = response.data["summary"]

        expected_fields = [
            "total_orders",
            "pending_orders",
            "today_orders",
            "total_revenue",
            "today_revenue",
            "total_customers",
            "active_customers",
            "total_menu_items",
            "active_menu_items",
            "available_menu_items",
            "unread_contact_messages",
        ]

        for field in expected_fields:
            self.assertIn(field, summary)

    def test_dashboard_orders_contains_expected_fields(self):
        response = self.client.get(self.dashboard_url)

        orders = response.data["orders"]

        expected_fields = [
            "total",
            "pending",
            "confirmed",
            "preparing",
            "ready",
            "out_for_delivery",
            "delivered",
            "cancelled",
            "today",
        ]

        for field in expected_fields:
            self.assertIn(field, orders)

    def test_dashboard_payments_contains_expected_fields(self):
        response = self.client.get(self.dashboard_url)

        payments = response.data["payments"]

        for field in [
            "pending",
            "paid",
            "failed",
        ]:
            self.assertIn(field, payments)

    def test_dashboard_menu_contains_expected_fields(self):
        response = self.client.get(self.dashboard_url)

        menu = response.data["menu"]

        for field in [
            "total",
            "active",
            "available",
        ]:
            self.assertIn(field, menu)

    def test_dashboard_contacts_contains_expected_fields(self):
        response = self.client.get(self.dashboard_url)

        contacts = response.data["contacts"]

        for field in [
            "total",
            "unread",
        ]:
            self.assertIn(field, contacts)

    # ---------------------------------------------------------
    # CUSTOMERS
    # ---------------------------------------------------------

    def test_dashboard_counts_customers(self):
        Customer.objects.create(
            email="customer1@test.com",
            first_name="Muhammad",
            last_name="Customer",
            phone="03001234567",
            is_active=True,
        )

        Customer.objects.create(
            email="customer2@test.com",
            first_name="Inactive",
            last_name="Customer",
            phone="03007654321",
            is_active=False,
        )

        response = self.client.get(self.dashboard_url)

        summary = response.data["summary"]

        self.assertEqual(
            summary["total_customers"],
            2,
        )
        self.assertEqual(
            summary["active_customers"],
            1,
        )

    # ---------------------------------------------------------
    # MENU
    # ---------------------------------------------------------

    def create_category(self, name="Pizza"):
        return Category.objects.create(
            name=name,
            description=f"{name} category",
            is_active=True,
        )

    def create_menu_item(
        self,
        name="Chicken Tikka Pizza",
        price=Decimal("899.00"),
        is_active=True,
        is_available=True,
    ):
        category = self.create_category(
            name=f"Category {name}"
        )

        return MenuItem.objects.create(
            category=category,
            name=name,
            description="Test menu item",
            price=price,
            is_active=is_active,
            is_available=is_available,
        )

    def test_dashboard_counts_menu_items(self):
        self.create_menu_item(
            name="Active Available",
            is_active=True,
            is_available=True,
        )

        self.create_menu_item(
            name="Active Unavailable",
            is_active=True,
            is_available=False,
        )

        self.create_menu_item(
            name="Inactive Available",
            is_active=False,
            is_available=True,
        )

        response = self.client.get(self.dashboard_url)

        summary = response.data["summary"]

        self.assertEqual(
            summary["total_menu_items"],
            3,
        )
        self.assertEqual(
            summary["active_menu_items"],
            2,
        )
        self.assertEqual(
            summary["available_menu_items"],
            1,
        )

    # ---------------------------------------------------------
    # CONTACT MESSAGES
    # ---------------------------------------------------------

    def test_dashboard_counts_contact_messages(self):
        ContactMessage.objects.create(
            name="Customer One",
            email="one@test.com",
            phone="03001234567",
            subject="Question",
            message="First message",
            is_read=False,
        )

        ContactMessage.objects.create(
            name="Customer Two",
            email="two@test.com",
            phone="03007654321",
            subject="Feedback",
            message="Second message",
            is_read=True,
        )

        ContactMessage.objects.create(
            name="Customer Three",
            email="three@test.com",
            message="Third message",
            is_read=False,
        )

        response = self.client.get(self.dashboard_url)

        self.assertEqual(
            response.data["contacts"]["total"],
            3,
        )
        self.assertEqual(
            response.data["contacts"]["unread"],
            2,
        )
        self.assertEqual(
            response.data["summary"]["unread_contact_messages"],
            2,
        )

    # ---------------------------------------------------------
    # ORDERS
    # ---------------------------------------------------------

    def create_customer(self):
        return Customer.objects.create(
            email="ordercustomer@test.com",
            first_name="Order",
            last_name="Customer",
            phone="03001234567",
            is_active=True,
        )

    def create_order(
        self,
        customer,
        status="pending",
        total=Decimal("999.00"),
        payment_status="pending",
        payment_method="cash_on_delivery",
    ):
        return Order.objects.create(
            customer=customer,
            order_number=f"PP-TEST-{Order.objects.count() + 1}",
            status=status,
            payment_status=payment_status,
            payment_method=payment_method,
            delivery_full_name="Order Customer",
            delivery_phone="03001234567",
            delivery_address="Test Address",
            delivery_area="Test Area",
            delivery_city="Peshawar",
            delivery_postal_code="25000",
            delivery_instructions="Test instructions",
            subtotal=total - Decimal("100.00"),
            delivery_fee=Decimal("100.00"),
            discount=Decimal("0.00"),
            total_amount=total,
        )

    def test_dashboard_counts_order_statuses(self):
        customer = self.create_customer()

        self.create_order(
            customer,
            status="pending",
            total=Decimal("900.00"),
        )

        self.create_order(
            customer,
            status="confirmed",
            total=Decimal("1000.00"),
        )

        self.create_order(
            customer,
            status="preparing",
            total=Decimal("1100.00"),
        )

        self.create_order(
            customer,
            status="ready",
            total=Decimal("1200.00"),
        )

        self.create_order(
            customer,
            status="out_for_delivery",
            total=Decimal("1300.00"),
        )

        self.create_order(
            customer,
            status="delivered",
            total=Decimal("1400.00"),
        )

        self.create_order(
            customer,
            status="cancelled",
            total=Decimal("1500.00"),
        )

        response = self.client.get(self.dashboard_url)

        orders = response.data["orders"]

        self.assertEqual(orders["total"], 7)
        self.assertEqual(orders["pending"], 1)
        self.assertEqual(orders["confirmed"], 1)
        self.assertEqual(orders["preparing"], 1)
        self.assertEqual(orders["ready"], 1)
        self.assertEqual(orders["out_for_delivery"], 1)
        self.assertEqual(orders["delivered"], 1)
        self.assertEqual(orders["cancelled"], 1)

    def test_dashboard_total_revenue_excludes_cancelled_orders(self):
        customer = self.create_customer()

        self.create_order(
            customer,
            status="delivered",
            total=Decimal("1000.00"),
        )

        self.create_order(
            customer,
            status="preparing",
            total=Decimal("1500.00"),
        )

        self.create_order(
            customer,
            status="cancelled",
            total=Decimal("5000.00"),
        )

        response = self.client.get(self.dashboard_url)

        self.assertEqual(
            Decimal(str(response.data["summary"]["total_revenue"])),
            Decimal("2500.00"),
        )

    def test_dashboard_today_orders_are_counted(self):
        customer = self.create_customer()

        self.create_order(
            customer,
            status="pending",
            total=Decimal("1000.00"),
        )

        old_order = self.create_order(
            customer,
            status="delivered",
            total=Decimal("2000.00"),
        )

        old_order.created_at = timezone.now() - timedelta(days=2)
        old_order.save(update_fields=["created_at"])

        response = self.client.get(self.dashboard_url)

        self.assertEqual(
            response.data["summary"]["today_orders"],
            1,
        )
        self.assertEqual(
            response.data["orders"]["today"],
            1,
        )

    def test_dashboard_today_revenue_is_calculated(self):
        customer = self.create_customer()

        self.create_order(
            customer,
            status="delivered",
            total=Decimal("1000.00"),
        )

        old_order = self.create_order(
            customer,
            status="delivered",
            total=Decimal("2000.00"),
        )

        old_order.created_at = timezone.now() - timedelta(days=2)
        old_order.save(update_fields=["created_at"])

        response = self.client.get(self.dashboard_url)

        self.assertEqual(
            Decimal(str(response.data["summary"]["today_revenue"])),
            Decimal("1000.00"),
        )

    # ---------------------------------------------------------
    # PAYMENTS
    # ---------------------------------------------------------

    def test_dashboard_counts_payment_statuses(self):
        customer = self.create_customer()

        pending_order = self.create_order(
            customer,
            status="pending",
            total=Decimal("500.00"),
        )

        paid_order = self.create_order(
            customer,
            status="delivered",
            total=Decimal("700.00"),
            payment_status="paid",
        )

        failed_order = self.create_order(
            customer,
            status="cancelled",
            total=Decimal("900.00"),
            payment_status="failed",
        )

        Payment.objects.create(
            order=pending_order,
            payment_method="cash_on_delivery",
            status="pending",
            amount=Decimal("500.00"),
        )

        Payment.objects.create(
            order=paid_order,
            payment_method="cash_on_delivery",
            status="paid",
            amount=Decimal("700.00"),
        )

        Payment.objects.create(
            order=failed_order,
            payment_method="cash_on_delivery",
            status="failed",
            amount=Decimal("900.00"),
        )

        response = self.client.get(self.dashboard_url)

        payments = response.data["payments"]

        self.assertEqual(
            payments["pending"],
            1,
        )
        self.assertEqual(
            payments["paid"],
            1,
        )
        self.assertEqual(
            payments["failed"],
            1,
        )

    # ---------------------------------------------------------
    # RECENT ORDERS
    # ---------------------------------------------------------

    def test_dashboard_returns_recent_orders(self):
        customer = self.create_customer()

        order = self.create_order(
            customer,
            status="preparing",
            total=Decimal("999.00"),
            payment_status="pending",
        )

        response = self.client.get(self.dashboard_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        recent_orders = response.data["recent_orders"]

        self.assertEqual(
            len(recent_orders),
            1,
        )

        recent = recent_orders[0]

        self.assertEqual(
            recent["id"],
            order.id,
        )
        self.assertEqual(
            recent["order_number"],
            order.order_number,
        )
        self.assertEqual(
            recent["customer_email"],
            customer.email,
        )
        self.assertEqual(
            recent["status"],
            "preparing",
        )
        self.assertEqual(
            recent["payment_status"],
            "pending",
        )
        self.assertEqual(
            recent["payment_method"],
            "cash_on_delivery",
        )
        self.assertEqual(
            Decimal(str(recent["total_amount"])),
            Decimal("999.00"),
        )

    def test_dashboard_recent_orders_are_limited_to_ten(self):
        customer = self.create_customer()

        for index in range(12):
            self.create_order(
                customer,
                status="pending",
                total=Decimal("500.00"),
            )

        response = self.client.get(self.dashboard_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            len(response.data["recent_orders"]),
            10,
        )

    def test_dashboard_recent_orders_are_ordered_newest_first(self):
        customer = self.create_customer()

        first_order = self.create_order(
            customer,
            status="pending",
            total=Decimal("500.00"),
        )

        second_order = self.create_order(
            customer,
            status="confirmed",
            total=Decimal("700.00"),
        )

        first_order.created_at = timezone.now() - timedelta(
            hours=2
        )
        second_order.created_at = timezone.now() - timedelta(
            hours=1
        )

        first_order.save(update_fields=["created_at"])
        second_order.save(update_fields=["created_at"])

        response = self.client.get(self.dashboard_url)

        recent_orders = response.data["recent_orders"]

        self.assertEqual(
            recent_orders[0]["id"],
            second_order.id,
        )
        self.assertEqual(
            recent_orders[1]["id"],
            first_order.id,
        )

    # ---------------------------------------------------------
    # DASHBOARD DATA CONSISTENCY
    # ---------------------------------------------------------

    def test_dashboard_summary_order_count_matches_orders_section(self):
        customer = self.create_customer()

        self.create_order(customer, status="pending")
        self.create_order(customer, status="confirmed")
        self.create_order(customer, status="delivered")

        response = self.client.get(self.dashboard_url)

        self.assertEqual(
            response.data["summary"]["total_orders"],
            response.data["orders"]["total"],
        )

    def test_dashboard_summary_menu_count_matches_menu_section(self):
        self.create_menu_item(
            name="Pizza One",
            is_active=True,
            is_available=True,
        )

        self.create_menu_item(
            name="Pizza Two",
            is_active=False,
            is_available=True,
        )

        response = self.client.get(self.dashboard_url)

        self.assertEqual(
            response.data["summary"]["total_menu_items"],
            response.data["menu"]["total"],
        )

        self.assertEqual(
            response.data["summary"]["active_menu_items"],
            response.data["menu"]["active"],
        )

        self.assertEqual(
            response.data["summary"]["available_menu_items"],
            response.data["menu"]["available"],
        )

    def test_dashboard_summary_unread_contacts_matches_contacts_section(self):
        ContactMessage.objects.create(
            name="Unread One",
            email="one@test.com",
            message="Message",
            is_read=False,
        )

        ContactMessage.objects.create(
            name="Read One",
            email="two@test.com",
            message="Message",
            is_read=True,
        )

        response = self.client.get(self.dashboard_url)

        self.assertEqual(
            response.data["summary"]["unread_contact_messages"],
            response.data["contacts"]["unread"],
        )