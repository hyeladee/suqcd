from django.urls import path
from . import views

app_name = "react_v2"

urlpatterns = [
    # Main pages
    path("", views.ReactV2LandingPageView.as_view(), name="landing"),
    path("login/", views.ReactV2LoginPageView.as_view(), name="login"),
    path("signup/", views.ReactV2SignupPageView.as_view(), name="signup"),
    path("password-reset/", views.ReactV2PasswordResetPageView.as_view(), name="password_reset"),
    path("password-reset/confirm/<str:uid>/<str:token>/", views.ReactV2PasswordResetConfirmPageView.as_view(), name="password_reset_confirm"),
    
    # Application pages
    path("shipments/", views.ReactV2ShipmentsPageView.as_view(), name="shipments"),
    path("laboratory/", views.ReactV2LaboratoryPageView.as_view(), name="laboratory"),
    path("check-grade/", views.ReactV2CheckGradePageView.as_view(), name="check_grade"),
]