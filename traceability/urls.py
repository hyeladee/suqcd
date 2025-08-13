from rest_framework.routers import DefaultRouter
from . import views

app_name = "trace-api"

router = DefaultRouter()
router.register(r'truck-types', views.TruckTypeViewSet)
router.register(r'containers', views.ContainerViewSet)
router.register(r'sizes', views.SizeViewSet)
router.register(r'flavours', views.FlavourViewSet)
router.register(r'lines', views.LineViewSet)
router.register(r'grades', views.GradeViewSet)
router.register(r'pallets', views.PalletViewSet)
router.register(r'shipments', views.ShipmentViewSet)

urlpatterns = router.urls