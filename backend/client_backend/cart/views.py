from django.shortcuts import get_object_or_404

from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Cart, CartItem
from .serializers import CartItemSerializer, CartSerializer
from client_backend.menu.models import MenuItem


class CartView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_cart(self, user):
        cart, _ = Cart.objects.get_or_create(
            customer=user,
        )

        return cart

    def get(self, request):
        cart = self.get_cart(request.user)

        serializer = CartSerializer(
            cart,
            context={"request": request},
        )

        return Response(serializer.data)


class CartItemCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        menu_item_id = request.data.get("menu_item")
        quantity = request.data.get("quantity", 1)

        if not menu_item_id:
            return Response(
                {
                    "detail": "menu_item is required."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            quantity = int(quantity)
        except (TypeError, ValueError):
            return Response(
                {
                    "detail": "quantity must be a valid integer."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if quantity < 1:
            return Response(
                {
                    "detail": "quantity must be at least 1."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        menu_item = get_object_or_404(
            MenuItem,
            pk=menu_item_id,
            is_active=True,
            is_available=True,
        )

        cart, _ = Cart.objects.get_or_create(
            customer=request.user,
        )

        cart_item, created = CartItem.objects.get_or_create(
            cart=cart,
            menu_item=menu_item,
            defaults={
                "quantity": quantity,
            },
        )

        if not created:
            cart_item.quantity += quantity
            cart_item.save()

        serializer = CartItemSerializer(
            cart_item,
            context={"request": request},
        )

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED,
        )


class CartItemUpdateView(generics.UpdateAPIView):
    serializer_class = CartItemSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return CartItem.objects.filter(
            cart__customer=self.request.user,
        )

    def perform_update(self, serializer):
        quantity = serializer.validated_data.get(
            "quantity"
        )

        if quantity is not None and quantity < 1:
            from rest_framework.exceptions import ValidationError

            raise ValidationError(
                {
                    "quantity": "Quantity must be at least 1."
                }
            )

        serializer.save()


class CartItemDeleteView(generics.DestroyAPIView):
    serializer_class = CartItemSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return CartItem.objects.filter(
            cart__customer=self.request.user,
        )