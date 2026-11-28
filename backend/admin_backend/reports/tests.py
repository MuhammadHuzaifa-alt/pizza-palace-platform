from datetime import timedelta
from decimal import Decimal

from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from admin_backend.authentication.models import AdminUser
from client_backend.authentication.models import Customer
from client_backend.menu.models import Category, MenuItem
from client_backend.orders.models import Order, OrderItem


class AdminReportsAPITestCase(APITestCase):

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

        cls.pizza_category = Category.objects.create(
            name="Pizza",
            description="Pizza category",
            is_active=True,
        )

        cls.burger_category = Category.objects.create(
            name="Burgers",
            description="Burger category",
            is_active=True,
        )

        cls.empty_category = Category.objects.create(
            name="Desserts",
            description="Dessert category",
            is_active=True,
        )

        cls.inactive_category = Category.objects.create(
            name="Inactive Category",
            description="Inactive category",
            is_active=False,
        )

        cls.pizza = MenuItem.objects.create(
            category=cls.pizza_category,
            name="Chicken Tikka Pizza",
            description="Test pizza",
            price=Decimal("899.00"),
            is_available=True,
            is_active=True,
        )

        cls.fajita = MenuItem.objects.create(
            category=cls.pizza_category,
            name="Fajita Pizza",
            description="Test fajita",
            price=Decimal("999.00"),
            is_available=True,
            is_active=True,
        )

        cls.burger = MenuItem.objects.create(
            category=cls.burger_category,
            name="Zinger Burger",
            description="Test burger",
            price=Decimal("599.00"),
            is_available=True,
            is_active=True,
        )

        cls.inactive_menu_item = MenuItem.objects.create(
            category=cls.burger_category,
            name="Inactive Burger",
            description="Inactive item",
            price=Decimal("500.00"),
            is_available=False,
            is_active=False,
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

    def reports_url(self):
        return reverse("admin-reports")

    def create_order(
        self,
        customer=None,
        status_value=Order.STATUS_DELIVERED,
        payment_status=Order.PAYMENT_PAID,
        payment_method="cash_on_delivery",
        total=Decimal("999.00"),
    ):
        customer = customer or self.customer

        return Order.objects.create(
            customer=customer,
            order_number=(
                f"PP-REPORT-"
                f"{Order.objects.count() + 1:06d}"
            ),
            status=status_value,
            payment_status=payment_status,
            payment_method=payment_method,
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
        menu_item,
        quantity=1,
        price=None,
    ):
        if price is None:
            price = menu_item.price

        return OrderItem.objects.create(
            order=order,
            menu_item=menu_item,
            item_name=menu_item.name,
            item_price=price,
            quantity=quantity,
            subtotal=price * quantity,
        )

    def set_order_date(self, order, date_value):
        created_at = timezone.make_aware(
            timezone.datetime.combine(
                date_value,
                timezone.datetime.min.time(),
            )
        )

        Order.objects.filter(
            pk=order.pk
        ).update(
            created_at=created_at,
            updated_at=created_at,
        )

        order.refresh_from_db()

    # ============================================================
    # AUTHENTICATION
    # ============================================================

    def test_reports_require_admin_authentication(self):
        self.client.credentials()

        response = self.client.get(
            self.reports_url()
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_admin_can_access_reports(self):
        response = self.client.get(
            self.reports_url()
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

    # ============================================================
    # RESPONSE STRUCTURE
    # ============================================================

    def test_reports_contains_all_expected_sections(self):
        response = self.client.get(
            self.reports_url()
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        expected_sections = {
            "filters",
            "summary",
            "status_breakdown",
            "payment_method_breakdown",
            "payment_status_breakdown",
            "payment_financial_summary",
            "daily_sales",
            "top_items",
            "category_performance",
        }

        self.assertEqual(
            set(response.data.keys()),
            expected_sections,
        )

    def test_empty_report_returns_zero_summary(self):
        response = self.client.get(
            self.reports_url()
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        summary = response.data["summary"]

        self.assertEqual(
            summary["order_count"],
            0,
        )

        self.assertEqual(
            Decimal(str(summary["total_revenue"])),
            Decimal("0.00"),
        )

        self.assertEqual(
            Decimal(
                str(summary["average_order_value"])
            ),
            Decimal("0.00"),
        )

        self.assertEqual(
            summary["customer_count"],
            0,
        )

    # ============================================================
    # SUMMARY
    # ============================================================

    def test_summary_order_count(self):
        self.create_order(
            total=Decimal("999.00")
        )

        self.create_order(
            customer=self.customer_two,
            total=Decimal("599.00")
        )

        response = self.client.get(
            self.reports_url()
        )

        self.assertEqual(
            response.data["summary"]["order_count"],
            2,
        )

    def test_summary_total_revenue(self):
        self.create_order(
            total=Decimal("999.00")
        )

        self.create_order(
            customer=self.customer_two,
            total=Decimal("599.00")
        )

        response = self.client.get(
            self.reports_url()
        )

        self.assertEqual(
            Decimal(
                str(
                    response.data["summary"][
                        "total_revenue"
                    ]
                )
            ),
            Decimal("1598.00"),
        )

    def test_summary_average_order_value(self):
        self.create_order(
            total=Decimal("1000.00")
        )

        self.create_order(
            customer=self.customer_two,
            total=Decimal("500.00")
        )

        response = self.client.get(
            self.reports_url()
        )

        self.assertEqual(
            Decimal(
                str(
                    response.data["summary"][
                        "average_order_value"
                    ]
                )
            ),
            Decimal("750.00"),
        )

    def test_summary_customer_count_counts_distinct_customers(self):
        self.create_order(
            total=Decimal("999.00")
        )

        self.create_order(
            total=Decimal("599.00")
        )

        self.create_order(
            customer=self.customer_two,
            total=Decimal("499.00")
        )

        response = self.client.get(
            self.reports_url()
        )

        self.assertEqual(
            response.data["summary"]["customer_count"],
            2,
        )

    def test_summary_total_customers_includes_all_customers(self):
        response = self.client.get(
            self.reports_url()
        )

        self.assertEqual(
            response.data["summary"]["total_customers"],
            3,
        )

    def test_summary_active_customers(self):
        response = self.client.get(
            self.reports_url()
        )

        self.assertEqual(
            response.data["summary"]["active_customers"],
            2,
        )

    def test_summary_counts_active_menu_items(self):
        response = self.client.get(
            self.reports_url()
        )

        self.assertEqual(
            response.data["summary"]["total_menu_items"],
            3,
        )

    # ============================================================
    # CANCELLED ORDERS
    # ============================================================

    def test_cancelled_orders_are_excluded_from_summary(self):
        self.create_order(
            total=Decimal("999.00")
        )

        self.create_order(
            customer=self.customer_two,
            status_value=Order.STATUS_CANCELLED,
            total=Decimal("5000.00"),
        )

        response = self.client.get(
            self.reports_url()
        )

        summary = response.data["summary"]

        self.assertEqual(
            summary["order_count"],
            1,
        )

        self.assertEqual(
            Decimal(
                str(summary["total_revenue"])
            ),
            Decimal("999.00"),
        )

    def test_cancelled_order_items_are_excluded_from_top_items(self):
        cancelled_order = self.create_order(
            status_value=Order.STATUS_CANCELLED,
            total=Decimal("899.00"),
        )

        self.create_order_item(
            cancelled_order,
            self.pizza,
            quantity=10,
        )

        response = self.client.get(
            self.reports_url()
        )

        self.assertEqual(
            response.data["top_items"],
            [],
        )

    # ============================================================
    # DATE FILTERS
    # ============================================================

    def test_start_date_filter(self):
        old_order = self.create_order(
            total=Decimal("500.00")
        )

        current_order = self.create_order(
            customer=self.customer_two,
            total=Decimal("1000.00")
        )

        today = timezone.localdate()
        old_date = today - timedelta(days=5)

        self.set_order_date(
            old_order,
            old_date,
        )

        self.set_order_date(
            current_order,
            today,
        )

        response = self.client.get(
            self.reports_url(),
            {
                "start_date": today.isoformat(),
            },
        )

        self.assertEqual(
            response.data["summary"]["order_count"],
            1,
        )

        self.assertEqual(
            Decimal(
                str(
                    response.data["summary"][
                        "total_revenue"
                    ]
                )
            ),
            Decimal("1000.00"),
        )

    def test_end_date_filter(self):
        old_order = self.create_order(
            total=Decimal("500.00")
        )

        current_order = self.create_order(
            customer=self.customer_two,
            total=Decimal("1000.00")
        )

        today = timezone.localdate()
        old_date = today - timedelta(days=5)

        self.set_order_date(
            old_order,
            old_date,
        )

        self.set_order_date(
            current_order,
            today,
        )

        response = self.client.get(
            self.reports_url(),
            {
                "end_date": (
                    old_date.isoformat()
                ),
            },
        )

        self.assertEqual(
            response.data["summary"]["order_count"],
            1,
        )

        self.assertEqual(
            Decimal(
                str(
                    response.data["summary"][
                        "total_revenue"
                    ]
                )
            ),
            Decimal("500.00"),
        )

    def test_date_range_filter(self):
        old_order = self.create_order(
            total=Decimal("500.00")
        )

        middle_order = self.create_order(
            customer=self.customer_two,
            total=Decimal("1000.00")
        )

        new_order = self.create_order(
            customer=self.inactive_customer,
            total=Decimal("2000.00")
        )

        today = timezone.localdate()

        old_date = today - timedelta(days=10)
        middle_date = today - timedelta(days=5)
        new_date = today

        self.set_order_date(
            old_order,
            old_date,
        )

        self.set_order_date(
            middle_order,
            middle_date,
        )

        self.set_order_date(
            new_order,
            new_date,
        )

        response = self.client.get(
            self.reports_url(),
            {
                "start_date": (
                    middle_date.isoformat()
                ),
                "end_date": (
                    middle_date.isoformat()
                ),
            },
        )

        self.assertEqual(
            response.data["summary"]["order_count"],
            1,
        )

        self.assertEqual(
            Decimal(
                str(
                    response.data["summary"][
                        "total_revenue"
                    ]
                )
            ),
            Decimal("1000.00"),
        )

    def test_date_filters_are_returned_in_response(self):
        response = self.client.get(
            self.reports_url(),
            {
                "start_date": "2026-11-01",
                "end_date": "2026-11-28",
            },
        )

        self.assertEqual(
            response.data["filters"]["start_date"],
            "2026-11-01",
        )

        self.assertEqual(
            response.data["filters"]["end_date"],
            "2026-11-28",
        )

    # ============================================================
    # ORDER STATUS BREAKDOWN
    # ============================================================

    def test_status_breakdown(self):
        self.create_order(
            status_value=Order.STATUS_PENDING
        )

        self.create_order(
            customer=self.customer_two,
            status_value=Order.STATUS_CONFIRMED
        )

        self.create_order(
            status_value=Order.STATUS_DELIVERED
        )

        response = self.client.get(
            self.reports_url()
        )

        breakdown = {
            item["status"]: item["count"]
            for item in response.data[
                "status_breakdown"
            ]
        }

        self.assertEqual(
            breakdown[Order.STATUS_PENDING],
            1,
        )

        self.assertEqual(
            breakdown[Order.STATUS_CONFIRMED],
            1,
        )

        self.assertEqual(
            breakdown[Order.STATUS_DELIVERED],
            1,
        )

    def test_cancelled_status_is_not_in_breakdown(self):
        self.create_order(
            status_value=Order.STATUS_CANCELLED
        )

        response = self.client.get(
            self.reports_url()
        )

        statuses = [
            item["status"]
            for item in response.data[
                "status_breakdown"
            ]
        ]

        self.assertNotIn(
            Order.STATUS_CANCELLED,
            statuses,
        )

    # ============================================================
    # PAYMENT METHOD BREAKDOWN
    # ============================================================

    def test_payment_method_breakdown(self):
        self.create_order(
            payment_method="cash_on_delivery"
        )

        self.create_order(
            customer=self.customer_two,
            payment_method="card",
        )

        response = self.client.get(
            self.reports_url()
        )

        breakdown = {
            item["payment_method"]: item["count"]
            for item in response.data[
                "payment_method_breakdown"
            ]
        }

        self.assertEqual(
            breakdown["cash_on_delivery"],
            1,
        )

        self.assertEqual(
            breakdown["card"],
            1,
        )

    # ============================================================
    # PAYMENT STATUS BREAKDOWN
    # ============================================================

    def test_payment_status_breakdown(self):
        self.create_order(
            payment_status=Order.PAYMENT_PAID
        )

        self.create_order(
            customer=self.customer_two,
            payment_status=Order.PAYMENT_PENDING,
        )

        response = self.client.get(
            self.reports_url()
        )

        breakdown = {
            item["payment_status"]: item["count"]
            for item in response.data[
                "payment_status_breakdown"
            ]
        }

        self.assertEqual(
            breakdown[Order.PAYMENT_PAID],
            1,
        )

        self.assertEqual(
            breakdown[Order.PAYMENT_PENDING],
            1,
        )

    # ============================================================
    # PAYMENT FINANCIAL SUMMARY
    # ============================================================

    def test_payment_financial_summary_contains_all_statuses(self):
        response = self.client.get(
            self.reports_url()
        )

        statuses = [
            item["status"]
            for item in response.data[
                "payment_financial_summary"
            ]
        ]

        self.assertEqual(
            statuses,
            [
                "paid",
                "pending",
                "refunded",
                "failed",
            ],
        )

    def test_payment_financial_summary_calculates_paid_amount(self):
        self.create_order(
            payment_status=Order.PAYMENT_PAID,
            total=Decimal("999.00"),
        )

        self.create_order(
            customer=self.customer_two,
            payment_status=Order.PAYMENT_PAID,
            total=Decimal("599.00"),
        )

        response = self.client.get(
            self.reports_url()
        )

        paid = next(
            item
            for item in response.data[
                "payment_financial_summary"
            ]
            if item["status"] == "paid"
        )

        self.assertEqual(
            paid["orders"],
            2,
        )

        self.assertEqual(
            Decimal(str(paid["amount"])),
            Decimal("1598.00"),
        )

    def test_payment_financial_summary_calculates_pending_amount(self):
        self.create_order(
            payment_status=Order.PAYMENT_PENDING,
            total=Decimal("999.00"),
        )

        response = self.client.get(
            self.reports_url()
        )

        pending = next(
            item
            for item in response.data[
                "payment_financial_summary"
            ]
            if item["status"] == "pending"
        )

        self.assertEqual(
            pending["orders"],
            1,
        )

        self.assertEqual(
            Decimal(str(pending["amount"])),
            Decimal("999.00"),
        )

    def test_payment_financial_summary_zero_for_missing_status(self):
        response = self.client.get(
            self.reports_url()
        )

        for item in response.data[
            "payment_financial_summary"
        ]:
            self.assertEqual(
                item["orders"],
                0,
            )

            self.assertEqual(
                Decimal(str(item["amount"])),
                Decimal("0.00"),
            )

    # ============================================================
    # DAILY SALES
    # ============================================================

    def test_daily_sales_groups_orders_by_date(self):
        today = timezone.localdate()
        yesterday = today - timedelta(days=1)

        today_order = self.create_order(
            total=Decimal("999.00")
        )

        yesterday_order = self.create_order(
            customer=self.customer_two,
            total=Decimal("599.00"),
        )

        self.set_order_date(
            today_order,
            today,
        )

        self.set_order_date(
            yesterday_order,
            yesterday,
        )

        response = self.client.get(
            self.reports_url()
        )

        daily_sales = {
            item["date"]: item
            for item in response.data[
                "daily_sales"
            ]
        }

        self.assertEqual(
            daily_sales[today.isoformat()]["orders"],
            1,
        )

        self.assertEqual(
            Decimal(
                str(
                    daily_sales[
                        today.isoformat()
                    ]["revenue"]
                )
            ),
            Decimal("999.00"),
        )

        self.assertEqual(
            daily_sales[
                yesterday.isoformat()
            ]["orders"],
            1,
        )

    def test_cancelled_orders_are_excluded_from_daily_sales(self):
        order = self.create_order(
            status_value=Order.STATUS_CANCELLED,
            total=Decimal("5000.00"),
        )

        today = timezone.localdate()

        self.set_order_date(
            order,
            today,
        )

        response = self.client.get(
            self.reports_url()
        )

        self.assertEqual(
            response.data["daily_sales"],
            [],
        )

    # ============================================================
    # TOP SELLING ITEMS
    # ============================================================

    def test_top_items_contains_sold_items(self):
        order = self.create_order(
            total=Decimal("1798.00")
        )

        self.create_order_item(
            order,
            self.pizza,
            quantity=2,
        )

        response = self.client.get(
            self.reports_url()
        )

        self.assertEqual(
            len(response.data["top_items"]),
            1,
        )

        item = response.data["top_items"][0]

        self.assertEqual(
            item["menu_item_id"],
            self.pizza.id,
        )

        self.assertEqual(
            item["name"],
            "Chicken Tikka Pizza",
        )

        self.assertEqual(
            item["category"],
            "Pizza",
        )

        self.assertEqual(
            item["quantity"],
            2,
        )

        self.assertEqual(
            Decimal(str(item["revenue"])),
            Decimal("1798.00"),
        )

    def test_top_items_are_ordered_by_quantity(self):
        order = self.create_order(
            total=Decimal("2996.00")
        )

        self.create_order_item(
            order,
            self.pizza,
            quantity=2,
        )

        self.create_order_item(
            order,
            self.fajita,
            quantity=5,
        )

        response = self.client.get(
            self.reports_url()
        )

        top_items = response.data["top_items"]

        self.assertEqual(
            top_items[0]["name"],
            "Fajita Pizza",
        )

        self.assertEqual(
            top_items[0]["quantity"],
            5,
        )

    def test_top_items_are_limited_to_ten(self):
        for index in range(11):
            menu_item = MenuItem.objects.create(
                category=self.pizza_category,
                name=f"Test Pizza {index}",
                description="Test",
                price=Decimal("500.00"),
                is_available=True,
                is_active=True,
            )

            order = self.create_order(
                total=Decimal("600.00")
            )

            self.create_order_item(
                order,
                menu_item,
                quantity=1,
            )

        response = self.client.get(
            self.reports_url()
        )

        self.assertLessEqual(
            len(response.data["top_items"]),
            10,
        )

    # ============================================================
    # CATEGORY PERFORMANCE
    # ============================================================

    def test_category_performance_contains_selling_category(self):
        order = self.create_order(
            total=Decimal("1798.00")
        )

        self.create_order_item(
            order,
            self.pizza,
            quantity=2,
        )

        response = self.client.get(
            self.reports_url()
        )

        categories = response.data[
            "category_performance"
        ]

        pizza = next(
            item
            for item in categories
            if item["category_id"]
            == self.pizza_category.id
        )

        self.assertEqual(
            pizza["name"],
            "Pizza",
        )

        self.assertEqual(
            pizza["items"],
            2,
        )

        self.assertEqual(
            pizza["orders"],
            1,
        )

        self.assertEqual(
            Decimal(str(pizza["revenue"])),
            Decimal("1798.00"),
        )

    def test_category_performance_includes_categories_without_orders(self):
        response = self.client.get(
            self.reports_url()
        )

        categories = response.data[
            "category_performance"
        ]

        dessert = next(
            item
            for item in categories
            if item["category_id"]
            == self.empty_category.id
        )

        self.assertEqual(
            dessert["name"],
            "Desserts",
        )

        self.assertEqual(
            dessert["items"],
            0,
        )

        self.assertEqual(
            dessert["orders"],
            0,
        )

        self.assertEqual(
            Decimal(str(dessert["revenue"])),
            Decimal("0.00"),
        )

    def test_category_items_count_only_active_menu_items(self):
        response = self.client.get(
            self.reports_url()
        )

        categories = response.data[
            "category_performance"
        ]

        burger = next(
            item
            for item in categories
            if item["category_id"]
            == self.burger_category.id
        )

        self.assertEqual(
            burger["items"],
            1,
        )

    def test_inactive_categories_are_not_in_category_performance(self):
        response = self.client.get(
            self.reports_url()
        )

        categories = response.data[
            "category_performance"
        ]

        category_ids = {
            item["category_id"]
            for item in categories
        }

        self.assertNotIn(
            self.inactive_category.id,
            category_ids,
        )

    def test_category_performance_is_sorted_by_revenue(self):
        pizza_order = self.create_order(
            total=Decimal("1998.00")
        )

        self.create_order_item(
            pizza_order,
            self.pizza,
            quantity=2,
        )

        burger_order = self.create_order(
            customer=self.customer_two,
            total=Decimal("599.00")
        )

        self.create_order_item(
            burger_order,
            self.burger,
            quantity=1,
        )

        response = self.client.get(
            self.reports_url()
        )

        categories = response.data[
            "category_performance"
        ]

        revenue_values = [
            Decimal(str(item["revenue"]))
            for item in categories
        ]

        self.assertEqual(
            revenue_values,
            sorted(
                revenue_values,
                reverse=True,
            ),
        )

    # ============================================================
    # DATE FILTER + TOP ITEMS
    # ============================================================

    def test_date_filter_applies_to_top_items(self):
        old_order = self.create_order(
            total=Decimal("899.00")
        )

        current_order = self.create_order(
            customer=self.customer_two,
            total=Decimal("1798.00"),
        )

        today = timezone.localdate()
        old_date = today - timedelta(days=5)

        self.set_order_date(
            old_order,
            old_date,
        )

        self.set_order_date(
            current_order,
            today,
        )

        self.create_order_item(
            old_order,
            self.pizza,
            quantity=10,
        )

        self.create_order_item(
            current_order,
            self.fajita,
            quantity=2,
        )

        response = self.client.get(
            self.reports_url(),
            {
                "start_date": today.isoformat(),
                "end_date": today.isoformat(),
            },
        )

        top_items = response.data["top_items"]

        self.assertEqual(
            len(top_items),
            1,
        )

        self.assertEqual(
            top_items[0]["name"],
            "Fajita Pizza",
        )

        self.assertEqual(
            top_items[0]["quantity"],
            2,
        )

    # ============================================================
    # DATE FILTER + CATEGORIES
    # ============================================================

    def test_date_filter_applies_to_category_performance(self):
        old_order = self.create_order(
            total=Decimal("899.00")
        )

        current_order = self.create_order(
            customer=self.customer_two,
            total=Decimal("599.00"),
        )

        today = timezone.localdate()
        old_date = today - timedelta(days=5)

        self.set_order_date(
            old_order,
            old_date,
        )

        self.set_order_date(
            current_order,
            today,
        )

        self.create_order_item(
            old_order,
            self.pizza,
            quantity=1,
        )

        self.create_order_item(
            current_order,
            self.burger,
            quantity=1,
        )

        response = self.client.get(
            self.reports_url(),
            {
                "start_date": today.isoformat(),
                "end_date": today.isoformat(),
            },
        )

        categories = response.data[
            "category_performance"
        ]

        burger = next(
            item
            for item in categories
            if item["category_id"]
            == self.burger_category.id
        )

        pizza = next(
            item
            for item in categories
            if item["category_id"]
            == self.pizza_category.id
        )

        self.assertEqual(
            burger["orders"],
            1,
        )

        self.assertEqual(
            Decimal(str(burger["revenue"])),
            Decimal("599.00"),
        )

        self.assertEqual(
            pizza["orders"],
            0,
        )

        self.assertEqual(
            Decimal(str(pizza["revenue"])),
            Decimal("0.00"),
        )