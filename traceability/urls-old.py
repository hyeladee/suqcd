from django.urls import path, include
from rest_framework.routers import SimpleRouter
from .views import (
    ShipmentViewSet,
    PalletViewSet,
    TruckTypeViewSet,
    FlavourViewSet,
    LineViewSet,
    GradeViewSet,
    ContainerViewSet,
    CheckGradeAPIView,
    CheckExpiryAPIView,
    BatchShipmentSearchAPIView,
)

app_name = "trace-api"

router = SimpleRouter()
# router.register(r"shipments", ShipmentViewSet)
# router.register(r"pallets", PalletViewSet)
# router.register(r"truck-types", TruckTypeViewSet)
# router.register(r"flavours", FlavourViewSet)
# router.register(r"lines", LineViewSet)
# router.register(r"grades", GradeViewSet)
# router.register(r"containers", ContainerViewSet)
# router.register(r'check-grade', CheckGradeViewSet)

urlpatterns = [
    path("", include(router.urls)),
    # NEW URL pattern for Check Expiry API
    path("check-expiry/", CheckExpiryAPIView.as_view(), name="check-expiry"),
    path("check-grade/", CheckGradeAPIView.as_view(), name="check-grade"),
    path("check-batch/", BatchShipmentSearchAPIView.as_view(), name="check-grade"),
]
