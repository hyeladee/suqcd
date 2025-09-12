"""
Custom Security Middleware for SUQCD Application
"""
import logging
from django.http import HttpResponseForbidden
from django.conf import settings


logger = logging.getLogger('django.security')


class SecurityHeadersMiddleware:
    """
    Adds additional security headers to all responses
    """
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)
        
        # Add security headers
        response['X-Content-Type-Options'] = 'nosniff'
        response['X-Frame-Options'] = getattr(settings, 'X_FRAME_OPTIONS', 'DENY')
        response['X-XSS-Protection'] = '1; mode=block'
        response['Referrer-Policy'] = getattr(settings, 'SECURE_REFERRER_POLICY', 'same-origin')
        
        # Add Permissions Policy (Feature Policy)
        response['Permissions-Policy'] = (
            'geolocation=(), '
            'microphone=(), '
            'camera=(), '
            'payment=(), '
            'usb=(), '
            'magnetometer=(), '
            'gyroscope=(), '
            'speaker=()'
        )
        
        return response


class APISecurityMiddleware:
    """
    Additional security checks for API endpoints
    """
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        # Check for suspicious patterns in API requests
        if request.path.startswith('/api/'):
            # Log suspicious activities
            if self._is_suspicious_request(request):
                logger.warning(
                    f"Suspicious API request from {request.META.get('REMOTE_ADDR')}: "
                    f"{request.method} {request.path}"
                )
        
        response = self.get_response(request)
        
        # Add API-specific headers
        if request.path.startswith('/api/'):
            response['Cache-Control'] = 'no-cache, no-store, must-revalidate'
            response['Pragma'] = 'no-cache'
            response['Expires'] = '0'
        
        return response
    
    def _is_suspicious_request(self, request):
        """
        Check for suspicious patterns in requests
        """
        suspicious_patterns = [
            '../', '..\\', 
            '<script', '</script>',
            'javascript:', 'vbscript:',
            'eval(', 'alert(',
            'union select', 'drop table',
            'exec(', 'system(',
        ]
        
        # Check query parameters
        query_string = request.META.get('QUERY_STRING', '').lower()
        for pattern in suspicious_patterns:
            if pattern in query_string:
                return True
        
        # Check POST data if available
        if request.method == 'POST' and hasattr(request, 'body'):
            try:
                body = request.body.decode('utf-8').lower()
                for pattern in suspicious_patterns:
                    if pattern in body:
                        return True
            except (UnicodeDecodeError, AttributeError):
                pass
        
        return False


class RateLimitMiddleware:
    """
    Simple rate limiting middleware
    """
    def __init__(self, get_response):
        self.get_response = get_response
        self.request_counts = {}
        self.time_window = 300  # 5 minutes
        self.max_requests = 1000  # per time window

    def __call__(self, request):
        if not settings.DEBUG:
            client_ip = self._get_client_ip(request)
            
            # Clean old entries
            import time
            current_time = time.time()
            self.request_counts = {
                ip: (count, timestamp) for ip, (count, timestamp) 
                in self.request_counts.items() 
                if current_time - timestamp < self.time_window
            }
            
            # Check rate limit
            if client_ip in self.request_counts:
                count, timestamp = self.request_counts[client_ip]
                if count > self.max_requests:
                    logger.warning(f"Rate limit exceeded for IP: {client_ip}")
                    return HttpResponseForbidden("Rate limit exceeded")
                self.request_counts[client_ip] = (count + 1, timestamp)
            else:
                self.request_counts[client_ip] = (1, current_time)
        
        return self.get_response(request)
    
    def _get_client_ip(self, request):
        """Get the real client IP address"""
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            return x_forwarded_for.split(',')[0].strip()
        return request.META.get('REMOTE_ADDR', '')