from decimal import Decimal

from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from admin_backend.authentication.models import AdminUser
from client_backend.authentication.models import Customer
from client_backend.orders.models import Order
from client_backend.payments.models import Payment


class AdminPaymentAPITestCase(APITestCase):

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
            email="customer2@test.com",
            password="CustomerPass123!",
            first_name="Second",
            last_name="Customer",
            phone="03009876543",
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

    def create_order(
        self,
        customer=None,
        payment_method="cash_on_delivery",
        payment_status=Order.PAYMENT_PENDING,
        total=Decimal("999.00"),
    ):
        customer = customer or self.customer

        return Order.objects.create(
            customer=customer,
            order_number=f"PP-TEST-{Order.objects.count() + 1:06d}",
            status=Order.STATUS_PENDING,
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
        )

    def create_payment(
        self,
        customer=None,
        payment_method=Payment.METHOD_CASH_ON_DELIVERY,
        status_value=Payment.STATUS_PENDING,
        amount=Decimal("999.00"),
    ):
        order = self.create_order(
            customer=customer,
            payment_method=payment_method,
            payment_status=(
                Order.PAYMENT_PAID
                if status_value == Payment.STATUS_PAID
                else Order.PAYMENT_PENDING
            ),
            total=amount,
        )

        return Payment.objects.create(
            order=order,
            payment_method=payment_method,
            status=status_value,
            amount=amount,
        )

    def list_url(self):
        return reverse("admin-payment-list")

    def detail_url(self, payment_id):
        return reverse(
            "admin-payment-detail",
            kwargs={"pk": payment_id},
        )

    # ============================================================
    # AUTHENTICATION
    # ============================================================

    def test_payment_list_requires_admin_authentication(self):
        self.client.credentials()

        response = self.client.get(
            self.list_url()
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_payment_detail_requires_admin_authentication(self):
        payment = self.create_payment()

        self.client.credentials()

        response = self.client.get(
            self.detail_url(payment.id)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    # ============================================================
    # LIST
    # ============================================================

    def test_admin_can_list_payments(self):
        self.create_payment()

        response = self.client.get(
            self.list_url()
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            len(response.data),
            1,
        )

    def test_payment_list_contains_expected_fields(self):
        payment = self.create_payment()

        response = self.client.get(
            self.list_url()
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        data = response.data[0]

        expected_fields = {
            "id",
            "order",
            "order_number",
            "customer_name",
            "customer_email",
            "payment_method",
            "status",
            "amount",
            "transaction_id",
            "gateway",
            "paid_at",
            "failure_reason",
            "created_at",
            "updated_at",
        }

        self.assertEqual(
            set(data.keys()),
            expected_fields,
        )

        self.assertEqual(
            data["id"],
            payment.id,
        )

    def test_payment_serializer_returns_order_number(self):
        payment = self.create_payment()

        response = self.client.get(
            self.detail_url(payment.id)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["order_number"],
            payment.order.order_number,
        )

    def test_payment_serializer_returns_customer_name(self):
        payment = self.create_payment()

        response = self.client.get(
            self.detail_url(payment.id)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["customer_name"],
            "Muhammad Huzaifa",
        )

    def test_payment_serializer_returns_customer_email(self):
        payment = self.create_payment()

        response = self.client.get(
            self.detail_url(payment.id)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["customer_email"],
            "customer@test.com",
        )

    # ============================================================
    # DETAIL
    # ============================================================

    def test_admin_can_retrieve_payment(self):
        payment = self.create_payment()

        response = self.client.get(
            self.detail_url(payment.id)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["id"],
            payment.id,
        )

    def test_nonexistent_payment_returns_404(self):
        response = self.client.get(
            self.detail_url(999999)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

    # ============================================================
    # STATUS FILTER
    # ============================================================

    def test_filter_payments_by_pending_status(self):
        self.create_payment(
            status_value=Payment.STATUS_PENDING
        )

        self.create_payment(
            customer=self.customer_two,
            status_value=Payment.STATUS_PAID
        )

        response = self.client.get(
            self.list_url(),
            {"status": Payment.STATUS_PENDING},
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
            response.data[0]["status"],
            Payment.STATUS_PENDING,
        )

    def test_filter_payments_by_paid_status(self):
        self.create_payment(
            status_value=Payment.STATUS_PENDING
        )

        self.create_payment(
            customer=self.customer_two,
            status_value=Payment.STATUS_PAID,
        )

        response = self.client.get(
            self.list_url(),
            {"status": Payment.STATUS_PAID},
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
            response.data[0]["status"],
            Payment.STATUS_PAID,
        )

    # ============================================================
    # PAYMENT METHOD FILTER
    # ============================================================

    def test_filter_payments_by_payment_method(self):
        self.create_payment(
            payment_method=Payment.METHOD_CASH_ON_DELIVERY,
        )

        self.create_payment(
            customer=self.customer_two,
            payment_method=Payment.METHOD_CARD,
        )

        response = self.client.get(
            self.list_url(),
            {
                "payment_method":
                    Payment.METHOD_CASH_ON_DELIVERY
            },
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
            response.data[0]["payment_method"],
            Payment.METHOD_CASH_ON_DELIVERY,
        )

    # ============================================================
    # SEARCH
    # ============================================================

    def test_search_payments_by_order_number(self):
        payment = self.create_payment()

        response = self.client.get(
            self.list_url(),
            {
                "search":
                    payment.order.order_number
            },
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
            response.data[0]["id"],
            payment.id,
        )

    def test_search_payments_is_case_insensitive(self):
        payment = self.create_payment()

        search_value = (
            payment.order.order_number.lower()
        )

        response = self.client.get(
            self.list_url(),
            {"search": search_value},
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            len(response.data),
            1,
        )

    def test_search_with_unknown_order_number_returns_empty(self):
        self.create_payment()

        response = self.client.get(
            self.list_url(),
            {
                "search": "PP-NOT-FOUND"
            },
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
    # UPDATE — PENDING COD -> PAID
    # ============================================================

    def test_admin_can_mark_pending_cod_payment_as_paid(self):
        payment = self.create_payment()

        self.assertEqual(
            payment.status,
            Payment.STATUS_PENDING,
        )

        response = self.client.patch(
            self.detail_url(payment.id),
            {
                "status": Payment.STATUS_PAID,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        payment.refresh_from_db()

        self.assertEqual(
            payment.status,
            Payment.STATUS_PAID,
        )

        self.assertIsNotNone(
            payment.paid_at
        )

    def test_marking_cod_paid_updates_order_payment_status(self):
        payment = self.create_payment()

        self.assertEqual(
            payment.order.payment_status,
            Order.PAYMENT_PENDING,
        )

        response = self.client.patch(
            self.detail_url(payment.id),
            {
                "status": Payment.STATUS_PAID,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        payment.order.refresh_from_db()

        self.assertEqual(
            payment.order.payment_status,
            Order.PAYMENT_PAID,
        )

    def test_marking_cod_paid_sets_paid_at(self):
        payment = self.create_payment()

        self.assertIsNone(
            payment.paid_at
        )

        response = self.client.patch(
            self.detail_url(payment.id),
            {
                "status": Payment.STATUS_PAID,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        payment.refresh_from_db()

        self.assertIsNotNone(
            payment.paid_at
        )

    # ============================================================
    # INVALID STATUS TRANSITIONS
    # ============================================================

    def test_pending_card_payment_cannot_be_manually_marked_paid(self):
        payment = self.create_payment(
            payment_method=Payment.METHOD_CARD,
        )

        response = self.client.patch(
            self.detail_url(payment.id),
            {
                "status": Payment.STATUS_PAID,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        payment.refresh_from_db()

        self.assertEqual(
            payment.status,
            Payment.STATUS_PENDING,
        )

        self.assertIsNone(
            payment.paid_at
        )

    def test_pending_online_payment_cannot_be_manually_marked_paid(self):
        payment = self.create_payment(
            payment_method=Payment.METHOD_ONLINE,
        )

        response = self.client.patch(
            self.detail_url(payment.id),
            {
                "status": Payment.STATUS_PAID,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        payment.refresh_from_db()

        self.assertEqual(
            payment.status,
            Payment.STATUS_PENDING,
        )

    def test_paid_payment_cannot_be_changed_to_pending(self):
        payment = self.create_payment(
            status_value=Payment.STATUS_PAID,
        )

        response = self.client.patch(
            self.detail_url(payment.id),
            {
                "status": Payment.STATUS_PENDING,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        payment.refresh_from_db()

        self.assertEqual(
            payment.status,
            Payment.STATUS_PAID,
        )

    def test_paid_payment_cannot_be_changed_to_failed(self):
        payment = self.create_payment(
            status_value=Payment.STATUS_PAID,
        )

        response = self.client.patch(
            self.detail_url(payment.id),
            {
                "status": Payment.STATUS_FAILED,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        payment.refresh_from_db()

        self.assertEqual(
            payment.status,
            Payment.STATUS_PAID,
        )

    def test_pending_payment_cannot_be_changed_to_failed(self):
        payment = self.create_payment()

        response = self.client.patch(
            self.detail_url(payment.id),
            {
                "status": Payment.STATUS_FAILED,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        payment.refresh_from_db()

        self.assertEqual(
            payment.status,
            Payment.STATUS_PENDING,
        )

    def test_pending_payment_cannot_be_changed_to_refunded(self):
        payment = self.create_payment()

        response = self.client.patch(
            self.detail_url(payment.id),
            {
                "status": Payment.STATUS_REFUNDED,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        payment.refresh_from_db()

        self.assertEqual(
            payment.status,
            Payment.STATUS_PENDING,
        )

    # ============================================================
    # SAME STATUS
    # ============================================================

    def test_paid_payment_can_keep_same_status(self):
        payment = self.create_payment(
            status_value=Payment.STATUS_PAID,
        )

        original_paid_at = payment.paid_at

        response = self.client.patch(
            self.detail_url(payment.id),
            {
                "status": Payment.STATUS_PAID,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        payment.refresh_from_db()

        self.assertEqual(
            payment.status,
            Payment.STATUS_PAID,
        )

        self.assertEqual(
            payment.paid_at,
            original_paid_at,
        )

    def test_pending_payment_can_keep_same_status(self):
        payment = self.create_payment()

        response = self.client.patch(
            self.detail_url(payment.id),
            {
                "status": Payment.STATUS_PENDING,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        payment.refresh_from_db()

        self.assertEqual(
            payment.status,
            Payment.STATUS_PENDING,
        )

    # ============================================================
    # READ-ONLY FIELDS
    # ============================================================

    def test_order_field_cannot_be_changed(self):
        payment = self.create_payment()

        second_payment = self.create_payment(
            customer=self.customer_two,
        )

        original_order_id = payment.order_id

        response = self.client.patch(
            self.detail_url(payment.id),
            {
                "order": second_payment.order_id,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        payment.refresh_from_db()

        self.assertEqual(
            payment.order_id,
            original_order_id,
        )

    def test_amount_cannot_be_changed(self):
        payment = self.create_payment(
            amount=Decimal("999.00"),
        )

        response = self.client.patch(
            self.detail_url(payment.id),
            {
                "amount": "500.00",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        payment.refresh_from_db()

        self.assertEqual(
            payment.amount,
            Decimal("999.00"),
        )

    def test_transaction_id_cannot_be_changed(self):
        payment = self.create_payment()

        original_transaction_id = payment.transaction_id

        response = self.client.patch(
            self.detail_url(payment.id),
            {
                "transaction_id": "TXN-12345",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        payment.refresh_from_db()

        self.assertEqual(
            payment.transaction_id,
            original_transaction_id,
        )

    def test_gateway_cannot_be_changed(self):
        payment = self.create_payment()

        response = self.client.patch(
            self.detail_url(payment.id),
            {
                "gateway": "test_gateway",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        payment.refresh_from_db()

        self.assertEqual(
            payment.gateway,
            "",
        )

    # ============================================================
    # PAGINATION / LIST BEHAVIOR
    # ============================================================

    def test_multiple_payments_are_returned(self):
        self.create_payment()

        self.create_payment(
            customer=self.customer_two,
            amount=Decimal("1199.00"),
        )

        self.create_payment(
            customer=self.customer_two,
            amount=Decimal("599.00"),
        )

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

    # ============================================================
    # COMBINED FILTERS
    # ============================================================

    def test_status_and_payment_method_filters_can_be_combined(self):
        self.create_payment(
            payment_method=Payment.METHOD_CASH_ON_DELIVERY,
            status_value=Payment.STATUS_PENDING,
        )

        self.create_payment(
            customer=self.customer_two,
            payment_method=Payment.METHOD_CARD,
            status_value=Payment.STATUS_PENDING,
        )

        self.create_payment(
            customer=self.customer_two,
            payment_method=Payment.METHOD_CASH_ON_DELIVERY,
            status_value=Payment.STATUS_PAID,
        )

        response = self.client.get(
            self.list_url(),
            {
                "status": Payment.STATUS_PENDING,
                "payment_method":
                    Payment.METHOD_CASH_ON_DELIVERY,
            },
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
            response.data[0]["payment_method"],
            Payment.METHOD_CASH_ON_DELIVERY,
        )

        self.assertEqual(
            response.data[0]["status"],
            Payment.STATUS_PENDING,
        )