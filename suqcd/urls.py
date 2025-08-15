from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

urlpatterns = [
    # Admin Dashboard
    path("suqcd-admin/", admin.site.urls),
    # Frontend URLs (Original Django Templates)
    path("", include("frontend.urls", namespace="frontend")),
    # React Frontend URLs
    path("react/", include("react_frontend.urls", namespace="react_frontend")),
    # Authentication
    path("auth/", include("authentication.urls", namespace="auth")),
    # Backend APIs
    # path('api/auth/', include('auth.api_urls', namespace='auth-api')),
    path("api/lab/", include("laboratory.urls", namespace="lab-api")),
    path("api/trace/", include("traceability.urls", namespace="trace-api")),
    path("api/token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
]
