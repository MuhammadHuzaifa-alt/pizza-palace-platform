from django.db import models


class Rider(models.Model):
    STATUS_AVAILABLE = "available"
    STATUS_ON_DELIVERY = "on_delivery"
    STATUS_OFFLINE = "offline"

    STATUS_CHOICES = [
        (STATUS_AVAILABLE, "Available"),
        (STATUS_ON_DELIVERY, "On Delivery"),
        (STATUS_OFFLINE, "Offline"),
    ]

    VEHICLE_BIKE = "bike"
    VEHICLE_CAR = "car"
    VEHICLE_VAN = "van"

    VEHICLE_CHOICES = [
        (VEHICLE_BIKE, "Bike"),
        (VEHICLE_CAR, "Car"),
        (VEHICLE_VAN, "Van"),
    ]

    name = models.CharField(max_length=150)

    phone = models.CharField(
        max_length=30,
        unique=True,
    )

    vehicle = models.CharField(
        max_length=20,
        choices=VEHICLE_CHOICES,
        default=VEHICLE_BIKE,
    )

    vehicle_number = models.CharField(
        max_length=50,
        blank=True,
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default=STATUS_AVAILABLE,
    )

    is_active = models.BooleanField(
        default=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name} - {self.phone}"