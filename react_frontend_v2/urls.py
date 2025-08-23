from django.urls import path
from . import views

app_name = 'react_frontend_v2'

urlpatterns = [
    # Main landing page
    path('', views.landing_view, name='landing'),
    
    # Authentication pages  
    path('login/', views.login_view, name='login'),
    path('signup/', views.signup_view, name='signup'),
    path('password-reset/', views.password_reset_view, name='password_reset'),
    path('password-reset-confirm/', views.password_reset_confirm_view, name='password_reset_confirm'),
    
    # Application pages
    path('check-grade/', views.check_grade_view, name='check_grade'),
    path('laboratory/', views.laboratory_view, name='laboratory'),
    path('shipments/', views.shipments_view, name='shipments'),
    
    # Demo/comparison page
    path('demo/', views.demo_view, name='demo'),
    path('test/', views.test_view, name='test'),
    path('debug/', views.debug_view, name='debug'),
    path('offline/', views.offline_view, name='offline'),
]