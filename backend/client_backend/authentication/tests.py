from rest_framework import status
from rest_framework.test import APITestCase

from .models import Customer


class CustomerAuthenticationTests(APITestCase):
    register_url = "/api/client/auth/register/"
    login_url = "/api/client/auth/login/"
    me_url = "/api/client/auth/me/"
    refresh_url = "/api/client/auth/token/refresh/"
    profile_url = "/api/client/auth/profile/"

    def setUp(self):
        self.customer_data = {
            "email": "customer@test.com",
            "password": "TestPassword123!",
            "first_name": "Muhammad",
            "last_name": "Huzaifa",
            "phone": "03001234567",
        }

    def register_customer(self):
        return self.client.post(
            self.register_url,
            self.customer_data,
            format="json",
        )

    def login_customer(self):
        return self.client.post(
            self.login_url,
            {
                "email": self.customer_data["email"],
                "password": self.customer_data["password"],
            },
            format="json",
        )

    def authenticate_customer(self):
        response = self.login_customer()

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {response.data['access']}"
        )

        return response

    def test_customer_registration(self):
        response = self.register_customer()

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        self.assertTrue(
            Customer.objects.filter(
                email=self.customer_data["email"]
            ).exists()
        )

    def test_duplicate_registration(self):
        self.register_customer()

        response = self.register_customer()

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

    def test_customer_login(self):
        self.register_customer()

        response = self.login_customer()

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)

    def test_customer_login_wrong_password(self):
        self.register_customer()

        response = self.client.post(
            self.login_url,
            {
                "email": self.customer_data["email"],
                "password": "WrongPassword123!",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_customer_login_unknown_email(self):
        response = self.client.post(
            self.login_url,
            {
                "email": "unknown@test.com",
                "password": "TestPassword123!",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_me_unauthenticated(self):
        response = self.client.get(self.me_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_me_authenticated(self):
        self.register_customer()
        self.authenticate_customer()

        response = self.client.get(self.me_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["email"],
            self.customer_data["email"],
        )

    def test_token_refresh(self):
        self.register_customer()

        login_response = self.login_customer()

        response = self.client.post(
            self.refresh_url,
            {
                "refresh": login_response.data["refresh"],
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertIn("access", response.data)

    def test_customer_profile_unauthenticated(self):
        response = self.client.patch(
            self.profile_url,
            {
                "first_name": "Updated",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_customer_profile_update(self):
        self.register_customer()
        self.authenticate_customer()

        response = self.client.patch(
            self.profile_url,
            {
                "first_name": "Updated",
                "last_name": "Customer",
                "phone": "03111234567",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["first_name"],
            "Updated",
        )

        self.assertEqual(
            response.data["last_name"],
            "Customer",
        )

        self.assertEqual(
            response.data["phone"],
            "03111234567",
        )

    def test_profile_update_reflected_in_me(self):
        self.register_customer()
        self.authenticate_customer()

        update_response = self.client.patch(
            self.profile_url,
            {
                "first_name": "Updated",
                "last_name": "Customer",
            },
            format="json",
        )

        self.assertEqual(
            update_response.status_code,
            status.HTTP_200_OK,
        )

        me_response = self.client.get(self.me_url)

        self.assertEqual(
            me_response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            me_response.data["first_name"],
            "Updated",
        )

        self.assertEqual(
            me_response.data["last_name"],
            "Customer",
        )