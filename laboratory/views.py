from . import models
from . import serializers
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated


class HourlyAnalysisViewSet(viewsets.ModelViewSet):
    queryset = models.HourlyAnalysis.objects.all()
    serializer_class = serializers.HourlyAnalysisSerializer
    permission_classes = [IsAuthenticated]

class BatchViewSet(viewsets.ModelViewSet):
    queryset = models.Batch.objects.prefetch_related('hourly_analysis')
    serializer_class = serializers.BatchSerializer
    permission_classes = [IsAuthenticated]