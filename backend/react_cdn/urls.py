from django.urls import path
from . import views

app_name = "react_cdn"

urlpatterns = [
    path("debug-user/", views.debug_user_data, name="debug_user"),
    path("", views.ReactCdnLandingPageView.as_view(), name="landing"),
    path("login/", views.ReactCdnLoginPageView.as_view(), name="login"),
    path("signup/", views.ReactCdnSignupPageView.as_view(), name="signup"),
    path("password-reset/", views.ReactCdnPasswordResetPageView.as_view(), name="password_reset"),
    path("password-reset/confirm/<str:uid>/<str:token>/", views.ReactCdnPasswordResetConfirmPageView.as_view(), name="password_reset_confirm"),
    path("shipments/", views.ReactCdnShipmentsPageView.as_view(), name="shipments"),
    path("laboratory/", views.ReactCdnLaboratoryPageView.as_view(), name="laboratory"),
    path("check-grade/", views.ReactCdnCheckGradePageView.as_view(), name="check_grade"),
]