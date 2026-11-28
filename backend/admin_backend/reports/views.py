from decimal import Decimal

from django.db.models import Count, Q, Sum
from django.db.models.functions import TruncDate
from rest_framework.response import Response
from rest_framework.views import APIView

from admin_backend.authentication.authentication import (
    AdminJWTAuthentication,
)
from admin_backend.authentication.permissions import (
    IsAdminAuthenticated,
)

from client_backend.authentication.models import Customer
from client_backend.menu.models import Category, MenuItem
from client_backend.orders.models import Order, OrderItem


class AdminReportsView(APIView):
    authentication_classes = [AdminJWTAuthentication]
    permission_classes = [IsAdminAuthenticated]

    def get(self, request):
        queryset = Order.objects.exclude(
            status="cancelled"
        )

        start_date = request.query_params.get("start_date")
        end_date = request.query_params.get("end_date")

        if start_date:
            queryset = queryset.filter(
                created_at__date__gte=start_date
            )

        if end_date:
            queryset = queryset.filter(
                created_at__date__lte=end_date
            )

        # -------------------------------------------------
        # BASIC SUMMARY
        # -------------------------------------------------

        order_count = queryset.count()

        revenue_result = queryset.aggregate(
            total=Sum("total_amount")
        )

        total_revenue = (
            revenue_result["total"]
            or Decimal("0.00")
        )

        average_order_value = (
            total_revenue / order_count
            if order_count
            else Decimal("0.00")
        )

        customer_count = (
            queryset
            .values("customer_id")
            .distinct()
            .count()
        )

        total_customers = Customer.objects.count()

        active_customers = Customer.objects.filter(
            is_active=True
        ).count()

        total_menu_items = MenuItem.objects.filter(
            is_active=True
        ).count()

        # -------------------------------------------------
        # ORDER STATUS
        # -------------------------------------------------

        status_breakdown = list(
            queryset
            .values("status")
            .annotate(count=Count("id"))
            .order_by("status")
        )

        # -------------------------------------------------
        # PAYMENT METHOD
        # -------------------------------------------------

        payment_method_breakdown = list(
            queryset
            .values("payment_method")
            .annotate(count=Count("id"))
            .order_by("payment_method")
        )

        # -------------------------------------------------
        # PAYMENT STATUS
        # -------------------------------------------------

        payment_status_breakdown = list(
            queryset
            .values("payment_status")
            .annotate(count=Count("id"))
            .order_by("payment_status")
        )

        # -------------------------------------------------
        # PAYMENT FINANCIAL SUMMARY
        # -------------------------------------------------

        payment_financial_summary = []

        for payment_status in [
            "paid",
            "pending",
            "refunded",
            "failed",
        ]:
            result = queryset.filter(
                payment_status=payment_status
            ).aggregate(
                amount=Sum("total_amount"),
                orders=Count("id"),
            )

            payment_financial_summary.append(
                {
                    "status": payment_status,
                    "amount": (
                        result["amount"]
                        or Decimal("0.00")
                    ),
                    "orders": result["orders"] or 0,
                }
            )

        # -------------------------------------------------
        # DAILY SALES
        # -------------------------------------------------

        daily_sales = list(
            queryset
            .annotate(
                date=TruncDate("created_at")
            )
            .values("date")
            .annotate(
                revenue=Sum("total_amount"),
                orders=Count("id"),
            )
            .order_by("date")
        )

        for item in daily_sales:
            if item["date"]:
                item["date"] = item["date"].isoformat()

        # -------------------------------------------------
        # TOP SELLING ITEMS
        # -------------------------------------------------

        order_items = (
            OrderItem.objects
            .filter(order__in=queryset)
            .select_related(
                "menu_item",
                "menu_item__category",
            )
        )

        top_items = list(
            order_items
            .values(
                "menu_item",
                "item_name",
                "menu_item__category__name",
            )
            .annotate(
                quantity=Sum("quantity"),
                revenue=Sum("subtotal"),
            )
            .order_by("-quantity", "-revenue")[:10]
        )

        formatted_top_items = []

        for item in top_items:
            formatted_top_items.append(
                {
                    "menu_item_id": item["menu_item"],
                    "name": item["item_name"],
                    "category": (
                        item["menu_item__category__name"]
                        or "Uncategorized"
                    ),
                    "quantity": item["quantity"] or 0,
                    "revenue": (
                        item["revenue"]
                        or Decimal("0.00")
                    ),
                }
            )

        # -------------------------------------------------
        # CATEGORY PERFORMANCE
        # -------------------------------------------------

        category_items = (
            order_items
            .values(
                "menu_item__category",
                "menu_item__category__name",
            )
            .annotate(
                orders=Count(
                    "order",
                    distinct=True,
                ),
                revenue=Sum("subtotal"),
            )
            .order_by("-revenue")
        )

        category_item_counts = dict(
            MenuItem.objects
            .filter(is_active=True)
            .values("category")
            .annotate(
                items=Count("id")
            )
            .values_list(
                "category",
                "items",
            )
        )

        formatted_categories = []

        for category in category_items:
            category_id = (
                category["menu_item__category"]
            )

            formatted_categories.append(
                {
                    "category_id": category_id,
                    "name": (
                        category[
                            "menu_item__category__name"
                        ]
                        or "Uncategorized"
                    ),
                    "items": category_item_counts.get(
                        category_id,
                        0,
                    ),
                    "orders": category["orders"] or 0,
                    "revenue": (
                        category["revenue"]
                        or Decimal("0.00")
                    ),
                }
            )

        # Include active categories that have no orders.
        existing_category_ids = {
            item["category_id"]
            for item in formatted_categories
        }

        categories_without_orders = (
            Category.objects
            .filter(is_active=True)
            .exclude(id__in=existing_category_ids)
            .annotate(
                active_items=Count(
                    "items",
                    filter=Q(
                     items__is_active=True
                    ),
                )
            )
        )

        for category in categories_without_orders:
            formatted_categories.append(
                {
                    "category_id": category.id,
                    "name": category.name,
                    "items": category.active_items or 0,
                    "orders": 0,
                    "revenue": Decimal("0.00"),
                }
            )

        formatted_categories.sort(
            key=lambda item: (
                Decimal(str(item["revenue"]))
            ),
            reverse=True,
        )

        # -------------------------------------------------
        # RESPONSE
        # -------------------------------------------------

        return Response(
            {
                "filters": {
                    "start_date": start_date,
                    "end_date": end_date,
                },
                "summary": {
                    "order_count": order_count,
                    "total_revenue": total_revenue,
                    "average_order_value": (
                        average_order_value
                    ),
                    "customer_count": customer_count,
                    "total_customers": total_customers,
                    "active_customers": active_customers,
                    "total_menu_items": total_menu_items,
                },
                "status_breakdown": status_breakdown,
                "payment_method_breakdown": (
                    payment_method_breakdown
                ),
                "payment_status_breakdown": (
                    payment_status_breakdown
                ),
                "payment_financial_summary": (
                    payment_financial_summary
                ),
                "daily_sales": daily_sales,
                "top_items": formatted_top_items,
                "category_performance": (
                    formatted_categories
                ),
            }
        )