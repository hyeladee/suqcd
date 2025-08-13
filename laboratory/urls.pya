from django.urls import path, include
from rest_framework.routers import SimpleRouter
from .views import ComputeGradeAPIView, HourlyAnalysisCreateAPIView, HourlyAnalysisViewSet, BatchViewSet

app_name = "lab-api"

router = SimpleRouter()
router.register(r"logs", HourlyAnalysisViewSet)
router.register(r"batches", BatchViewSet)

urlpatterns = [
    # 1) Compute grade (no DB writes)
    path("compute-grade/", ComputeGradeAPIView.as_view(), name="compute-grade"),
    # 2) Create HourlyAnalysis (nested DateCode + HourlyAnalysis write)
    path("hourly-analysis/", HourlyAnalysisCreateAPIView.as_view(), name="HourlyAnalysis-create"),
    path("", include(router.urls)),
]
