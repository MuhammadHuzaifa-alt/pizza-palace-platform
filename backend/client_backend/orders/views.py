import uuid
from decimal import Decimal

from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from client_backend.addresses.models import Address
from client_backend.cart.models import Cart

from .models import Order, OrderItem
from .serializers import OrderSerializer, OrderTrackingSerializer

class CheckoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        address_id = request.data.get("address_id")
        payment_method = request.data.get(
            "payment_method",
            "cash_on_delivery",
        )
        notes = request.data.get("notes", "")

        if not address_id:
            return Response(
                {"detail": "address_id is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Only allow the customer to use their own address.
        address = get_object_or_404(
            Address,
            pk=address_id,
            customer=request.user,
        )

        # Get customer's cart.
        cart = get_object_or_404(
            Cart.objects.prefetch_related(
                "items__menu_item"
            ),
            customer=request.user,
        )

        cart_items = list(cart.items.all())

        if not cart_items:
            return Response(
                {"detail": "Your cart is empty."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Calculate subtotal from the actual database prices.
        subtotal = Decimal("0.00")

        for cart_item in cart_items:
            subtotal += (
                cart_item.menu_item.price *
                cart_item.quantity
            )

        # Temporary delivery fee.
        # We can make this configurable later.
        delivery_fee = Decimal("100.00")

        discount = Decimal("0.00")

        total_amount = (
            subtotal +
            delivery_fee -
            discount
        )

        order_number = (
            f"PP-{uuid.uuid4().hex[:10].upper()}"
        )

        order = Order.objects.create(
            customer=request.user,
            order_number=order_number,

            payment_method=payment_method,

            delivery_full_name=address.full_name,
            delivery_phone=address.phone,
            delivery_address=address.address_line,
            delivery_area=address.area,
            delivery_city=address.city,
            delivery_postal_code=address.postal_code,
            delivery_instructions=address.delivery_instructions,

            subtotal=subtotal,
            delivery_fee=delivery_fee,
            discount=discount,
            total_amount=total_amount,

            notes=notes,
        )

        order_items = []

        for cart_item in cart_items:
            menu_item = cart_item.menu_item

            item_subtotal = (
                menu_item.price *
                cart_item.quantity
            )

            order_items.append(
                OrderItem(
                    order=order,
                    menu_item=menu_item,
                    item_name=menu_item.name,
                    item_price=menu_item.price,
                    quantity=cart_item.quantity,
                    subtotal=item_subtotal,
                )
            )

        OrderItem.objects.bulk_create(order_items)

        # Clear cart after successful order creation.
        cart.items.all().delete()

        serializer = OrderSerializer(
            order,
            context={"request": request},
        )

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED,
        )


class OrderListView(generics.ListAPIView):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return (
            Order.objects
            .filter(customer=self.request.user)
            .prefetch_related("items")
        )


class OrderDetailView(generics.RetrieveAPIView):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return (
            Order.objects
            .filter(customer=self.request.user)
            .prefetch_related("items")
        )

class OrderTrackingView(generics.RetrieveAPIView):
    serializer_class = OrderTrackingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(
            customer=self.request.user
        )