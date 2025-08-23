from django.shortcuts import render
from django.contrib.auth.decorators import login_required
from django.views.decorators.csrf import ensure_csrf_cookie
from django.http import JsonResponse

# Base view function that renders the unified app template
def render_v2_app(request, page_title="SUQCD v2"):
    """Render the unified v2 app template - using fixed template with all components"""
    return render(request, 'react_frontend_v2/app_fixed.html', {
        'page_title': page_title
    })

# Public pages (no auth required)
@ensure_csrf_cookie
def landing_view(request):
    """Landing/home page"""
    return render_v2_app(request, "Welcome - SUQCD v2")

@ensure_csrf_cookie  
def login_view(request):
    """Login page"""
    return render_v2_app(request, "Login - SUQCD v2")

@ensure_csrf_cookie
def signup_view(request):
    """Signup page"""
    return render_v2_app(request, "Sign Up - SUQCD v2")

@ensure_csrf_cookie
def password_reset_view(request):
    """Password reset page"""
    return render_v2_app(request, "Password Reset - SUQCD v2")

@ensure_csrf_cookie
def password_reset_confirm_view(request):
    """Password reset confirmation page"""
    return render_v2_app(request, "Reset Password - SUQCD v2")

# Protected pages (require authentication)
@login_required
@ensure_csrf_cookie
def check_grade_view(request):
    """Check grade page"""
    return render_v2_app(request, "Check Grade - SUQCD v2")

@login_required
@ensure_csrf_cookie  
def laboratory_view(request):
    """Laboratory page"""
    return render_v2_app(request, "Laboratory - SUQCD v2")

@login_required
@ensure_csrf_cookie
def shipments_view(request):
    """Shipments page"""
    return render_v2_app(request, "Shipments - SUQCD v2")

# Demo/comparison page
@ensure_csrf_cookie
def demo_view(request):
    """Demo page showing v1 vs v2 comparison"""
    return render(request, 'react_frontend_v2/demo.html')

# Test page for debugging - use working offline template
@ensure_csrf_cookie
def test_view(request):
    """Test page for debugging component loading"""
    return render(request, 'react_frontend_v2/app_offline.html')

# Debug page (no React)
@ensure_csrf_cookie
def debug_view(request):
    """Debug page using plain HTML"""
    return render(request, 'react_frontend_v2/debug.html')

# Offline test page
@ensure_csrf_cookie
def offline_view(request):
    """Offline React test page"""
    return render(request, 'react_frontend_v2/app_offline.html')