from rest_framework.routers import DefaultRouter
from . import views

app_name = "lab-api"

router = DefaultRouter()
router.register(r'batches', views.BatchViewSet)
router.register(r'hourly-analysis', views.HourlyAnalysisViewSet)

urlpatterns = router.urls