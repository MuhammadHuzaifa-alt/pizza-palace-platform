from decimal import Decimal

from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from client_backend.addresses.models import Address
from client_backend.authentication.models import Customer
from client_backend.menu.models import Category, MenuItem
from client_backend.orders.models import Order

from .models import Payment


class PaymentTestBase(APITestCase):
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

        self.menu_item = MenuItem.objects.create(
            category=self.category,
            name="Chicken Tikka Pizza",
            description="Chicken tikka pizza",
            price=Decimal("899.00"),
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

        self.order = Order.objects.create(
            customer=self.customer,
            order_number="PP-PAYTEST01",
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

        self.other_order = Order.objects.create(
            customer=self.other_customer,
            order_number="PP-OTHERPAY01",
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

    def authenticate(self):
        self.client.force_authenticate(user=self.customer)

    def create_payment(self, payment_method="cash_on_delivery"):
        self.authenticate()

        return self.client.post(
            reverse("payment-create"),
            {
                "order_id": self.order.id,
                "payment_method": payment_method,
            },
            format="json",
        )


class PaymentCreateTests(PaymentTestBase):
    def test_payment_create_requires_authentication(self):
        response = self.client.post(
            reverse("payment-create"),
            {
                "order_id": self.order.id,
                "payment_method": Payment.METHOD_CASH_ON_DELIVERY,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_payment_create_requires_order_id(self):
        self.authenticate()

        response = self.client.post(
            reverse("payment-create"),
            {
                "payment_method": Payment.METHOD_CASH_ON_DELIVERY,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertEqual(
            response.data["detail"],
            "order_id is required.",
        )

    def test_payment_create_requires_payment_method(self):
        self.authenticate()

        response = self.client.post(
            reverse("payment-create"),
            {
                "order_id": self.order.id,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertEqual(
            response.data["detail"],
            "payment_method is required.",
        )

    def test_payment_create_rejects_invalid_payment_method(self):
        self.authenticate()

        response = self.client.post(
            reverse("payment-create"),
            {
                "order_id": self.order.id,
                "payment_method": "bitcoin",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertIn(
            "Invalid payment method",
            response.data["detail"],
        )

    def test_payment_create_accepts_cash_on_delivery(self):
        response = self.create_payment(
            Payment.METHOD_CASH_ON_DELIVERY,
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        payment = Payment.objects.get()

        self.assertEqual(
            payment.payment_method,
            Payment.METHOD_CASH_ON_DELIVERY,
        )

    def test_payment_create_accepts_card(self):
        response = self.create_payment(
            Payment.METHOD_CARD,
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        payment = Payment.objects.get()

        self.assertEqual(
            payment.payment_method,
            Payment.METHOD_CARD,
        )

    def test_payment_create_accepts_online(self):
        response = self.create_payment(
            Payment.METHOD_ONLINE,
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        payment = Payment.objects.get()

        self.assertEqual(
            payment.payment_method,
            Payment.METHOD_ONLINE,
        )

    def test_payment_create_rejects_other_customer_order(self):
        self.authenticate()

        response = self.client.post(
            reverse("payment-create"),
            {
                "order_id": self.other_order.id,
                "payment_method": Payment.METHOD_CASH_ON_DELIVERY,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

    def test_payment_create_rejects_nonexistent_order(self):
        self.authenticate()

        response = self.client.post(
            reverse("payment-create"),
            {
                "order_id": 999999,
                "payment_method": Payment.METHOD_CASH_ON_DELIVERY,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

    def test_payment_create_sets_pending_status(self):
        response = self.create_payment()

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        payment = Payment.objects.get()

        self.assertEqual(
            payment.status,
            Payment.STATUS_PENDING,
        )

    def test_payment_create_uses_order_total(self):
        response = self.create_payment()

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        payment = Payment.objects.get()

        self.assertEqual(
            payment.amount,
            Decimal("999.00"),
        )

    def test_payment_create_returns_payment_data(self):
        response = self.create_payment()

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        self.assertIn(
            "id",
            response.data,
        )

        self.assertIn(
            "order",
            response.data,
        )

        self.assertIn(
            "order_number",
            response.data,
        )

        self.assertIn(
            "payment_method",
            response.data,
        )

        self.assertIn(
            "payment_method_display",
            response.data,
        )

        self.assertIn(
            "status",
            response.data,
        )

        self.assertIn(
            "status_display",
            response.data,
        )

        self.assertIn(
            "amount",
            response.data,
        )

    def test_payment_create_returns_correct_order_number(self):
        response = self.create_payment()

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        self.assertEqual(
            response.data["order_number"],
            self.order.order_number,
        )

    def test_payment_create_prevents_duplicate_payment(self):
        first_response = self.create_payment()

        self.assertEqual(
            first_response.status_code,
            status.HTTP_201_CREATED,
        )

        second_response = self.client.post(
            reverse("payment-create"),
            {
                "order_id": self.order.id,
                "payment_method": Payment.METHOD_CASH_ON_DELIVERY,
            },
            format="json",
        )

        self.assertEqual(
            second_response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertEqual(
            second_response.data["detail"],
            "A payment already exists for this order.",
        )

        self.assertEqual(
            Payment.objects.count(),
            1,
        )


class CashOnDeliveryPaymentTests(PaymentTestBase):
    def test_cod_requires_authentication(self):
        response = self.client.post(
            reverse("cash-on-delivery-payment"),
            {
                "order_id": self.order.id,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_cod_requires_order_id(self):
        self.authenticate()

        response = self.client.post(
            reverse("cash-on-delivery-payment"),
            {},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertEqual(
            response.data["detail"],
            "order_id is required.",
        )

    def test_cod_rejects_other_customer_order(self):
        self.authenticate()

        response = self.client.post(
            reverse("cash-on-delivery-payment"),
            {
                "order_id": self.other_order.id,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

    def test_cod_creates_payment(self):
        self.authenticate()

        response = self.client.post(
            reverse("cash-on-delivery-payment"),
            {
                "order_id": self.order.id,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        payment = Payment.objects.get()

        self.assertEqual(
            payment.order,
            self.order,
        )

        self.assertEqual(
            payment.payment_method,
            Payment.METHOD_CASH_ON_DELIVERY,
        )

        self.assertEqual(
            payment.status,
            Payment.STATUS_PENDING,
        )

    def test_cod_uses_order_total(self):
        self.authenticate()

        response = self.client.post(
            reverse("cash-on-delivery-payment"),
            {
                "order_id": self.order.id,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        payment = Payment.objects.get()

        self.assertEqual(
            payment.amount,
            self.order.total_amount,
        )

    def test_cod_prevents_duplicate_payment(self):
        self.authenticate()

        first_response = self.client.post(
            reverse("cash-on-delivery-payment"),
            {
                "order_id": self.order.id,
            },
            format="json",
        )

        self.assertEqual(
            first_response.status_code,
            status.HTTP_201_CREATED,
        )

        second_response = self.client.post(
            reverse("cash-on-delivery-payment"),
            {
                "order_id": self.order.id,
            },
            format="json",
        )

        self.assertEqual(
            second_response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertEqual(
            second_response.data["detail"],
            "A payment already exists for this order.",
        )


class PaymentListTests(PaymentTestBase):
    def setUp(self):
        super().setUp()

        self.payment = Payment.objects.create(
            order=self.order,
            payment_method=Payment.METHOD_CASH_ON_DELIVERY,
            status=Payment.STATUS_PENDING,
            amount=self.order.total_amount,
        )

        self.other_payment = Payment.objects.create(
            order=self.other_order,
            payment_method=Payment.METHOD_CARD,
            status=Payment.STATUS_PENDING,
            amount=self.other_order.total_amount,
        )

    def test_payment_list_requires_authentication(self):
        response = self.client.get(
            reverse("payment-list"),
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_customer_can_list_own_payments(self):
        self.authenticate()

        response = self.client.get(
            reverse("payment-list"),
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
            self.order.order_number,
        )

    def test_payment_list_excludes_other_customer_payments(self):
        self.authenticate()

        response = self.client.get(
            reverse("payment-list"),
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        order_numbers = [
            payment["order_number"]
            for payment in response.data
        ]

        self.assertIn(
            self.order.order_number,
            order_numbers,
        )

        self.assertNotIn(
            self.other_order.order_number,
            order_numbers,
        )


class PaymentDetailTests(PaymentTestBase):
    def setUp(self):
        super().setUp()

        self.payment = Payment.objects.create(
            order=self.order,
            payment_method=Payment.METHOD_CASH_ON_DELIVERY,
            status=Payment.STATUS_PENDING,
            amount=self.order.total_amount,
        )

        self.other_payment = Payment.objects.create(
            order=self.other_order,
            payment_method=Payment.METHOD_CARD,
            status=Payment.STATUS_PENDING,
            amount=self.other_order.total_amount,
        )

    def test_payment_detail_requires_authentication(self):
        response = self.client.get(
            reverse(
                "payment-detail",
                kwargs={"pk": self.payment.id},
            ),
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_customer_can_view_own_payment(self):
        self.authenticate()

        response = self.client.get(
            reverse(
                "payment-detail",
                kwargs={"pk": self.payment.id},
            ),
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["order_number"],
            self.order.order_number,
        )

    def test_customer_cannot_view_other_customer_payment(self):
        self.authenticate()

        response = self.client.get(
            reverse(
                "payment-detail",
                kwargs={"pk": self.other_payment.id},
            ),
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

    def test_payment_detail_contains_status_display(self):
        self.authenticate()

        response = self.client.get(
            reverse(
                "payment-detail",
                kwargs={"pk": self.payment.id},
            ),
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["status_display"],
            "Pending",
        )

    def test_payment_detail_contains_payment_method_display(self):
        self.authenticate()

        response = self.client.get(
            reverse(
                "payment-detail",
                kwargs={"pk": self.payment.id},
            ),
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["payment_method_display"],
            "Cash on Delivery",
        )

    def test_payment_detail_contains_amount(self):
        self.authenticate()

        response = self.client.get(
            reverse(
                "payment-detail",
                kwargs={"pk": self.payment.id},
            ),
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["amount"],
            "999.00",
        )