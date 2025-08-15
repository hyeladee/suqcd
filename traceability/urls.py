from rest_framework.routers import DefaultRouter
from django.urls import path
from . import views

app_name = "trace-api"

router = DefaultRouter()
router.register(r'truck-types', views.TruckTypeViewSet)
# router.register(r'containers', views.ContainerViewSet)
# router.register(r'sizes', views.SizeViewSet)
router.register(r'flavours', views.FlavourViewSet)
router.register(r'containers', views.ContainerViewSet)
router.register(r'lines', views.LineViewSet)
router.register(r'grades', views.GradeViewSet)
router.register(r'states', views.StateViewSet)
router.register(r'pallets', views.PalletViewSet)
router.register(r'shipments', views.ShipmentViewSet)

urlpatterns = [
    path("check-grade/", views.check_grade, name="check-grade"),
    # path("check-batch/", views.check_batch, name="check-batch"),
    # path("check-expiry/", CheckExpiryAPIView.as_view(), name="check-expiry"),
] + router.urls