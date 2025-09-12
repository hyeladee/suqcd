from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView


admin.site.site_header = "Admin Portal"
admin.site.site_title = "7up QCD Admin Portal"
admin.site.index_title = "Welcome to 7up QC Dashboard"
# admin.site.site_url = "https://www.7upqcd.com"


urlpatterns = [
    # Admin Dashboard
    path("suqcd-admin/", admin.site.urls),
    # Legacy Frontend URLs (Original Django Templates)
    path("legacy/", include("legacy_frontend.urls", namespace="legacy_frontend")),
    # React Frontend URLs
    path("", include("react_frontend.urls", namespace="react_frontend")),
    path("cdn/", include("react_cdn.urls", namespace="react_cdn")),
    path("v2/", include("react_v2.urls", namespace="react_v2")),
    # Authentication
    path("auth/", include("authentication.urls", namespace="auth")),
    # Backend APIs
    path("api/auth/", include("authentication.api_urls", namespace="auth-api")),
    path("api/lab/", include("laboratory.urls", namespace="lab-api")),
    path("api/trace/", include("traceability.urls", namespace="trace-api")),
    path("api/token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
]
