from decimal import Decimal

from django.db.models import Sum
from django.utils import timezone
from rest_framework.response import Response
from rest_framework.views import APIView

from admin_backend.authentication.authentication import (
    AdminJWTAuthentication,
)
from admin_backend.authentication.permissions import (
    IsAdminAuthenticated,
)

from client_backend.authentication.models import Customer
from client_backend.contact.models import ContactMessage
from client_backend.menu.models import MenuItem
from client_backend.orders.models import Order
from client_backend.payments.models import Payment


class AdminDashboardView(APIView):
    authentication_classes = [AdminJWTAuthentication]
    permission_classes = [IsAdminAuthenticated]

    def get(self, request):
        now = timezone.localtime()
        today = now.date()

        # Orders
        total_orders = Order.objects.count()

        pending_orders = Order.objects.filter(
            status="pending"
        ).count()

        confirmed_orders = Order.objects.filter(
            status="confirmed"
        ).count()

        preparing_orders = Order.objects.filter(
            status="preparing"
        ).count()

        ready_orders = Order.objects.filter(
            status="ready"
        ).count()

        out_for_delivery_orders = Order.objects.filter(
            status="out_for_delivery"
        ).count()

        delivered_orders = Order.objects.filter(
            status="delivered"
        ).count()

        cancelled_orders = Order.objects.filter(
            status="cancelled"
        ).count()

        today_orders = Order.objects.filter(
            created_at__date=today
        ).count()

        # Revenue
        # Restaurant sales include COD orders.
        # Cancelled orders are excluded.
        active_orders = Order.objects.exclude(
            status="cancelled"
        )

        revenue_result = active_orders.aggregate(
            total=Sum("total_amount")
        )

        today_revenue_result = active_orders.filter(
            created_at__date=today
        ).aggregate(
            total=Sum("total_amount")
        )

        total_revenue = revenue_result["total"] or Decimal("0.00")
        today_revenue = (
            today_revenue_result["total"]
            or Decimal("0.00")
        )

        # Customers
        total_customers = Customer.objects.count()

        active_customers = Customer.objects.filter(
            is_active=True
        ).count()

        # Menu
        total_menu_items = MenuItem.objects.count()

        active_menu_items = MenuItem.objects.filter(
            is_active=True
        ).count()

        available_menu_items = MenuItem.objects.filter(
            is_active=True,
            is_available=True,
        ).count()

        # Payments
        pending_payments = Payment.objects.filter(
            status="pending"
        ).count()

        paid_payments = Payment.objects.filter(
            status="paid"
        ).count()

        failed_payments = Payment.objects.filter(
            status="failed"
        ).count()

        # Contact messages
        total_contact_messages = ContactMessage.objects.count()

        unread_contact_messages = ContactMessage.objects.filter(
            is_read=False
        ).count()

        # Recent orders
        recent_orders = []

        for order in Order.objects.select_related(
            "customer"
        ).order_by("-created_at")[:10]:

            customer = order.customer

            if hasattr(customer, "full_name"):
                customer_name = customer.full_name
            else:
                customer_name = " ".join(
                    part
                    for part in [
                        getattr(customer, "first_name", ""),
                        getattr(customer, "last_name", ""),
                    ]
                    if part
                ).strip()

            recent_orders.append(
                {
                    "id": order.id,
                    "order_number": order.order_number,
                    "customer_name": customer_name,
                    "customer_email": customer.email,
                    "status": order.status,
                    "payment_status": order.payment_status,
                    "payment_method": order.payment_method,
                    "total_amount": order.total_amount,
                    "created_at": order.created_at,
                }
            )

        return Response(
            {
                "summary": {
                    "total_orders": total_orders,
                    "pending_orders": pending_orders,
                    "today_orders": today_orders,
                    "total_revenue": total_revenue,
                    "today_revenue": today_revenue,
                    "total_customers": total_customers,
                    "active_customers": active_customers,
                    "total_menu_items": total_menu_items,
                    "active_menu_items": active_menu_items,
                    "available_menu_items": available_menu_items,
                    "unread_contact_messages": unread_contact_messages,
                },
                "orders": {
                    "total": total_orders,
                    "pending": pending_orders,
                    "confirmed": confirmed_orders,
                    "preparing": preparing_orders,
                    "ready": ready_orders,
                    "out_for_delivery": out_for_delivery_orders,
                    "delivered": delivered_orders,
                    "cancelled": cancelled_orders,
                    "today": today_orders,
                },
                "payments": {
                    "pending": pending_payments,
                    "paid": paid_payments,
                    "failed": failed_payments,
                },
                "menu": {
                    "total": total_menu_items,
                    "active": active_menu_items,
                    "available": available_menu_items,
                },
                "contacts": {
                    "total": total_contact_messages,
                    "unread": unread_contact_messages,
                },
                "recent_orders": recent_orders,
            }
        )