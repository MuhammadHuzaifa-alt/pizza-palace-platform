from rest_framework import serializers

from .models import Address


class AddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = Address
        fields = [
            "id",
            "label",
            "full_name",
            "phone",
            "address_line",
            "area",
            "city",
            "postal_code",
            "delivery_instructions",
            "is_default",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
        ]

    def validate(self, attrs):
        request = self.context.get("request")

        if request and attrs.get("is_default"):
            Address.objects.filter(
                customer=request.user,
                is_default=True,
            ).exclude(
                pk=self.instance.pk if self.instance else None,
            ).update(
                is_default=False,
            )

        return attrs