from django.urls import path, include
from rest_framework.routers import SimpleRouter
from .views import ComputeGradeAPIView, LabLogCreateAPIView, LabLogViewSet

app_name = 'lab-api'

router = SimpleRouter()
router.register(r'logs', LabLogViewSet)

urlpatterns = [
    # 1) Compute grade (no DB writes)
    path(
        "compute-grade/",
        ComputeGradeAPIView.as_view(),
        name="compute-grade"
    ),

    # 2) Create LabLog (nested DateCode + LabLog write)
    path(
        "hourly-analysis/",
        LabLogCreateAPIView.as_view(),
        name="lablog-create"
    ),
    path('', include(router.urls)),
]