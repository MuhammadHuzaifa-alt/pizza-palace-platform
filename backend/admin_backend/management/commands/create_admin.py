import os

from django.core.management.base import BaseCommand, CommandError

from admin_backend.authentication.models import AdminUser


class Command(BaseCommand):
    help = "Create or update the Pizza Palace admin user."

    def handle(self, *args, **options):
        email = os.environ.get(
            "ADMIN_EMAIL",
            "admin@pizzapalace.pk",
        ).strip().lower()

        password = os.environ.get("ADMIN_PASSWORD")

        name = os.environ.get(
            "ADMIN_NAME",
            "Pizza Palace Admin",
        ).strip()

        if not password:
            raise CommandError(
                "ADMIN_PASSWORD is not configured."
            )

        admin_user, created = AdminUser.objects.get_or_create(
            email=email,
            defaults={
                "name": name,
                "role": AdminUser.ROLE_ADMIN,
                "is_active": True,
            },
        )

        admin_user.name = name
        admin_user.role = AdminUser.ROLE_ADMIN
        admin_user.is_active = True
        admin_user.set_password(password)

        admin_user.save(
            update_fields=[
                "name",
                "role",
                "is_active",
                "password",
                "updated_at",
            ]
        )

        if created:
            self.stdout.write(
                self.style.SUCCESS(
                    f"Admin created: {email}"
                )
            )
        else:
            self.stdout.write(
                self.style.SUCCESS(
                    f"Admin updated: {email}"
                )
            )