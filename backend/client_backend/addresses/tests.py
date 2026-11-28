from rest_framework import status
from rest_framework.test import APITestCase

from client_backend.authentication.models import Customer

from .models import Address


class AddressTests(APITestCase):
    address_url = "/api/client/addresses/"

    def setUp(self):
        self.customer_data = {
            "email": "customer@test.com",
            "password": "TestPassword123!",
            "first_name": "Muhammad",
            "last_name": "Huzaifa",
            "phone": "03001234567",
        }

        self.customer = Customer.objects.create_user(
            email=self.customer_data["email"],
            password=self.customer_data["password"],
            first_name=self.customer_data["first_name"],
            last_name=self.customer_data["last_name"],
            phone=self.customer_data["phone"],
        )

        self.other_customer = Customer.objects.create_user(
            email="other@test.com",
            password="TestPassword123!",
            first_name="Other",
            last_name="Customer",
            phone="03111234567",
        )

        self.address_data = {
            "label": "Home",
            "full_name": "Muhammad Huzaifa",
            "phone": "03001234567",
            "address_line": "House 123, Main Street",
            "area": "Warsak Road",
            "city": "Peshawar",
            "postal_code": "25000",
            "delivery_instructions": "Call before delivery",
            "is_default": True,
        }

    def authenticate_customer(self):
        response = self.client.post(
            "/api/client/auth/login/",
            {
                "email": self.customer_data["email"],
                "password": self.customer_data["password"],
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

    def test_address_list_requires_authentication(self):
        response = self.client.get(self.address_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_address_create_requires_authentication(self):
        response = self.client.post(
            self.address_url,
            self.address_data,
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_address_create(self):
        self.authenticate_customer()

        response = self.client.post(
            self.address_url,
            self.address_data,
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        self.assertEqual(
            response.data["label"],
            "Home",
        )

        self.assertEqual(
            response.data["city"],
            "Peshawar",
        )

        self.assertTrue(
            response.data["is_default"]
        )

        self.assertTrue(
            Address.objects.filter(
                customer=self.customer,
                address_line="House 123, Main Street",
            ).exists()
        )

    def test_address_list_returns_only_current_customer_addresses(self):
        customer_address = Address.objects.create(
            customer=self.customer,
            label="Home",
            full_name="Muhammad Huzaifa",
            phone="03001234567",
            address_line="Customer House",
            area="Warsak Road",
            city="Peshawar",
            postal_code="25000",
            is_default=True,
        )

        Address.objects.create(
            customer=self.other_customer,
            label="Home",
            full_name="Other Customer",
            phone="03111234567",
            address_line="Other House",
            area="Hayatabad",
            city="Peshawar",
            postal_code="25000",
            is_default=True,
        )

        self.authenticate_customer()

        response = self.client.get(
            self.address_url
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
            customer_address.id,
        )

    def test_address_detail(self):
        address = Address.objects.create(
            customer=self.customer,
            label="Home",
            full_name="Muhammad Huzaifa",
            phone="03001234567",
            address_line="Customer House",
            area="Warsak Road",
            city="Peshawar",
            postal_code="25000",
            is_default=True,
        )

        self.authenticate_customer()

        response = self.client.get(
            f"{self.address_url}{address.id}/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["id"],
            address.id,
        )

        self.assertEqual(
            response.data["address_line"],
            "Customer House",
        )

    def test_address_update(self):
        address = Address.objects.create(
            customer=self.customer,
            label="Home",
            full_name="Muhammad Huzaifa",
            phone="03001234567",
            address_line="Old Address",
            area="Old Area",
            city="Peshawar",
            postal_code="25000",
            is_default=True,
        )

        self.authenticate_customer()

        response = self.client.patch(
            f"{self.address_url}{address.id}/",
            {
                "address_line": "Updated Address",
                "area": "Updated Area",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        address.refresh_from_db()

        self.assertEqual(
            address.address_line,
            "Updated Address",
        )

        self.assertEqual(
            address.area,
            "Updated Area",
        )

    def test_address_delete(self):
        address = Address.objects.create(
            customer=self.customer,
            label="Home",
            full_name="Muhammad Huzaifa",
            phone="03001234567",
            address_line="Delete Me",
            area="Warsak Road",
            city="Peshawar",
            postal_code="25000",
            is_default=True,
        )

        self.authenticate_customer()

        response = self.client.delete(
            f"{self.address_url}{address.id}/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_204_NO_CONTENT,
        )

        self.assertFalse(
            Address.objects.filter(
                id=address.id
            ).exists()
        )

    def test_customer_cannot_access_other_customer_address(self):
        other_address = Address.objects.create(
            customer=self.other_customer,
            label="Home",
            full_name="Other Customer",
            phone="03111234567",
            address_line="Other Customer House",
            area="Hayatabad",
            city="Peshawar",
            postal_code="25000",
            is_default=True,
        )

        self.authenticate_customer()

        response = self.client.get(
            f"{self.address_url}{other_address.id}/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

    def test_customer_cannot_update_other_customer_address(self):
        other_address = Address.objects.create(
            customer=self.other_customer,
            label="Home",
            full_name="Other Customer",
            phone="03111234567",
            address_line="Other Customer House",
            area="Hayatabad",
            city="Peshawar",
            postal_code="25000",
            is_default=True,
        )

        self.authenticate_customer()

        response = self.client.patch(
            f"{self.address_url}{other_address.id}/",
            {
                "address_line": "Unauthorized Update",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

        other_address.refresh_from_db()

        self.assertEqual(
            other_address.address_line,
            "Other Customer House",
        )

    def test_customer_cannot_delete_other_customer_address(self):
        other_address = Address.objects.create(
            customer=self.other_customer,
            label="Home",
            full_name="Other Customer",
            phone="03111234567",
            address_line="Other Customer House",
            area="Hayatabad",
            city="Peshawar",
            postal_code="25000",
            is_default=True,
        )

        self.authenticate_customer()

        response = self.client.delete(
            f"{self.address_url}{other_address.id}/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

        self.assertTrue(
            Address.objects.filter(
                id=other_address.id
            ).exists()
        )

    def test_setting_new_default_address_removes_previous_default(self):
        first_address = Address.objects.create(
            customer=self.customer,
            label="Home",
            full_name="Muhammad Huzaifa",
            phone="03001234567",
            address_line="First Address",
            area="Warsak Road",
            city="Peshawar",
            postal_code="25000",
            is_default=True,
        )

        second_address = Address.objects.create(
            customer=self.customer,
            label="Office",
            full_name="Muhammad Huzaifa",
            phone="03001234567",
            address_line="Second Address",
            area="University Road",
            city="Peshawar",
            postal_code="25000",
            is_default=False,
        )

        self.authenticate_customer()

        response = self.client.patch(
            f"{self.address_url}{second_address.id}/",
            {
                "is_default": True,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        first_address.refresh_from_db()
        second_address.refresh_from_db()

        self.assertFalse(
            first_address.is_default
        )

        self.assertTrue(
            second_address.is_default
        )

    def test_customer_can_have_multiple_addresses(self):
        self.authenticate_customer()

        first_response = self.client.post(
            self.address_url,
            {
                **self.address_data,
                "label": "Home",
                "address_line": "Home Address",
            },
            format="json",
        )

        second_response = self.client.post(
            self.address_url,
            {
                **self.address_data,
                "label": "Office",
                "address_line": "Office Address",
                "is_default": False,
            },
            format="json",
        )

        self.assertEqual(
            first_response.status_code,
            status.HTTP_201_CREATED,
        )

        self.assertEqual(
            second_response.status_code,
            status.HTTP_201_CREATED,
        )

        self.assertEqual(
            Address.objects.filter(
                customer=self.customer
            ).count(),
            2,
        )