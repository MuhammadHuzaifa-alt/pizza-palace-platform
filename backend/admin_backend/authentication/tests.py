from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import AdminUser
from .views import create_admin_tokens


class AdminAuthenticationTests(APITestCase):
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

        self.manager = AdminUser.objects.create(
            email="manager@test.com",
            name="Test Manager",
            role=AdminUser.ROLE_MANAGER,
            is_active=True,
        )
        self.manager.set_password("ManagerPassword123!")
        self.manager.save()

        self.staff = AdminUser.objects.create(
            email="staff@test.com",
            name="Test Staff",
            role=AdminUser.ROLE_STAFF,
            is_active=True,
        )
        self.staff.set_password("StaffPassword123!")
        self.staff.save()

        self.login_url = "/api/admin/auth/login/"
        self.refresh_url = "/api/admin/auth/refresh/"
        self.me_url = "/api/admin/auth/me/"
        self.logout_url = "/api/admin/auth/logout/"

    # ---------------------------------------------------------
    # LOGIN
    # ---------------------------------------------------------

    def test_admin_can_login_with_valid_credentials(self):
        response = self.client.post(
            self.login_url,
            {
                "email": "admin@test.com",
                "password": self.password,
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(
            response.data["message"],
            "Admin login successful.",
        )

        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)
        self.assertIn("admin", response.data)

    def test_admin_login_returns_correct_admin_data(self):
        response = self.client.post(
            self.login_url,
            {
                "email": "admin@test.com",
                "password": self.password,
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        admin_data = response.data["admin"]

        self.assertEqual(
            admin_data["id"],
            self.admin.id,
        )
        self.assertEqual(
            admin_data["email"],
            "admin@test.com",
        )
        self.assertEqual(
            admin_data["name"],
            "Test Admin",
        )
        self.assertEqual(
            admin_data["role"],
            AdminUser.ROLE_ADMIN,
        )
        self.assertTrue(admin_data["is_active"])

    def test_admin_login_accepts_uppercase_email(self):
        response = self.client.post(
            self.login_url,
            {
                "email": "ADMIN@TEST.COM",
                "password": self.password,
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data)

    def test_admin_login_rejects_wrong_password(self):
        response = self.client.post(
            self.login_url,
            {
                "email": "admin@test.com",
                "password": "WrongPassword123!",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )
        self.assertEqual(
            response.data["detail"][0],
            "Invalid email or password.",
        )

    def test_admin_login_rejects_unknown_email(self):
        response = self.client.post(
            self.login_url,
            {
                "email": "unknown@test.com",
                "password": self.password,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )
        self.assertEqual(
            response.data["detail"][0],
            "Invalid email or password.",
        )

    def test_admin_login_rejects_inactive_admin(self):
        self.admin.is_active = False
        self.admin.save()

        response = self.client.post(
            self.login_url,
            {
                "email": "admin@test.com",
                "password": self.password,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )
        self.assertEqual(
            response.data["detail"][0],
            "This admin account is inactive.",
        )

    def test_admin_login_requires_email(self):
        response = self.client.post(
            self.login_url,
            {
                "password": self.password,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )
        self.assertIn("email", response.data)

    def test_admin_login_requires_password(self):
        response = self.client.post(
            self.login_url,
            {
                "email": "admin@test.com",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )
        self.assertIn("password", response.data)

    def test_admin_login_rejects_invalid_email_format(self):
        response = self.client.post(
            self.login_url,
            {
                "email": "not-an-email",
                "password": self.password,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

    # ---------------------------------------------------------
    # TOKEN CREATION
    # ---------------------------------------------------------

    def test_create_admin_tokens_contains_access_and_refresh(self):
        tokens = create_admin_tokens(self.admin)

        self.assertIn("access", tokens)
        self.assertIn("refresh", tokens)

        self.assertTrue(tokens["access"])
        self.assertTrue(tokens["refresh"])

    # ---------------------------------------------------------
    # REFRESH
    # ---------------------------------------------------------

    def test_admin_can_refresh_access_token(self):
        tokens = create_admin_tokens(self.admin)

        response = self.client.post(
            self.refresh_url,
            {
                "refresh": tokens["refresh"],
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertIn("access", response.data)
        self.assertIn("admin", response.data)

        self.assertTrue(response.data["access"])

    def test_refresh_returns_correct_admin_data(self):
        tokens = create_admin_tokens(self.admin)

        response = self.client.post(
            self.refresh_url,
            {
                "refresh": tokens["refresh"],
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["admin"]["id"],
            self.admin.id,
        )
        self.assertEqual(
            response.data["admin"]["email"],
            self.admin.email,
        )
        self.assertEqual(
            response.data["admin"]["role"],
            self.admin.role,
        )

    def test_refresh_requires_refresh_token(self):
        response = self.client.post(
            self.refresh_url,
            {},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )
        self.assertEqual(
            response.data["detail"],
            "Refresh token is required.",
        )

    def test_refresh_rejects_invalid_token(self):
        response = self.client.post(
            self.refresh_url,
            {
                "refresh": "invalid-refresh-token",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )
        self.assertEqual(
            response.data["detail"],
            "Invalid or expired refresh token.",
        )

    def test_refresh_rejects_token_without_admin_id(self):
        from rest_framework_simplejwt.tokens import RefreshToken

        refresh = RefreshToken()

        response = self.client.post(
            self.refresh_url,
            {
                "refresh": str(refresh),
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )
        self.assertEqual(
            response.data["detail"],
            "Invalid or expired refresh token.",
        )

    def test_refresh_rejects_inactive_admin(self):
        tokens = create_admin_tokens(self.admin)

        self.admin.is_active = False
        self.admin.save()

        response = self.client.post(
            self.refresh_url,
            {
                "refresh": tokens["refresh"],
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )
        self.assertEqual(
            response.data["detail"],
            "Admin account does not exist or is inactive.",
        )

    # ---------------------------------------------------------
    # ME
    # ---------------------------------------------------------

    def test_admin_can_access_me_with_valid_access_token(self):
        tokens = create_admin_tokens(self.admin)

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {tokens['access']}"
        )

        response = self.client.get(self.me_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertIn("admin", response.data)

    def test_me_returns_authenticated_admin(self):
        tokens = create_admin_tokens(self.admin)

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {tokens['access']}"
        )

        response = self.client.get(self.me_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["admin"]["id"],
            self.admin.id,
        )
        self.assertEqual(
            response.data["admin"]["email"],
            self.admin.email,
        )
        self.assertEqual(
            response.data["admin"]["name"],
            self.admin.name,
        )
        self.assertEqual(
            response.data["admin"]["role"],
            self.admin.role,
        )

    def test_me_requires_authentication(self):
        response = self.client.get(self.me_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_me_rejects_invalid_access_token(self):
        self.client.credentials(
            HTTP_AUTHORIZATION="Bearer invalid-access-token"
        )

        response = self.client.get(self.me_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_me_rejects_inactive_admin_after_token_creation(self):
        tokens = create_admin_tokens(self.admin)

        self.admin.is_active = False
        self.admin.save()

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {tokens['access']}"
        )

        response = self.client.get(self.me_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    # ---------------------------------------------------------
    # LOGOUT
    # ---------------------------------------------------------

    def test_admin_can_logout_with_valid_token(self):
        tokens = create_admin_tokens(self.admin)

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {tokens['access']}"
        )

        response = self.client.post(
            self.logout_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["message"],
            "Admin logout successful. Remove the JWT tokens on the client.",
        )

    def test_logout_requires_authentication(self):
        response = self.client.post(
            self.logout_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    # ---------------------------------------------------------
    # ROLES
    # ---------------------------------------------------------

    def test_admin_role_is_stored_correctly(self):
        self.assertEqual(
            self.admin.role,
            AdminUser.ROLE_ADMIN,
        )

    def test_manager_role_is_stored_correctly(self):
        self.assertEqual(
            self.manager.role,
            AdminUser.ROLE_MANAGER,
        )

    def test_staff_role_is_stored_correctly(self):
        self.assertEqual(
            self.staff.role,
            AdminUser.ROLE_STAFF,
        )

    # ---------------------------------------------------------
    # PASSWORD SECURITY
    # ---------------------------------------------------------

    def test_password_is_hashed(self):
        self.assertNotEqual(
            self.admin.password,
            self.password,
        )

    def test_password_can_be_verified(self):
        self.assertTrue(
            self.admin.check_password(self.password)
        )

    def test_wrong_password_fails_verification(self):
        self.assertFalse(
            self.admin.check_password(
                "WrongPassword123!"
            )
        )