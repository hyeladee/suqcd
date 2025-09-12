from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from . import api_views

app_name = "auth_api"

urlpatterns = [
    path("login/", api_views.login_api, name="login"),
    path("signup/", api_views.signup_api, name="signup"),
    path("logout/", api_views.logout_api, name="logout"),
    path("profile/", api_views.user_profile_api, name="profile"),
    path("password-reset/", api_views.password_reset_request_api, name="password_reset_request"),
    path("password-reset/confirm/", api_views.password_reset_confirm_api, name="password_reset_confirm"),
    path("token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
]