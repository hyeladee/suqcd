from django.urls import path
from . import views

app_name = "legacy_frontend"

urlpatterns = [
    path("", views.LandingPageView.as_view(), name="landing-page"),
    path("admin-dashboard", views.AdminDashboardPageView.as_view(), name="admin-dashboard"),
    path("trace-shipments", views.ShipmentPageView.as_view(), name="shipments"),
    path("laboratory", views.LaboratoryPageView.as_view(), name="laboratory"),
    path("search-grade", views.SearchGradePageView.as_view(), name="search-grade"),
    path("search-batch", views.SearchByBatchPageView.as_view(), name="search-batch"),
    # Add this new path for testing the 500 error
    path("test-500/", views.test_500_error_view, name="test-500"),
]
