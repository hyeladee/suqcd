from django.urls import path
from . import views

app_name = 'frontend'

urlpatterns = [
    path('', views.LandingPageView.as_view(), name='landing-page'),

    path('trace-shipments', views.ShipmentPageView.as_view(), name='shipments'),

    path('laboratory', views.LaboratoryPageView.as_view(), name='laboratory'),
]