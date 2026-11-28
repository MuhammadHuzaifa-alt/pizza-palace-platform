from rest_framework.permissions import BasePermission


class IsAdminAuthenticated(BasePermission):
    """
    Allows access only to authenticated AdminUser accounts.
    """

    message = "Admin authentication is required."

    def has_permission(self, request, view):
        user = request.user

        return bool(
            user
            and getattr(user, "is_authenticated", False)
            and user.__class__.__name__ == "AdminUser"
        )


class IsAdminOrManager(IsAdminAuthenticated):
    """
    Allows Admin and Manager roles.
    """

    message = "Admin or manager permission is required."

    def has_permission(self, request, view):
        if not super().has_permission(request, view):
            return False

        return request.user.role in [
            "admin",
            "manager",
        ]


class IsAdminOnly(IsAdminAuthenticated):
    """
    Allows only Admin role.
    """

    message = "Admin permission is required."

    def has_permission(self, request, view):
        if not super().has_permission(request, view):
            return False

        return request.user.role == "admin"