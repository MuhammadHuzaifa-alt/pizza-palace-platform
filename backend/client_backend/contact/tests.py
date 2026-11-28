from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import ContactMessage


class ContactMessageTests(APITestCase):
    def test_contact_message_can_be_submitted_without_authentication(self):
        response = self.client.post(
            reverse("contact-message-create"),
            {
                "name": "Muhammad Huzaifa",
                "email": "huzaifa@example.com",
                "phone": "03001234567",
                "subject": "Website Inquiry",
                "message": "I would like to know more about Pizza Palace.",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

    def test_contact_message_is_created_in_database(self):
        response = self.client.post(
            reverse("contact-message-create"),
            {
                "name": "Muhammad Huzaifa",
                "email": "huzaifa@example.com",
                "phone": "03001234567",
                "subject": "Website Inquiry",
                "message": "Please contact me.",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        self.assertEqual(
            ContactMessage.objects.count(),
            1,
        )

        contact = ContactMessage.objects.get()

        self.assertEqual(
            contact.name,
            "Muhammad Huzaifa",
        )

        self.assertEqual(
            contact.email,
            "huzaifa@example.com",
        )

        self.assertEqual(
            contact.phone,
            "03001234567",
        )

        self.assertEqual(
            contact.subject,
            "Website Inquiry",
        )

        self.assertEqual(
            contact.message,
            "Please contact me.",
        )

    def test_contact_message_is_unread_by_default(self):
        self.client.post(
            reverse("contact-message-create"),
            {
                "name": "Muhammad Huzaifa",
                "email": "huzaifa@example.com",
                "message": "Hello Pizza Palace.",
            },
            format="json",
        )

        contact = ContactMessage.objects.get()

        self.assertFalse(
            contact.is_read,
        )

    def test_contact_message_allows_optional_phone(self):
        response = self.client.post(
            reverse("contact-message-create"),
            {
                "name": "Muhammad Huzaifa",
                "email": "huzaifa@example.com",
                "message": "I have a question.",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        contact = ContactMessage.objects.get()

        self.assertEqual(
            contact.phone,
            "",
        )

    def test_contact_message_allows_optional_subject(self):
        response = self.client.post(
            reverse("contact-message-create"),
            {
                "name": "Muhammad Huzaifa",
                "email": "huzaifa@example.com",
                "message": "I have a question.",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        contact = ContactMessage.objects.get()

        self.assertEqual(
            contact.subject,
            "",
        )

    def test_contact_message_requires_name(self):
        response = self.client.post(
            reverse("contact-message-create"),
            {
                "email": "huzaifa@example.com",
                "message": "I have a question.",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertIn(
            "name",
            response.data,
        )

    def test_contact_message_requires_email(self):
        response = self.client.post(
            reverse("contact-message-create"),
            {
                "name": "Muhammad Huzaifa",
                "message": "I have a question.",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertIn(
            "email",
            response.data,
        )

    def test_contact_message_requires_message(self):
        response = self.client.post(
            reverse("contact-message-create"),
            {
                "name": "Muhammad Huzaifa",
                "email": "huzaifa@example.com",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertIn(
            "message",
            response.data,
        )

    def test_contact_message_rejects_invalid_email(self):
        response = self.client.post(
            reverse("contact-message-create"),
            {
                "name": "Muhammad Huzaifa",
                "email": "not-an-email",
                "message": "I have a question.",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertIn(
            "email",
            response.data,
        )

    def test_contact_message_response_contains_expected_fields(self):
        response = self.client.post(
            reverse("contact-message-create"),
            {
                "name": "Muhammad Huzaifa",
                "email": "huzaifa@example.com",
                "phone": "03001234567",
                "subject": "Question",
                "message": "Hello.",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        expected_fields = [
            "id",
            "name",
            "email",
            "phone",
            "subject",
            "message",
            "is_read",
            "created_at",
        ]

        for field in expected_fields:
            self.assertIn(
                field,
                response.data,
            )

    def test_contact_message_response_marks_message_unread(self):
        response = self.client.post(
            reverse("contact-message-create"),
            {
                "name": "Muhammad Huzaifa",
                "email": "huzaifa@example.com",
                "message": "Hello.",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        self.assertFalse(
            response.data["is_read"],
        )

    def test_contact_message_response_contains_created_at(self):
        response = self.client.post(
            reverse("contact-message-create"),
            {
                "name": "Muhammad Huzaifa",
                "email": "huzaifa@example.com",
                "message": "Hello.",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        self.assertIsNotNone(
            response.data["created_at"],
        )

    def test_multiple_contact_messages_can_be_created(self):
        payload_one = {
            "name": "Customer One",
            "email": "one@example.com",
            "message": "First message.",
        }

        payload_two = {
            "name": "Customer Two",
            "email": "two@example.com",
            "message": "Second message.",
        }

        response_one = self.client.post(
            reverse("contact-message-create"),
            payload_one,
            format="json",
        )

        response_two = self.client.post(
            reverse("contact-message-create"),
            payload_two,
            format="json",
        )

        self.assertEqual(
            response_one.status_code,
            status.HTTP_201_CREATED,
        )

        self.assertEqual(
            response_two.status_code,
            status.HTTP_201_CREATED,
        )

        self.assertEqual(
            ContactMessage.objects.count(),
            2,
        )