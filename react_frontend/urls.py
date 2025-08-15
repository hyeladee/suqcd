from django.urls import path
from . import views

app_name = "react_frontend"

urlpatterns = [
    path("", views.ReactLandingPageView.as_view(), name="landing-page"),
    path("laboratory/", views.ReactLaboratoryPageView.as_view(), name="laboratory"),
    path("shipments/", views.ReactShipmentsPageView.as_view(), name="shipments"),
]