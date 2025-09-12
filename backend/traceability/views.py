from . import models
from . import serializers
from rest_framework import status
from rest_framework import viewsets
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import api_view, permission_classes
from traceability.utils.grade_checker import GradeChecker
from authentication.permissions import TraceabilityOrManagerPermission
# from traceability.utils.grade_checker import GradeChecker


####### CRUD ENDPOINTS #######

class TruckTypeViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = models.TruckType.objects.all()
    serializer_class = serializers.TruckTypeSerializer
    permission_classes = [IsAuthenticated]

class ContainerViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = models.Container.objects.all()
    serializer_class = serializers.ContainerSerializer
    permission_classes = [IsAuthenticated]

class SizeViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = models.Size.objects.all()
    serializer_class = serializers.SizeSerializer
    permission_classes = [IsAuthenticated]

class FlavourViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = models.Flavour.objects.all()
    serializer_class = serializers.FlavourSerializer
    permission_classes = [IsAuthenticated]

class LineViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = models.Line.objects.all()
    serializer_class = serializers.LineSerializer
    permission_classes = [IsAuthenticated]

class GradeViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = models.Grade.objects.all()
    serializer_class = serializers.GradeSerializer
    permission_classes = [IsAuthenticated]

class StateViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = models.State.objects.all()
    serializer_class = serializers.StateSerializer
    permission_classes = [IsAuthenticated]

class PalletViewSet(viewsets.ModelViewSet):
    queryset = models.Pallet.objects.all()
    serializer_class = serializers.PalletSerializer
    permission_classes = [TraceabilityOrManagerPermission]

class ShipmentViewSet(viewsets.ModelViewSet):
    queryset = models.Shipment.objects.prefetch_related('pallets')
    serializer_class = serializers.ShipmentSerializer
    permission_classes = [TraceabilityOrManagerPermission]



####### API ENDPOINTS #######

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def check_grade(request):
    """Check grade information with batch lookup or flavour identification."""
    try:
        # Let the utility handle everything - validation, logic, serialization
        return GradeChecker.check_grade(request.GET)
        
    except Exception as e:
        return Response(
            {'error': f'An error occurred: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )