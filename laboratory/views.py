from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import Batch, HourlyAnalysis
from .serializers import BatchSerializer, HourlyAnalysisSerializer


class HourlyAnalysisViewSet(viewsets.ModelViewSet):
    queryset = HourlyAnalysis.objects.all()
    serializer_class = HourlyAnalysisSerializer
    permission_classes = [IsAuthenticated]


class BatchViewSet(viewsets.ModelViewSet):
    queryset = Batch.objects.prefetch_related('hourly_analysis')
    serializer_class = BatchSerializer
    permission_classes = [IsAuthenticated]