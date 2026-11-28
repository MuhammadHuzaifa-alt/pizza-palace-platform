from rest_framework import serializers

from client_backend.contact.models import ContactMessage


class AdminContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = [
            "id",
            "name",
            "email",
            "phone",
            "subject",
            "message",
            "is_read",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "name",
            "email",
            "phone",
            "subject",
            "message",
            "created_at",
        ]