from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import (
    CustomerProfileUpdateSerializer,
    CustomerRegistrationSerializer,
    CustomerSerializer,
)


class CustomerRegistrationView(generics.CreateAPIView):
    serializer_class = CustomerRegistrationSerializer
    permission_classes = [permissions.AllowAny]


class CurrentCustomerView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        serializer = CustomerSerializer(request.user)

        return Response(serializer.data)


class CustomerProfileUpdateView(generics.UpdateAPIView):
    serializer_class = CustomerProfileUpdateSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user