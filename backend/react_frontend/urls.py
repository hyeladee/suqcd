from django.urls import path
from . import views

app_name = "react_frontend"

urlpatterns = [
    path("debug-user/", views.debug_user_data, name="debug_user"),
    path("", views.ReactLandingPageView.as_view(), name="landing"),
    path("login/", views.ReactLoginPageView.as_view(), name="login"),
    path("signup/", views.ReactSignupPageView.as_view(), name="signup"),
    path("password-reset/", views.ReactPasswordResetPageView.as_view(), name="password_reset"),
    path("password-reset/confirm/<str:uid>/<str:token>/", views.ReactPasswordResetConfirmPageView.as_view(), name="password_reset_confirm"),
    path("shipments/", views.ReactShipmentsPageView.as_view(), name="shipments"),
    path("laboratory/", views.ReactLaboratoryPageView.as_view(), name="laboratory"),
    path("check-grade/", views.ReactCheckGradePageView.as_view(), name="check_grade"),
]