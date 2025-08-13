from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import (
    TruckType, Container, Size, Flavour, Line, Grade, Shipment, Pallet
)
from .serializers import (
    TruckTypeSerializer, ContainerSerializer, SizeSerializer, 
    FlavourSerializer, LineSerializer, GradeSerializer, 
    ShipmentSerializer, PalletSerializer
)


class TruckTypeViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = TruckType.objects.all()
    serializer_class = TruckTypeSerializer
    permission_classes = [IsAuthenticated]


class ContainerViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Container.objects.all()
    serializer_class = ContainerSerializer
    permission_classes = [IsAuthenticated]


class SizeViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Size.objects.all()
    serializer_class = SizeSerializer
    permission_classes = [IsAuthenticated]


class FlavourViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Flavour.objects.all()
    serializer_class = FlavourSerializer
    permission_classes = [IsAuthenticated]


class LineViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Line.objects.all()
    serializer_class = LineSerializer
    permission_classes = [IsAuthenticated]


class GradeViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Grade.objects.all()
    serializer_class = GradeSerializer
    permission_classes = [IsAuthenticated]


class PalletViewSet(viewsets.ModelViewSet):
    queryset = Pallet.objects.all()
    serializer_class = PalletSerializer
    permission_classes = [IsAuthenticated]


class ShipmentViewSet(viewsets.ModelViewSet):
    queryset = Shipment.objects.prefetch_related('pallets')
    serializer_class = ShipmentSerializer
    permission_classes = [IsAuthenticated]