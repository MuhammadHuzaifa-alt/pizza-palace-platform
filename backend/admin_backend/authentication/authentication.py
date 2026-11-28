from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.exceptions import AuthenticationFailed

from .models import AdminUser


class AdminJWTAuthentication(JWTAuthentication):
    """
    Authenticate custom AdminUser accounts using SimpleJWT.
    """

    def authenticate(self, request):
        header = self.get_header(request)

        if header is None:
            return None

        raw_token = self.get_raw_token(header)

        if raw_token is None:
            raise AuthenticationFailed(
                "Invalid Authorization header."
            )

        try:
            validated_token = self.get_validated_token(raw_token)
        except Exception:
            raise AuthenticationFailed(
                "Invalid or expired admin token."
            )

        admin_id = validated_token.get("admin_id")

        if not admin_id:
            raise AuthenticationFailed(
                "Invalid admin token."
            )

        try:
            admin_user = AdminUser.objects.get(
                id=admin_id,
                is_active=True,
            )
        except AdminUser.DoesNotExist:
            raise AuthenticationFailed(
                "Admin account does not exist or is inactive."
            )

        return (
            admin_user,
            validated_token,
        )