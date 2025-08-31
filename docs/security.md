# Security Configuration Guide

## Overview
This document outlines the comprehensive security measures implemented in the SUQCD application for production deployment with cross-domain frontend support.

## 🔒 Security Features Implemented

### 1. CORS (Cross-Origin Resource Sharing)
- **Purpose**: Allows secure API access from different domains
- **Configuration**: `CORS_ALLOWED_ORIGINS` in settings.py
- **Current Settings**:
  - Development: localhost:3000, localhost:3001, localhost:8001
  - Production: Add your frontend domain to the list

```python
# Add your production domain here
CORS_ALLOWED_ORIGINS = [
    "https://yourdomain.com",  # Replace with your actual domain
]
```

### 2. CSRF Protection
- **Purpose**: Prevents Cross-Site Request Forgery attacks
- **Configuration**: Supports cross-domain requests while maintaining security
- **Settings**:
  - `CSRF_TRUSTED_ORIGINS`: Domains allowed to send CSRF tokens
  - `CSRF_COOKIE_HTTPONLY = False`: Frontend needs access for API calls
  - `CSRF_COOKIE_SAMESITE = 'Lax'`: Balanced security and functionality

### 3. JWT Security
- **Access Token Lifetime**: 60 minutes
- **Refresh Token Lifetime**: 7 days
- **Token Rotation**: Enabled for enhanced security
- **Blacklisting**: Old tokens are blacklisted after rotation

### 4. Password Security
- Minimum 8 characters
- Prevents common passwords
- Prevents passwords similar to username
- Prevents entirely numeric passwords

### 5. Security Headers
- **X-Content-Type-Options**: `nosniff`
- **X-Frame-Options**: `DENY` (production) / `SAMEORIGIN` (development)
- **X-XSS-Protection**: `1; mode=block`
- **Referrer-Policy**: `same-origin`
- **HSTS**: 1 year with subdomains (production only)
- **Permissions-Policy**: Restricts access to sensitive APIs

### 6. API Security
- **Rate Limiting**: 100/hour for anonymous, 1000/hour for authenticated users
- **Request Monitoring**: Logs suspicious patterns
- **Cache Headers**: Prevents caching of sensitive API responses

### 7. Session Security
- **Session Age**: 24 hours
- **Expire on Browser Close**: Enabled
- **HTTP Only**: Enabled (prevents XSS access)
- **Secure**: HTTPS only in production

## 🚀 Production Deployment Checklist

### Before Going Live:

1. **Update Domain Settings**:
   ```python
   # In settings.py, replace with your actual domains
   CORS_ALLOWED_ORIGINS = [
       "https://yourdomain.com",
   ]
   
   CSRF_TRUSTED_ORIGINS = [
       "https://yourdomain.com",
   ]
   ```

2. **Environment Variables**:
   ```bash
   DEBUG=False
   SECRET_KEY=your-super-secret-key-here
   ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com
   EMAIL_HOST=your-smtp-server
   EMAIL_HOST_USER=your-email
   API_KEY=your-email-password
   DEFAULT_FROM_EMAIL=noreply@yourdomain.com
   ```

3. **Enable Rate Limiting**:
   ```python
   # Uncomment in MIDDLEWARE
   "suqcd.security.RateLimitMiddleware",
   ```

4. **SSL Certificate**: Ensure HTTPS is properly configured

5. **Database Security**: Use strong passwords and restrict access

## 🛡️ Frontend Integration

### For React/Next.js Frontend:

1. **API Calls with CSRF**:
   ```javascript
   // Get CSRF token
   const csrfToken = document.querySelector('[name=csrfmiddlewaretoken]').value;
   
   // Include in API requests
   fetch('/api/endpoint/', {
     method: 'POST',
     headers: {
       'Content-Type': 'application/json',
       'X-CSRFToken': csrfToken,
       'Authorization': `Bearer ${accessToken}`, // For JWT
     },
     credentials: 'include', // Include cookies
     body: JSON.stringify(data),
   })
   ```

2. **JWT Token Management**:
   ```javascript
   // Store tokens securely
   localStorage.setItem('access_token', accessToken);
   localStorage.setItem('refresh_token', refreshToken);
   
   // Include in requests
   headers: {
     'Authorization': `Bearer ${accessToken}`,
   }
   ```

## 🔍 Security Monitoring

### Logs to Monitor:
- Failed login attempts
- Suspicious API requests
- Rate limit violations
- CSRF failures
- JWT token issues

### Security Event Logging:
- All security events are logged to Django's security logger
- Check logs regularly for suspicious activities
- Set up alerts for critical security events

## 🚨 Security Incident Response

1. **Immediately**:
   - Change SECRET_KEY
   - Revoke all JWT tokens
   - Check access logs

2. **Investigation**:
   - Review security logs
   - Check for data breaches
   - Identify attack vectors

3. **Recovery**:
   - Patch vulnerabilities
   - Update security measures
   - Notify affected users if necessary

## 📝 Regular Security Tasks

### Weekly:
- Review security logs
- Check for failed login attempts
- Monitor API usage patterns

### Monthly:
- Update dependencies
- Review and rotate secrets
- Security audit of new features

### Quarterly:
- Full security assessment
- Penetration testing
- Review and update security policies

## 🔧 Additional Security Recommendations

1. **Database**: 
   - Use connection pooling
   - Regular backups with encryption
   - Restrict database access by IP

2. **Server**:
   - Keep OS and packages updated
   - Use firewall rules
   - Disable unnecessary services

3. **Monitoring**:
   - Set up monitoring and alerting
   - Use application performance monitoring
   - Regular security scans

4. **Backups**:
   - Regular automated backups
   - Test backup restoration
   - Encrypt backup data

## 📞 Security Contacts

- **Development Team**: [Your team contact]
- **Security Team**: [Security team contact]
- **Emergency Contact**: [Emergency contact]

---

**Last Updated**: August 2025
**Next Review**: September 2025