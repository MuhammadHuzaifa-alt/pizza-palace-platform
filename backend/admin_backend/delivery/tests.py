from decimal import Decimal

from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from admin_backend.authentication.models import AdminUser
from client_backend.authentication.models import Customer
from client_backend.orders.models import Order

from .models import Rider


class AdminDeliveryTests(APITestCase):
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

        self.assertEqual(
            login_response.status_code,
            status.HTTP_200_OK,
        )

        self.client.credentials(
            HTTP_AUTHORIZATION=(
                f"Bearer {login_response.data['access']}"
            )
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

        self.rider = Rider.objects.create(
            name="Waleed",
            phone="03209933210",
            vehicle=Rider.VEHICLE_BIKE,
            vehicle_number="AAAA",
            status=Rider.STATUS_AVAILABLE,
            is_active=True,
        )

        self.rider_two = Rider.objects.create(
            name="Hajksdd",
            phone="03209933211",
            vehicle=Rider.VEHICLE_CAR,
            vehicle_number="BBBB",
            status=Rider.STATUS_AVAILABLE,
            is_active=True,
        )

        self.order = self.create_order(
            order_number="PP-DELIVERY-001",
            status=Order.STATUS_READY,
        )

        self.out_for_delivery_order = self.create_order(
            order_number="PP-DELIVERY-002",
            status=Order.STATUS_OUT_FOR_DELIVERY,
            customer=self.customer_two,
            rider=self.rider_two,
        )

        self.delivered_order = self.create_order(
            order_number="PP-DELIVERY-003",
            status=Order.STATUS_DELIVERED,
            customer=self.customer_two,
            rider=self.rider_two,
        )

        self.pending_order = self.create_order(
            order_number="PP-DELIVERY-004",
            status=Order.STATUS_PENDING,
        )

    def create_order(
        self,
        order_number,
        status,
        customer=None,
        rider=None,
    ):
        return Order.objects.create(
            customer=customer or self.customer,
            rider=rider,
            order_number=order_number,
            status=status,
            payment_status=Order.PAYMENT_PENDING,
            payment_method="cash_on_delivery",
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
            notes="Delivery test",
        )

    def delivery_list_url(self):
        return reverse("admin-delivery-list")

    def delivery_detail_url(self, order_id):
        return reverse(
            "admin-delivery-detail",
            kwargs={"pk": order_id},
        )

    def rider_list_url(self):
        return reverse("admin-rider-list-create")

    def rider_detail_url(self, rider_id):
        return reverse(
            "admin-rider-detail",
            kwargs={"pk": rider_id},
        )

    # =========================================================
    # DELIVERY AUTHENTICATION
    # =========================================================

    def test_delivery_list_requires_admin_authentication(self):
        self.client.credentials()

        response = self.client.get(
            self.delivery_list_url()
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_delivery_detail_requires_admin_authentication(self):
        self.client.credentials()

        response = self.client.get(
            self.delivery_detail_url(self.order.id)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    # =========================================================
    # DELIVERY LIST
    # =========================================================

    def test_admin_can_list_delivery_orders(self):
        response = self.client.get(
            self.delivery_list_url()
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            len(response.data),
            3,
        )

    def test_delivery_list_only_contains_delivery_statuses(self):
        response = self.client.get(
            self.delivery_list_url()
        )

        order_numbers = {
            item["order_number"]
            for item in response.data
        }

        self.assertIn(
            "PP-DELIVERY-001",
            order_numbers,
        )

        self.assertIn(
            "PP-DELIVERY-002",
            order_numbers,
        )

        self.assertIn(
            "PP-DELIVERY-003",
            order_numbers,
        )

        self.assertNotIn(
            "PP-DELIVERY-004",
            order_numbers,
        )

    def test_delivery_list_is_ordered_by_updated_at(self):
        older_order = self.create_order(
            order_number="PP-DELIVERY-005",
            status=Order.STATUS_READY,
        )

        response = self.client.get(
            self.delivery_list_url()
        )

        self.assertEqual(
            response.data[0]["order_number"],
            older_order.order_number,
        )

    def test_delivery_list_can_filter_by_status(self):
        response = self.client.get(
            self.delivery_list_url(),
            {"status": Order.STATUS_READY},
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
            "PP-DELIVERY-001",
        )

    def test_delivery_list_can_filter_out_for_delivery(self):
        response = self.client.get(
            self.delivery_list_url(),
            {
                "status": Order.STATUS_OUT_FOR_DELIVERY,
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
            response.data[0]["order_number"],
            "PP-DELIVERY-002",
        )

    def test_delivery_list_can_search_order_number(self):
        response = self.client.get(
            self.delivery_list_url(),
            {"search": "DELIVERY-001"},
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
            "PP-DELIVERY-001",
        )

    def test_delivery_list_search_is_case_insensitive(self):
        response = self.client.get(
            self.delivery_list_url(),
            {"search": "delivery-001"},
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            len(response.data),
            1,
        )

    def test_delivery_list_search_returns_empty_when_not_found(self):
        response = self.client.get(
            self.delivery_list_url(),
            {"search": "DOES-NOT-EXIST"},
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            len(response.data),
            0,
        )

    # =========================================================
    # DELIVERY SERIALIZER
    # =========================================================

    def test_delivery_contains_customer_information(self):
        response = self.client.get(
            self.delivery_detail_url(self.order.id)
        )

        self.assertEqual(
            response.data["customer_name"],
            "Muhammad Huzaifa",
        )

        self.assertEqual(
            response.data["customer_email"],
            "customer@example.com",
        )

        self.assertEqual(
            response.data["customer_phone"],
            "03001234567",
        )

    def test_delivery_contains_delivery_information(self):
        response = self.client.get(
            self.delivery_detail_url(self.order.id)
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

    def test_delivery_contains_order_information(self):
        response = self.client.get(
            self.delivery_detail_url(self.order.id)
        )

        self.assertEqual(
            response.data["order_number"],
            "PP-DELIVERY-001",
        )

        self.assertEqual(
            response.data["status"],
            Order.STATUS_READY,
        )

        self.assertEqual(
            response.data["payment_status"],
            Order.PAYMENT_PENDING,
        )

        self.assertEqual(
            response.data["payment_method"],
            "cash_on_delivery",
        )

        self.assertEqual(
            Decimal(str(response.data["total_amount"])),
            Decimal("999.00"),
        )

    def test_delivery_without_rider_returns_empty_rider_fields(self):
        response = self.client.get(
            self.delivery_detail_url(self.order.id)
        )

        self.assertIsNone(
            response.data["rider"]
        )

        self.assertEqual(
            response.data["rider_name"],
            "",
        )

        self.assertEqual(
            response.data["rider_phone"],
            "",
        )

        self.assertEqual(
            response.data["rider_vehicle"],
            "",
        )

    def test_delivery_with_rider_returns_rider_information(self):
        self.order.rider = self.rider
        self.order.save()

        response = self.client.get(
            self.delivery_detail_url(self.order.id)
        )

        self.assertEqual(
            response.data["rider"],
            self.rider.id,
        )

        self.assertEqual(
            response.data["rider_name"],
            "Waleed",
        )

        self.assertEqual(
            response.data["rider_phone"],
            "03209933210",
        )

        self.assertEqual(
            response.data["rider_vehicle"],
            "Bike",
        )

    # =========================================================
    # DELIVERY DETAIL
    # =========================================================

    def test_admin_can_retrieve_delivery(self):
        response = self.client.get(
            self.delivery_detail_url(self.order.id)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["order_number"],
            "PP-DELIVERY-001",
        )

    def test_delivery_detail_returns_404_for_non_delivery_order(self):
        response = self.client.get(
            self.delivery_detail_url(
                self.pending_order.id
            )
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

    def test_delivery_detail_returns_404_for_missing_order(self):
        response = self.client.get(
            self.delivery_detail_url(999999)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

    # =========================================================
    # DELIVERY STATUS FLOW
    # =========================================================

    def test_ready_order_can_move_to_out_for_delivery(self):
        response = self.client.patch(
            self.delivery_detail_url(self.order.id),
            {
                "status": Order.STATUS_OUT_FOR_DELIVERY,
                "rider": self.rider.id,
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

        self.assertEqual(
            self.order.rider_id,
            self.rider.id,
        )

    def test_out_for_delivery_can_move_to_delivered(self):
        response = self.client.patch(
            self.delivery_detail_url(
                self.out_for_delivery_order.id
            ),
            {
                "status": Order.STATUS_DELIVERED,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.out_for_delivery_order.refresh_from_db()

        self.assertEqual(
            self.out_for_delivery_order.status,
            Order.STATUS_DELIVERED,
        )

    def test_delivered_order_can_remain_delivered(self):
        response = self.client.patch(
            self.delivery_detail_url(
                self.delivered_order.id
            ),
            {
                "status": Order.STATUS_DELIVERED,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.delivered_order.refresh_from_db()

        self.assertEqual(
            self.delivered_order.status,
            Order.STATUS_DELIVERED,
        )

    def test_ready_order_cannot_move_directly_to_delivered(self):
        response = self.client.patch(
            self.delivery_detail_url(self.order.id),
            {
                "status": Order.STATUS_DELIVERED,
                "rider": self.rider.id,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.order.refresh_from_db()

        self.assertEqual(
            self.order.status,
            Order.STATUS_READY,
        )

    def test_out_for_delivery_cannot_move_back_to_ready(self):
        response = self.client.patch(
            self.delivery_detail_url(
                self.out_for_delivery_order.id
            ),
            {
                "status": Order.STATUS_READY,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.out_for_delivery_order.refresh_from_db()

        self.assertEqual(
            self.out_for_delivery_order.status,
            Order.STATUS_OUT_FOR_DELIVERY,
        )

    def test_delivered_order_cannot_move_back_to_out_for_delivery(
        self,
    ):
        response = self.client.patch(
            self.delivery_detail_url(
                self.delivered_order.id
            ),
            {
                "status": Order.STATUS_OUT_FOR_DELIVERY,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.delivered_order.refresh_from_db()

        self.assertEqual(
            self.delivered_order.status,
            Order.STATUS_DELIVERED,
        )

    # =========================================================
    # RIDER REQUIRED FOR DELIVERY
    # =========================================================

    def test_out_for_delivery_requires_rider(self):
        response = self.client.patch(
            self.delivery_detail_url(self.order.id),
            {
                "status": Order.STATUS_OUT_FOR_DELIVERY,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertIn(
            "rider",
            response.data,
        )

        self.order.refresh_from_db()

        self.assertEqual(
            self.order.status,
            Order.STATUS_READY,
        )

    def test_delivered_requires_rider(self):
        response = self.client.patch(
            self.delivery_detail_url(
                self.delivered_order.id
            ),
            {
                "status": Order.STATUS_DELIVERED,
                "rider": None,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertIn(
            "rider",
            response.data,
        )

    # =========================================================
    # RIDER ASSIGNMENT
    # =========================================================

    def test_admin_can_assign_rider_to_ready_order(self):
        response = self.client.patch(
            self.delivery_detail_url(self.order.id),
            {
                "rider": self.rider.id,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.order.refresh_from_db()

        self.assertEqual(
            self.order.rider_id,
            self.rider.id,
        )

    def test_assigning_rider_marks_rider_on_delivery(self):
        self.client.patch(
            self.delivery_detail_url(self.order.id),
            {
                "status": Order.STATUS_OUT_FOR_DELIVERY,
                "rider": self.rider.id,
            },
            format="json",
        )

        self.rider.refresh_from_db()

        self.assertEqual(
            self.rider.status,
            Rider.STATUS_ON_DELIVERY,
        )

    def test_rider_cannot_be_assigned_to_two_active_deliveries(
        self,
    ):
        response = self.client.patch(
            self.delivery_detail_url(self.order.id),
            {
                "status": Order.STATUS_OUT_FOR_DELIVERY,
                "rider": self.rider_two.id,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertIn(
            "rider",
            response.data,
        )

        self.order.refresh_from_db()

        self.assertIsNone(
            self.order.rider
        )

    def test_rider_can_be_assigned_after_previous_delivery_is_delivered(
        self,
    ):
        self.out_for_delivery_order.status = (
            Order.STATUS_DELIVERED
        )
        self.out_for_delivery_order.save()

        response = self.client.patch(
            self.delivery_detail_url(self.order.id),
            {
                "status": Order.STATUS_OUT_FOR_DELIVERY,
                "rider": self.rider_two.id,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.order.refresh_from_db()

        self.assertEqual(
            self.order.rider_id,
            self.rider_two.id,
        )

    # =========================================================
    # RIDER SYNCHRONIZATION
    # =========================================================

    def test_rider_becomes_available_after_delivery_is_completed(
        self,
    ):
        self.client.patch(
            self.delivery_detail_url(
                self.out_for_delivery_order.id
            ),
            {
                "status": Order.STATUS_DELIVERED,
            },
            format="json",
        )

        self.rider_two.refresh_from_db()

        self.assertEqual(
            self.rider_two.status,
            Rider.STATUS_AVAILABLE,
        )

    def test_old_rider_becomes_available_when_rider_is_reassigned(
        self,
    ):
        # Make rider_two available for the reassignment test.
        self.out_for_delivery_order.status = (
            Order.STATUS_DELIVERED
        )
        self.out_for_delivery_order.save()

        self.order.rider = self.rider
        self.order.status = Order.STATUS_OUT_FOR_DELIVERY
        self.order.save()

        self.rider.status = Rider.STATUS_ON_DELIVERY
        self.rider.save()

        response = self.client.patch(
            self.delivery_detail_url(self.order.id),
            {
                "rider": self.rider_two.id,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.order.refresh_from_db()
        self.rider.refresh_from_db()
        self.rider_two.refresh_from_db()

        self.assertEqual(
            self.order.rider_id,
            self.rider_two.id,
        )

        self.assertEqual(
            self.rider.status,
            Rider.STATUS_AVAILABLE,
        )

        self.assertEqual(
            self.rider_two.status,
            Rider.STATUS_ON_DELIVERY,
        )

    # =========================================================
    # RIDER LIST AUTHENTICATION
    # =========================================================

    def test_rider_list_requires_admin_authentication(self):
        self.client.credentials()

        response = self.client.get(
            self.rider_list_url()
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_rider_detail_requires_admin_authentication(self):
        self.client.credentials()

        response = self.client.get(
            self.rider_detail_url(self.rider.id)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    # =========================================================
    # RIDER LIST
    # =========================================================

    def test_admin_can_list_riders(self):
        response = self.client.get(
            self.rider_list_url()
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            len(response.data),
            2,
        )

    def test_rider_list_contains_expected_fields(self):
        response = self.client.get(
            self.rider_list_url()
        )

        rider = response.data[0]

        expected_fields = {
            "id",
            "name",
            "phone",
            "vehicle",
            "vehicle_number",
            "status",
            "is_active",
            "deliveries",
            "joined_date",
            "created_at",
            "updated_at",
        }

        self.assertEqual(
            set(rider.keys()),
            expected_fields,
        )

    def test_rider_list_returns_delivery_count(self):
        response = self.client.get(
            self.rider_list_url()
        )

        riders = {
            item["name"]: item
            for item in response.data
        }

        self.assertEqual(
            riders["Hajksdd"]["deliveries"],
            2,
        )

        self.assertEqual(
            riders["Waleed"]["deliveries"],
            0,
        )

    def test_rider_list_can_filter_by_status(self):
        self.rider.status = Rider.STATUS_OFFLINE
        self.rider.save()

        response = self.client.get(
            self.rider_list_url(),
            {
                "status": Rider.STATUS_OFFLINE,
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
            response.data[0]["name"],
            "Waleed",
        )

    def test_rider_list_can_filter_by_active_status(self):
        self.rider.is_active = False
        self.rider.save()

        response = self.client.get(
            self.rider_list_url(),
            {
                "is_active": "false",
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
            response.data[0]["name"],
            "Waleed",
        )

    def test_rider_list_can_filter_active_true(self):
        self.rider.is_active = False
        self.rider.save()

        response = self.client.get(
            self.rider_list_url(),
            {
                "is_active": "true",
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
            response.data[0]["name"],
            "Hajksdd",
        )

    def test_rider_list_can_search_by_name(self):
        response = self.client.get(
            self.rider_list_url(),
            {
                "search": "Waleed",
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
            response.data[0]["name"],
            "Waleed",
        )

    def test_rider_list_can_search_by_phone(self):
        response = self.client.get(
            self.rider_list_url(),
            {
                "search": "03209933210",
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
            response.data[0]["phone"],
            "03209933210",
        )

    # =========================================================
    # RIDER CREATE
    # =========================================================

    def test_admin_can_create_rider(self):
        response = self.client.post(
            self.rider_list_url(),
            {
                "name": "New Rider",
                "phone": "03441234567",
                "vehicle": Rider.VEHICLE_BIKE,
                "vehicle_number": "CCC-123",
                "status": Rider.STATUS_AVAILABLE,
                "is_active": True,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        self.assertTrue(
            Rider.objects.filter(
                phone="03441234567"
            ).exists()
        )

    def test_new_rider_defaults_to_available(self):
        response = self.client.post(
            self.rider_list_url(),
            {
                "name": "Default Rider",
                "phone": "03441234568",
                "vehicle": Rider.VEHICLE_BIKE,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        self.assertEqual(
            response.data["status"],
            Rider.STATUS_AVAILABLE,
        )

    def test_new_rider_can_be_created_offline(self):
        response = self.client.post(
            self.rider_list_url(),
            {
                "name": "Offline Rider",
                "phone": "03441234569",
                "vehicle": Rider.VEHICLE_CAR,
                "status": Rider.STATUS_OFFLINE,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        self.assertEqual(
            response.data["status"],
            Rider.STATUS_OFFLINE,
        )

    def test_new_rider_cannot_be_created_on_delivery(self):
        response = self.client.post(
            self.rider_list_url(),
            {
                "name": "Invalid Rider",
                "phone": "03441234570",
                "vehicle": Rider.VEHICLE_BIKE,
                "status": Rider.STATUS_ON_DELIVERY,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertIn(
            "status",
            response.data,
        )

    def test_rider_phone_must_be_unique(self):
        response = self.client.post(
            self.rider_list_url(),
            {
                "name": "Duplicate Phone",
                "phone": self.rider.phone,
                "vehicle": Rider.VEHICLE_BIKE,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

    # =========================================================
    # RIDER DETAIL
    # =========================================================

    def test_admin_can_retrieve_rider(self):
        response = self.client.get(
            self.rider_detail_url(self.rider.id)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["name"],
            "Waleed",
        )

    def test_rider_detail_returns_404_for_missing_rider(self):
        response = self.client.get(
            self.rider_detail_url(999999)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

    def test_admin_can_update_rider(self):
        response = self.client.patch(
            self.rider_detail_url(self.rider.id),
            {
                "name": "Waleed Updated",
                "vehicle": Rider.VEHICLE_CAR,
                "vehicle_number": "NEW-123",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.rider.refresh_from_db()

        self.assertEqual(
            self.rider.name,
            "Waleed Updated",
        )

        self.assertEqual(
            self.rider.vehicle,
            Rider.VEHICLE_CAR,
        )

        self.assertEqual(
            self.rider.vehicle_number,
            "NEW-123",
        )

    def test_rider_without_active_delivery_cannot_be_set_on_delivery(
        self,
    ):
        response = self.client.patch(
            self.rider_detail_url(self.rider.id),
            {
                "status": Rider.STATUS_ON_DELIVERY,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.rider.refresh_from_db()

        self.assertEqual(
            self.rider.status,
            Rider.STATUS_AVAILABLE,
        )

    def test_rider_with_active_delivery_must_remain_on_delivery(
        self,
    ):
        active_order = self.create_order(
            order_number="PP-ACTIVE-RIDER-001",
            status=Order.STATUS_OUT_FOR_DELIVERY,
            rider=self.rider,
        )

        self.rider.status = Rider.STATUS_ON_DELIVERY
        self.rider.save()

        response = self.client.patch(
            self.rider_detail_url(self.rider.id),
            {
                "status": Rider.STATUS_OFFLINE,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.rider.refresh_from_db()

        self.assertEqual(
            self.rider.status,
            Rider.STATUS_ON_DELIVERY,
        )

        active_order.delete()

    def test_rider_with_active_delivery_can_be_updated_while_remaining_on_delivery(
        self,
    ):
        self.create_order(
            order_number="PP-ACTIVE-RIDER-002",
            status=Order.STATUS_OUT_FOR_DELIVERY,
            rider=self.rider,
        )

        self.rider.status = Rider.STATUS_ON_DELIVERY
        self.rider.save()

        response = self.client.patch(
            self.rider_detail_url(self.rider.id),
            {
                "name": "Waleed Active",
                "status": Rider.STATUS_ON_DELIVERY,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.rider.refresh_from_db()

        self.assertEqual(
            self.rider.name,
            "Waleed Active",
        )

        self.assertEqual(
            self.rider.status,
            Rider.STATUS_ON_DELIVERY,
        )

    # =========================================================
    # RIDER DELETE
    # =========================================================

    def test_admin_can_delete_rider_without_active_delivery(self):
        rider_id = self.rider.id

        response = self.client.delete(
            self.rider_detail_url(rider_id)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_204_NO_CONTENT,
        )

        self.assertFalse(
            Rider.objects.filter(
                id=rider_id
            ).exists()
        )

    def test_rider_with_active_delivery_cannot_be_deleted(self):
        self.create_order(
            order_number="PP-ACTIVE-RIDER-003",
            status=Order.STATUS_OUT_FOR_DELIVERY,
            rider=self.rider,
        )

        response = self.client.delete(
            self.rider_detail_url(self.rider.id)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertIn(
            "detail",
            response.data,
        )

        self.assertTrue(
            Rider.objects.filter(
                id=self.rider.id
            ).exists()
        )

    # =========================================================
    # RIDER DELIVERY COUNT
    # =========================================================

    def test_rider_delivery_count_includes_out_for_delivery_and_delivered(
        self,
    ):
        rider = Rider.objects.create(
            name="Count Rider",
            phone="03441234571",
            vehicle=Rider.VEHICLE_BIKE,
            status=Rider.STATUS_AVAILABLE,
        )

        self.create_order(
            order_number="PP-COUNT-001",
            status=Order.STATUS_OUT_FOR_DELIVERY,
            rider=rider,
        )

        self.create_order(
            order_number="PP-COUNT-002",
            status=Order.STATUS_DELIVERED,
            rider=rider,
        )

        self.create_order(
            order_number="PP-COUNT-003",
            status=Order.STATUS_READY,
            rider=rider,
        )

        response = self.client.get(
            self.rider_detail_url(rider.id)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["deliveries"],
            2,
        )

    # =========================================================
    # RIDER VEHICLES
    # =========================================================

    def test_rider_supports_bike_vehicle(self):
        response = self.client.patch(
            self.rider_detail_url(self.rider.id),
            {
                "vehicle": Rider.VEHICLE_BIKE,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.rider.refresh_from_db()

        self.assertEqual(
            self.rider.vehicle,
            Rider.VEHICLE_BIKE,
        )

    def test_rider_supports_car_vehicle(self):
        response = self.client.patch(
            self.rider_detail_url(self.rider.id),
            {
                "vehicle": Rider.VEHICLE_CAR,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.rider.refresh_from_db()

        self.assertEqual(
            self.rider.vehicle,
            Rider.VEHICLE_CAR,
        )

    def test_rider_supports_van_vehicle(self):
        response = self.client.patch(
            self.rider_detail_url(self.rider.id),
            {
                "vehicle": Rider.VEHICLE_VAN,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.rider.refresh_from_db()

        self.assertEqual(
            self.rider.vehicle,
            Rider.VEHICLE_VAN,
        )

    # =========================================================
    # RIDER READ-ONLY FIELDS
    # =========================================================

    def test_rider_id_is_read_only(self):
        original_id = self.rider.id

        response = self.client.patch(
            self.rider_detail_url(self.rider.id),
            {
                "id": 9999,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.rider.refresh_from_db()

        self.assertEqual(
            self.rider.id,
            original_id,
        )

    def test_rider_deliveries_is_read_only(self):
        response = self.client.patch(
            self.rider_detail_url(self.rider.id),
            {
                "deliveries": 999,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["deliveries"],
            0,
        )

    def test_rider_joined_date_is_read_only(self):
        original_created_at = self.rider.created_at

        response = self.client.patch(
            self.rider_detail_url(self.rider.id),
            {
                "joined_date": "2020-01-01T00:00:00Z",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.rider.refresh_from_db()

        self.assertEqual(
            self.rider.created_at,
            original_created_at,
        )