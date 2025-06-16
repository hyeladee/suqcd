from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    # Admin Dashboard
    path('suqcd-admin/', admin.site.urls),
    
    # Fronend URLs
    path('', include('frontend.urls', namespace='frontend')),
    path('auth/', include('authentication.urls', namespace='auth')),

    # Backend APIs
    #path('api/auth/', include('auth.api_urls', namespace='auth-api')),
    path('api/lab/', include('laboratory.urls', namespace='lab-api')),
    path('api/trace/', include('traceability.urls', namespace='trace-api')),
]