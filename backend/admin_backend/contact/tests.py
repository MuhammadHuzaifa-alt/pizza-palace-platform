from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from admin_backend.authentication.models import AdminUser
from client_backend.contact.models import ContactMessage


class AdminContactMessageAPITestCase(APITestCase):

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

        cls.message_one = ContactMessage.objects.create(
            name="Muhammad Huzaifa",
            email="huzaifa@example.com",
            phone="03001234567",
            subject="Website Inquiry",
            message="I want information about the restaurant website.",
            is_read=False,
        )

        cls.message_two = ContactMessage.objects.create(
            name="Ali Khan",
            email="ali@example.com",
            phone="03009876543",
            subject="Menu Question",
            message="Can you send me the latest menu?",
            is_read=True,
        )

        cls.message_three = ContactMessage.objects.create(
            name="Sara Ahmed",
            email="sara@example.com",
            phone="03111234567",
            subject="Delivery",
            message="I want to know about delivery areas.",
            is_read=False,
        )

    def setUp(self):
        self.client.force_authenticate(user=None)

        response = self.client.post(
            reverse("admin-login"),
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

    # ============================================================
    # URL HELPERS
    # ============================================================

    def list_url(self):
        return reverse(
            "admin-contact-message-list"
        )

    def detail_url(self, pk):
        return reverse(
            "admin-contact-message-detail",
            kwargs={"pk": pk},
        )

    def read_status_url(self, pk):
        return reverse(
            "admin-contact-message-read-status",
            kwargs={"pk": pk},
        )

    # ============================================================
    # AUTHENTICATION
    # ============================================================

    def test_contact_list_requires_admin_authentication(self):
        self.client.credentials()

        response = self.client.get(
            self.list_url()
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_contact_detail_requires_admin_authentication(self):
        self.client.credentials()

        response = self.client.get(
            self.detail_url(self.message_one.id)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_read_status_requires_admin_authentication(self):
        self.client.credentials()

        response = self.client.patch(
            self.read_status_url(
                self.message_one.id
            ),
            {
                "is_read": True,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    # ============================================================
    # LIST
    # ============================================================

    def test_admin_can_list_contact_messages(self):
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

    def test_contact_messages_are_ordered_newest_first(self):
        response = self.client.get(
            self.list_url()
        )

        created_dates = [
            item["created_at"]
            for item in response.data
        ]

        self.assertEqual(
            created_dates,
            sorted(
                created_dates,
                reverse=True,
            ),
        )

    def test_list_returns_expected_fields(self):
        response = self.client.get(
            self.list_url()
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        item = response.data[0]

        expected_fields = {
            "id",
            "name",
            "email",
            "phone",
            "subject",
            "message",
            "is_read",
            "created_at",
        }

        self.assertEqual(
            set(item.keys()),
            expected_fields,
        )

    # ============================================================
    # DETAIL
    # ============================================================

    def test_admin_can_retrieve_contact_message(self):
        response = self.client.get(
            self.detail_url(
                self.message_one.id
            )
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["id"],
            self.message_one.id,
        )

        self.assertEqual(
            response.data["name"],
            "Muhammad Huzaifa",
        )

        self.assertEqual(
            response.data["email"],
            "huzaifa@example.com",
        )

        self.assertEqual(
            response.data["subject"],
            "Website Inquiry",
        )

    def test_unknown_contact_message_returns_404(self):
        response = self.client.get(
            self.detail_url(999999)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

    # ============================================================
    # SEARCH
    # ============================================================

    def test_search_by_name(self):
        response = self.client.get(
            self.list_url(),
            {
                "search": "Muhammad",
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
            "Muhammad Huzaifa",
        )

    def test_search_by_email(self):
        response = self.client.get(
            self.list_url(),
            {
                "search": "ali@example.com",
            },
        )

        self.assertEqual(
            len(response.data),
            1,
        )

        self.assertEqual(
            response.data[0]["email"],
            "ali@example.com",
        )

    def test_search_by_subject(self):
        response = self.client.get(
            self.list_url(),
            {
                "search": "Delivery",
            },
        )

        self.assertEqual(
            len(response.data),
            1,
        )

        self.assertEqual(
            response.data[0]["subject"],
            "Delivery",
        )

    def test_search_by_message(self):
        response = self.client.get(
            self.list_url(),
            {
                "search": "latest menu",
            },
        )

        self.assertEqual(
            len(response.data),
            1,
        )

        self.assertEqual(
            response.data[0]["name"],
            "Ali Khan",
        )

    def test_search_is_case_insensitive(self):
        response = self.client.get(
            self.list_url(),
            {
                "search": "MUHAMMAD",
            },
        )

        self.assertEqual(
            len(response.data),
            1,
        )

        self.assertEqual(
            response.data[0]["name"],
            "Muhammad Huzaifa",
        )

    def test_search_can_match_multiple_messages(self):
        ContactMessage.objects.create(
            name="Muhammad Ali",
            email="another@example.com",
            phone="03005555555",
            subject="General",
            message="General question.",
            is_read=False,
        )

        response = self.client.get(
            self.list_url(),
            {
                "search": "Muhammad",
            },
        )

        self.assertEqual(
            len(response.data),
            2,
        )

    def test_unknown_search_returns_empty_list(self):
        response = self.client.get(
            self.list_url(),
            {
                "search": "does-not-exist",
            },
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data,
            [],
        )

    def test_search_strips_whitespace(self):
        response = self.client.get(
            self.list_url(),
            {
                "search": "  Muhammad  ",
            },
        )

        self.assertEqual(
            len(response.data),
            1,
        )

    # ============================================================
    # READ FILTER
    # ============================================================

    def test_filter_unread_messages(self):
        response = self.client.get(
            self.list_url(),
            {
                "is_read": "false",
            },
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            len(response.data),
            2,
        )

        for item in response.data:
            self.assertFalse(
                item["is_read"]
            )

    def test_filter_read_messages(self):
        response = self.client.get(
            self.list_url(),
            {
                "is_read": "true",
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

        self.assertTrue(
            response.data[0]["is_read"]
        )

    def test_invalid_is_read_filter_is_ignored(self):
        response = self.client.get(
            self.list_url(),
            {
                "is_read": "invalid",
            },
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

    def test_search_and_read_filter_work_together(self):
        response = self.client.get(
            self.list_url(),
            {
                "search": "Delivery",
                "is_read": "false",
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
            response.data[0]["subject"],
            "Delivery",
        )

        self.assertFalse(
            response.data[0]["is_read"]
        )

    def test_search_and_read_filter_can_return_empty(self):
        response = self.client.get(
            self.list_url(),
            {
                "search": "Website",
                "is_read": "true",
            },
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data,
            [],
        )

    # ============================================================
    # READ STATUS UPDATE
    # ============================================================

    def test_admin_can_mark_message_as_read(self):
        self.assertFalse(
            self.message_one.is_read
        )

        response = self.client.patch(
            self.read_status_url(
                self.message_one.id
            ),
            {
                "is_read": True,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.message_one.refresh_from_db()

        self.assertTrue(
            self.message_one.is_read
        )

        self.assertTrue(
            response.data["is_read"]
        )

    def test_admin_can_mark_message_as_unread(self):
        self.assertTrue(
            self.message_two.is_read
        )

        response = self.client.patch(
            self.read_status_url(
                self.message_two.id
            ),
            {
                "is_read": False,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.message_two.refresh_from_db()

        self.assertFalse(
            self.message_two.is_read
        )

        self.assertFalse(
            response.data["is_read"]
        )

    def test_read_status_requires_boolean(self):
        response = self.client.patch(
            self.read_status_url(
                self.message_one.id
            ),
            {
                "is_read": "true",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.message_one.refresh_from_db()

        self.assertFalse(
            self.message_one.is_read
        )

    def test_read_status_rejects_integer(self):
        response = self.client.patch(
            self.read_status_url(
                self.message_one.id
            ),
            {
                "is_read": 1,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

    def test_read_status_requires_is_read_field(self):
        response = self.client.patch(
            self.read_status_url(
                self.message_one.id
            ),
            {},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

    def test_read_status_unknown_message_returns_404(self):
        response = self.client.patch(
            self.read_status_url(999999),
            {
                "is_read": True,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

    # ============================================================
    # DELETE
    # ============================================================

    def test_admin_can_delete_contact_message(self):
        message_id = self.message_one.id

        response = self.client.delete(
            self.detail_url(message_id)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_204_NO_CONTENT,
        )

        self.assertFalse(
            ContactMessage.objects.filter(
                id=message_id
            ).exists()
        )

    def test_deleted_message_is_no_longer_retrievable(self):
        message_id = self.message_one.id

        delete_response = self.client.delete(
            self.detail_url(message_id)
        )

        self.assertEqual(
            delete_response.status_code,
            status.HTTP_204_NO_CONTENT,
        )

        response = self.client.get(
            self.detail_url(message_id)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

    def test_deleted_message_is_removed_from_list(self):
        message_id = self.message_one.id

        response = self.client.delete(
            self.detail_url(message_id)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_204_NO_CONTENT,
        )

        response = self.client.get(
            self.list_url()
        )

        self.assertEqual(
            len(response.data),
            2,
        )

        ids = {
            item["id"]
            for item in response.data
        }

        self.assertNotIn(
            message_id,
            ids,
        )

    # ============================================================
    # READ STATUS RESPONSE
    # ============================================================

    def test_read_status_response_contains_serialized_message(self):
        response = self.client.patch(
            self.read_status_url(
                self.message_one.id
            ),
            {
                "is_read": True,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["id"],
            self.message_one.id,
        )

        self.assertEqual(
            response.data["name"],
            "Muhammad Huzaifa",
        )

        self.assertTrue(
            response.data["is_read"]
        )

    # ============================================================
    # LIST AFTER STATUS UPDATE
    # ============================================================

    def test_marking_message_read_updates_read_filter(self):
        self.client.patch(
            self.read_status_url(
                self.message_one.id
            ),
            {
                "is_read": True,
            },
            format="json",
        )

        response = self.client.get(
            self.list_url(),
            {
                "is_read": "true",
            },
        )

        self.assertEqual(
            len(response.data),
            2,
        )

        ids = {
            item["id"]
            for item in response.data
        }

        self.assertIn(
            self.message_one.id,
            ids,
        )

    def test_marking_message_unread_updates_read_filter(self):
        self.client.patch(
            self.read_status_url(
                self.message_two.id
            ),
            {
                "is_read": False,
            },
            format="json",
        )

        response = self.client.get(
            self.list_url(),
            {
                "is_read": "false",
            },
        )

        self.assertEqual(
            len(response.data),
            3,
        )

        ids = {
            item["id"]
            for item in response.data
        }

        self.assertIn(
            self.message_two.id,
            ids,
        )

    # ============================================================
    # DATA ISOLATION / COMPLETE CRUD BEHAVIOR
    # ============================================================

    def test_list_contains_all_existing_contact_messages(self):
        ContactMessage.objects.create(
            name="Fourth Customer",
            email="fourth@example.com",
            phone="03004444444",
            subject="Another Message",
            message="Another customer message.",
            is_read=False,
        )

        response = self.client.get(
            self.list_url()
        )

        self.assertEqual(
            len(response.data),
            4,
        )

    def test_delete_does_not_delete_other_messages(self):
        deleted_id = self.message_one.id

        response = self.client.delete(
            self.detail_url(deleted_id)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_204_NO_CONTENT,
        )

        self.assertTrue(
            ContactMessage.objects.filter(
                id=self.message_two.id
            ).exists()
        )

        self.assertTrue(
            ContactMessage.objects.filter(
                id=self.message_three.id
            ).exists()
        )