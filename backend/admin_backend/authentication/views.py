from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import InvalidToken, TokenError

from .authentication import AdminJWTAuthentication
from .permissions import IsAdminAuthenticated
from .serializers import (
    AdminLoginSerializer,
    AdminUserSerializer,
)


def create_admin_tokens(admin_user):
    """
    Create JWT refresh and access tokens for an AdminUser.
    """

    refresh = RefreshToken()

    refresh["admin_id"] = admin_user.id
    refresh["email"] = admin_user.email
    refresh["role"] = admin_user.role
    refresh["name"] = admin_user.name

    access = refresh.access_token

    access["admin_id"] = admin_user.id
    access["email"] = admin_user.email
    access["role"] = admin_user.role
    access["name"] = admin_user.name

    return {
        "refresh": str(refresh),
        "access": str(access),
    }


class AdminLoginView(APIView):
    """
    POST /api/admin/auth/login/

    Authenticate an AdminUser and return JWT tokens.
    """

    permission_classes = [AllowAny]

    def post(self, request):
        serializer = AdminLoginSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        admin_user = serializer.validated_data[
            "admin_user"
        ]

        tokens = create_admin_tokens(
            admin_user
        )

        return Response(
            {
                "message": "Admin login successful.",
                "admin": AdminUserSerializer(
                    admin_user
                ).data,
                "access": tokens["access"],
                "refresh": tokens["refresh"],
            },
            status=status.HTTP_200_OK,
        )


class AdminRefreshView(APIView):
    """
    POST /api/admin/auth/refresh/

    Accepts:
    {
        "refresh": "..."
    }

    Returns a new access token.
    """

    permission_classes = [AllowAny]

    def post(self, request):
        refresh_token = request.data.get(
            "refresh"
        )

        if not refresh_token:
            return Response(
                {
                    "detail": "Refresh token is required."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            refresh = RefreshToken(
                refresh_token
            )

            admin_id = refresh.get(
                "admin_id"
            )

            if not admin_id:
                raise InvalidToken(
                    "Invalid admin refresh token."
                )

            from .models import AdminUser

            try:
                admin_user = AdminUser.objects.get(
                    id=admin_id,
                    is_active=True,
                )
            except AdminUser.DoesNotExist:
                return Response(
                    {
                        "detail": (
                            "Admin account does not "
                            "exist or is inactive."
                        )
                    },
                    status=status.HTTP_401_UNAUTHORIZED,
                )

            access = refresh.access_token

            access["admin_id"] = admin_user.id
            access["email"] = admin_user.email
            access["role"] = admin_user.role
            access["name"] = admin_user.name

            return Response(
                {
                    "access": str(access),
                    "admin": AdminUserSerializer(
                        admin_user
                    ).data,
                },
                status=status.HTTP_200_OK,
            )

        except (InvalidToken, TokenError):
            return Response(
                {
                    "detail": (
                        "Invalid or expired "
                        "refresh token."
                    )
                },
                status=status.HTTP_401_UNAUTHORIZED,
            )


class AdminMeView(APIView):
    """
    GET /api/admin/auth/me/

    Returns the currently authenticated admin.
    """

    authentication_classes = [
        AdminJWTAuthentication
    ]

    permission_classes = [
        IsAdminAuthenticated
    ]

    def get(self, request):
        return Response(
            {
                "admin": AdminUserSerializer(
                    request.user
                ).data
            },
            status=status.HTTP_200_OK,
        )


class AdminLogoutView(APIView):
    """
    POST /api/admin/auth/logout/

    JWT authentication is stateless. The frontend should
    remove its access/refresh tokens after receiving this
    response.
    """

    authentication_classes = [
        AdminJWTAuthentication
    ]

    permission_classes = [
        IsAdminAuthenticated
    ]

    def post(self, request):
        return Response(
            {
                "message": (
                    "Admin logout successful. "
                    "Remove the JWT tokens on the client."
                )
            },
            status=status.HTTP_200_OK,
        )