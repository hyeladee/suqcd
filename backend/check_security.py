#!/usr/bin/env python
"""
Security Configuration Checker for SUQCD
Run this script to verify your security settings are properly configured.
"""

import os
import sys
from pathlib import Path

# Add the project root to Python path
ROOT_DIR = Path(__file__).resolve().parent
sys.path.append(str(ROOT_DIR))

# Set Django settings
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'suqcd.settings')

import django
django.setup()

from django.conf import settings
from django.core.management import call_command


def check_production_security():
    """Check if security settings are production-ready"""
    
    print("SUQCD Security Configuration Check")
    print("=" * 50)
    
    issues = []
    warnings = []
    
    # Critical Security Checks
    print("\nCritical Security Settings:")
    
    # DEBUG
    if settings.DEBUG:
        issues.append("[ERROR] DEBUG is True - MUST be False in production")
    else:
        print("[OK] DEBUG is False")
    
    # SECRET_KEY
    if not settings.SECRET_KEY or len(settings.SECRET_KEY) < 50:
        issues.append("[ERROR] SECRET_KEY is too short or missing")
    else:
        print("[OK] SECRET_KEY is properly configured")
    
    # ALLOWED_HOSTS
    if not settings.ALLOWED_HOSTS or settings.ALLOWED_HOSTS == ['*']:
        issues.append("[ERROR] ALLOWED_HOSTS is not properly configured")
    else:
        print(f"[OK] ALLOWED_HOSTS: {settings.ALLOWED_HOSTS}")
    
    # SSL/HTTPS Settings (Production only)
    print("\nSSL/HTTPS Settings:")
    if not settings.DEBUG:
        if not getattr(settings, 'SECURE_SSL_REDIRECT', False):
            issues.append("[ERROR] SECURE_SSL_REDIRECT is not True")
        else:
            print("[OK] SECURE_SSL_REDIRECT is True")
        
        if not getattr(settings, 'SESSION_COOKIE_SECURE', False):
            issues.append("[ERROR] SESSION_COOKIE_SECURE is not True")
        else:
            print("[OK] SESSION_COOKIE_SECURE is True")
        
        if not getattr(settings, 'CSRF_COOKIE_SECURE', False):
            issues.append("[ERROR] CSRF_COOKIE_SECURE is not True")
        else:
            print("[OK] CSRF_COOKIE_SECURE is True")
    else:
        print("[WARN] SSL settings disabled in development mode")
    
    # CORS Settings
    print("\nCORS Configuration:")
    if hasattr(settings, 'CORS_ALLOW_ALL_ORIGINS') and settings.CORS_ALLOW_ALL_ORIGINS:
        issues.append("[ERROR] CORS_ALLOW_ALL_ORIGINS is True - security risk!")
    else:
        print("[OK] CORS_ALLOW_ALL_ORIGINS is False")
    
    if hasattr(settings, 'CORS_ALLOWED_ORIGINS'):
        print(f"[OK] CORS_ALLOWED_ORIGINS: {settings.CORS_ALLOWED_ORIGINS}")
        # Check for localhost in production
        if not settings.DEBUG:
            localhost_origins = [origin for origin in settings.CORS_ALLOWED_ORIGINS 
                               if 'localhost' in origin or '127.0.0.1' in origin]
            if localhost_origins:
                warnings.append(f"[WARN] Localhost origins in production: {localhost_origins}")
    
    # CSRF Settings
    print("\nCSRF Configuration:")
    if hasattr(settings, 'CSRF_TRUSTED_ORIGINS'):
        print(f"[OK] CSRF_TRUSTED_ORIGINS: {settings.CSRF_TRUSTED_ORIGINS}")
    
    # JWT Settings
    print("\nJWT Configuration:")
    if hasattr(settings, 'SIMPLE_JWT'):
        jwt_settings = settings.SIMPLE_JWT
        print(f"[OK] Access Token Lifetime: {jwt_settings.get('ACCESS_TOKEN_LIFETIME')}")
        print(f"[OK] Refresh Token Lifetime: {jwt_settings.get('REFRESH_TOKEN_LIFETIME')}")
        print(f"[OK] Rotate Refresh Tokens: {jwt_settings.get('ROTATE_REFRESH_TOKENS')}")
        print(f"[OK] Blacklist After Rotation: {jwt_settings.get('BLACKLIST_AFTER_ROTATION')}")
    
    # Database
    print("\nDatabase Configuration:")
    db_config = settings.DATABASES['default']
    if 'sqlite' in db_config['ENGINE']:
        warnings.append("[WARN] Using SQLite - consider PostgreSQL for production")
    else:
        print(f"[OK] Database Engine: {db_config['ENGINE']}")
    
    # Email
    print("\nEmail Configuration:")
    if hasattr(settings, 'EMAIL_BACKEND'):
        if 'console' in settings.EMAIL_BACKEND:
            warnings.append("[WARN] Using console email backend - configure SMTP for production")
        else:
            print(f"[OK] Email Backend: {settings.EMAIL_BACKEND}")
    
    # Security Headers
    print("\nSecurity Headers:")
    security_settings = [
        ('SECURE_BROWSER_XSS_FILTER', True),
        ('SECURE_CONTENT_TYPE_NOSNIFF', True),
        ('X_FRAME_OPTIONS', 'DENY'),
    ]
    
    for setting_name, expected_value in security_settings:
        actual_value = getattr(settings, setting_name, None)
        if actual_value == expected_value:
            print(f"[OK] {setting_name}: {actual_value}")
        else:
            if not settings.DEBUG:
                issues.append(f"[ERROR] {setting_name} should be {expected_value}, got {actual_value}")
            else:
                print(f"[WARN] {setting_name}: {actual_value} (development mode)")
    
    # Middleware
    print("\nSecurity Middleware:")
    required_middleware = [
        'corsheaders.middleware.CorsMiddleware',
        'django.middleware.security.SecurityMiddleware',
        'django.middleware.csrf.CsrfViewMiddleware',
        'django.middleware.clickjacking.XFrameOptionsMiddleware',
    ]
    
    for middleware in required_middleware:
        if middleware in settings.MIDDLEWARE:
            print(f"[OK] {middleware}")
        else:
            issues.append(f"[ERROR] Missing middleware: {middleware}")
    
    # Custom security middleware
    custom_middleware = [
        'suqcd.security.SecurityHeadersMiddleware',
        'suqcd.security.APISecurityMiddleware',
    ]
    
    for middleware in custom_middleware:
        if middleware in settings.MIDDLEWARE:
            print(f"[OK] {middleware}")
        else:
            warnings.append(f"[WARN] Consider enabling: {middleware}")
    
    # Summary
    print("\n" + "=" * 50)
    print("Security Check Summary")
    print("=" * 50)
    
    if issues:
        print(f"\nCRITICAL ISSUES ({len(issues)}):")
        for issue in issues:
            print(f"  {issue}")
    
    if warnings:
        print(f"\nWARNINGS ({len(warnings)}):")
        for warning in warnings:
            print(f"  {warning}")
    
    if not issues and not warnings:
        print("\nAll security checks passed!")
    elif not issues:
        print("\nNo critical security issues found!")
        print("Consider addressing the warnings above.")
    else:
        print(f"\nFound {len(issues)} critical security issues!")
        print("Please fix these issues before deploying to production.")
    
    print(f"\nEnvironment: {'Development' if settings.DEBUG else 'Production'}")
    return len(issues) == 0


if __name__ == "__main__":
    try:
        check_production_security()
    except Exception as e:
        print(f"[ERROR] Error running security check: {e}")
        sys.exit(1)