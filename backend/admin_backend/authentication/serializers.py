from rest_framework import serializers

from .models import AdminUser


class AdminLoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(
        write_only=True,
        trim_whitespace=False,
    )

    def validate(self, attrs):
        email = attrs["email"].lower().strip()
        password = attrs["password"]

        try:
            admin_user = AdminUser.objects.get(
                email=email,
            )
        except AdminUser.DoesNotExist:
            raise serializers.ValidationError(
                {
                    "detail": "Invalid email or password."
                }
            )

        if not admin_user.is_active:
            raise serializers.ValidationError(
                {
                    "detail": "This admin account is inactive."
                }
            )

        if not admin_user.check_password(password):
            raise serializers.ValidationError(
                {
                    "detail": "Invalid email or password."
                }
            )

        attrs["admin_user"] = admin_user

        return attrs


class AdminUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = AdminUser
        fields = [
            "id",
            "email",
            "name",
            "role",
            "is_active",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "email",
            "created_at",
            "updated_at",
        ]