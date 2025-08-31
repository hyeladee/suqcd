# SUQCD Developer Guide

Comprehensive development documentation for the 7UP Quality Control Dashboard (SUQCD).

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Development Setup](#development-setup)
3. [Backend Development](#backend-development)
4. [Frontend Development](#frontend-development)
5. [API Documentation](#api-documentation)
6. [Security Implementation](#security-implementation)
7. [Testing & Quality Assurance](#testing--quality-assurance)
8. [Deployment Guide](#deployment-guide)
9. [Maintenance & Monitoring](#maintenance--monitoring)
10. [Contributing Guidelines](#contributing-guidelines)

---

## Architecture Overview

### Technology Stack

**Backend:**
- **Framework**: Django 5.2.5
- **API**: Django REST Framework
- **Database**: SQLite (dev) / PostgreSQL (prod)
- **Authentication**: JWT + Session-based
- **Server**: Uvicorn (ASGI)

**Frontend:**
- **Library**: React 18 (CDN-based)
- **Styling**: Tailwind CSS (CDN)
- **Transpiler**: Babel Standalone
- **Architecture**: Modular components with imports/exports
- **Versions**: v1 (legacy), v2 (modular)

**Infrastructure:**
- **Containerization**: Docker (multi-stage)
- **Deployment**: Fly.io
- **Static Files**: WhiteNoise
- **Email**: SMTP (production), Console (development)

### Project Structure

```
suqcd/
├── suqcd/                 # Django project settings
├── authentication/       # User management & auth
├── laboratory/           # Quality control testing
├── traceability/         # Shipment & pallet tracking
├── react_frontend/       # React v1 (legacy)
├── react_v2/            # React v2 (modular)
├── legacy_frontend/      # Original Django templates
├── requirements.txt      # Python dependencies
├── Dockerfile           # Container configuration
└── manage.py            # Django management
```

### Application Modules

1. **Authentication**: User management, JWT tokens, permissions
2. **Laboratory**: Batch management, hourly analysis, quality grades
3. **Traceability**: Shipments, pallets, product tracking
4. **React Frontend**: Modern UI with multiple versions

---

## Development Setup

### Prerequisites

```bash
# Required software
Python 3.13+
pip (latest)
Git
Docker (optional)
```

### Local Development

1. **Clone Repository**:
```bash
git clone <repository-url>
cd suqcd
```

2. **Create Virtual Environment**:
```bash
python -m venv venv
source venv/bin/activate  # Linux/Mac
# or
venv\Scripts\activate     # Windows
```

3. **Install Dependencies**:
```bash
pip install -r requirements.txt
```

4. **Environment Setup**:
```bash
cp .env.example .env
# Edit .env with your local settings
```

5. **Database Setup**:
```bash
python manage.py migrate
python manage.py createsuperuser
```

6. **Run Development Server**:
```bash
python manage.py runserver
```

### Environment Variables

```bash
# Development (.env)
DEBUG=True
SECRET_KEY=your-secret-key-here
ALLOWED_HOSTS=localhost,127.0.0.1,0.0.0.0
DATABASE_URL=sqlite:///db.sqlite3

# Production
DEBUG=False
SECRET_KEY=production-secret-key
ALLOWED_HOSTS=yourdomain.com
DATABASE_URL=postgresql://user:pass@host:port/db
```

---

## Backend Development

### Django Apps Structure

#### Authentication App

**Models**:
```python
# authentication/models.py
class CustomUser(AbstractUser):
    email = models.EmailField(unique=True)
    # Groups: Manager, Laboratory, Traceability
```

**Key Features**:
- JWT token-based API authentication
- Session-based web authentication  
- Role-based permissions
- Password reset functionality

#### Laboratory App

**Models**:
```python
# laboratory/models.py
class Batch:
    start_datetime = models.DateTimeField()
    flavour = models.ForeignKey(Flavour)
    batch_number = models.CharField(max_length=50)
    # Quality control parameters
    control_ta, control_brix, control_co2
    min_ta, max_ta, min_co2, max_co2, min_brix, max_brix

class HourlyAnalysis:
    batch = models.ForeignKey(Batch)
    co2 = models.DecimalField()  # CO₂ measurement
    t_acid = models.DecimalField()  # Titratable Acid
    brix = models.DecimalField()  # Sugar content
    grade = models.ForeignKey(Grade)  # A, B, or X
```

#### Traceability App

**Models**:
```python
# traceability/models.py
class Shipment:
    loading_date = models.DateField()
    truck_number = models.CharField(max_length=50)
    dealer = models.CharField(max_length=200)
    state = models.ForeignKey(State)

class Pallet:
    shipment = models.ForeignKey(Shipment)
    flavour = models.ForeignKey(Flavour)
    grade = models.ForeignKey(Grade)
    # Embedded datecode information
    bb_date, prod_date, line, prod_time
```

### API Endpoints

**Authentication**:
```python
POST /api/auth/login/           # JWT login
POST /api/auth/signup/          # User registration
GET  /api/auth/profile/         # Current user
POST /api/auth/logout/          # Logout
POST /api/auth/password-reset/  # Password reset request
```

**Laboratory**:
```python
GET    /api/lab/batches/              # List batches
POST   /api/lab/batches/              # Create batch
GET    /api/lab/batches/{id}/         # Batch detail
PUT    /api/lab/batches/{id}/         # Update batch
DELETE /api/lab/batches/{id}/         # Delete batch

GET    /api/lab/hourly-analysis/      # List analyses
POST   /api/lab/hourly-analysis/      # Create analysis
# CRUD operations available
```

**Traceability**:
```python
# Read-only endpoints
GET /api/trace/flavours/         # Product types
GET /api/trace/containers/       # Container types  
GET /api/trace/sizes/           # Package sizes
GET /api/trace/lines/           # Production lines
GET /api/trace/grades/          # Quality grades
GET /api/trace/states/          # Delivery states

# Full CRUD endpoints
GET/POST/PUT/DELETE /api/trace/shipments/  # Shipments
GET/POST/PUT/DELETE /api/trace/pallets/    # Pallets

# Custom endpoint
GET /api/trace/check-grade/     # Grade checking
```

### Permissions System

```python
# authentication/permissions.py
class LaboratoryOrManagerPermission:
    """Allow Laboratory users and Managers"""
    
class TraceabilityOrManagerPermission:
    """Allow Traceability users and Managers"""

# Usage in views
class BatchViewSet(viewsets.ModelViewSet):
    permission_classes = [LaboratoryOrManagerPermission]
```

### Custom Middleware

```python
# suqcd/security.py
class SecurityHeadersMiddleware:
    """Add security headers to responses"""
    
class APISecurityMiddleware:
    """API-specific security measures"""
    
class RateLimitMiddleware:
    """Rate limiting for API endpoints"""
```

---

## Frontend Development

### React v2 Architecture

The new modular architecture separates concerns and promotes reusability:

```
react_v2/templates/react_v2/
├── base_v2.html              # Base template
├── utils/                    # Utility modules
│   ├── core.html            # Core utilities
│   ├── theme.html           # Theme management
│   ├── api.html             # API functions
│   ├── auth.html            # Authentication
│   ├── cache.html           # Caching system
│   └── datetime.html        # Date/time utilities
├── components/              # Reusable components
│   ├── navbar.html          # Navigation bar
│   ├── loading.html         # Loading states
│   ├── form.html            # Form components
│   ├── modal.html           # Modal dialogs
│   └── table.html           # Data tables
└── pages/                   # Page templates
    ├── landing.html         # Landing page
    ├── login.html           # Login page
    └── ...                  # Other pages
```

### Component Development

#### Creating New Components

1. **Component Structure**:
```html
<!-- components/example.html -->
<script type="text/babel">
    const { ExampleComponent } = (() => {
        
        function ExampleComponent({ prop1, prop2, children }) {
            const [state, setState] = React.useState(initialValue);
            
            // Component logic here
            
            return React.createElement('div', {
                className: 'component-classes'
            }, children);
        }
        
        // Expose component globally
        window.SUQCD_COMPONENTS = {
            ...window.SUQCD_COMPONENTS,
            ExampleComponent
        };
        
        return { ExampleComponent };
    })();
</script>
```

2. **Using Components**:
```javascript
// In page templates
React.createElement(window.SUQCD_COMPONENTS.ExampleComponent, {
    prop1: 'value1',
    prop2: 'value2'
}, 'Child content');
```

#### Global Utilities

**Core Functions** (`window.SUQCD_UTILS`):
```javascript
getCookie(name)                    // Get CSRF token
showGlobalApiError(message)        // Show error toast
showGlobalApiSuccess(message)      // Show success toast
getUserDisplayName(user)           // Format user display name
formatDate(date)                   // Format date for display
formatDateTime(datetime)           // Format datetime for display
validateEmail(email)               // Email validation
validatePassword(password)         // Password validation
```

**API Functions** (`window.SUQCD_API`):
```javascript
fetch(endpoint, options)           // Basic API calls
fetchWithAuth(endpoint, options)   // Authenticated API calls
```

**Authentication** (`window.SUQCD_AUTH`):
```javascript
login(username, password)          // User login
signup(userData)                   // User registration
logout()                          // User logout
getCurrentUser(suppressErrors)     // Get current user
isAuthenticated(suppressErrors)    // Check auth status
```

**Theme Management** (`window.SUQCD_THEME`):
```javascript
toggle()                          // Cycle through themes
apply(theme)                      // Apply specific theme
current()                         // Get current theme
```

### Form Handling

```javascript
// Example form component usage
function ExampleForm() {
    const [formData, setFormData] = React.useState({
        field1: '',
        field2: ''
    });
    const [loading, setLoading] = React.useState(false);
    const [error, setError] = React.useState('');

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        if (error) setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        
        try {
            await window.SUQCD_API.fetchWithAuth('/api/endpoint/', {
                method: 'POST',
                body: JSON.stringify(formData)
            });
            // Handle success
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return React.createElement('form', { onSubmit: handleSubmit },
        React.createElement(window.SUQCD_COMPONENTS.FormField, {
            label: 'Field 1',
            name: 'field1',
            value: formData.field1,
            onChange: handleChange,
            required: true
        }),
        
        React.createElement(window.SUQCD_COMPONENTS.FormButton, {
            type: 'submit',
            loading,
            variant: 'primary'
        }, 'Submit')
    );
}
```

### Styling Guidelines

**Tailwind CSS Classes**:
```css
/* Common patterns */
.glass-effect {
    @apply bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm;
}

.card-style {
    @apply rounded-xl shadow-lg border border-gray-200/50 dark:border-gray-700/50;
}

.gradient-button {
    @apply bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800;
}
```

---

## API Documentation

### Authentication API

#### JWT Token Authentication

**Login**:
```http
POST /api/auth/login/
Content-Type: application/json

{
  "username": "your-username",
  "password": "your-password"
}
```

**Response**:
```json
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "user": {
    "id": 1,
    "username": "user",
    "email": "user@example.com",
    "groups": ["Laboratory"],
    "is_manager": false,
    "is_laboratory": true,
    "is_traceability": false
  }
}
```

**Using JWT Tokens**:
```http
Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...
```

### Laboratory API

#### Batch Management

**Create Batch**:
```http
POST /api/lab/batches/
Authorization: Bearer <token>
Content-Type: application/json

{
  "start_datetime": "2024-01-16T08:00:00Z",
  "flavour": 1,
  "batch_number": "B002",
  "control_ta": "3.60",
  "control_brix": "10.80",
  "control_co2": "4.25",
  "min_ta": "3.30",
  "max_ta": "3.90",
  "min_co2": "4.05",
  "max_co2": "4.45",
  "min_brix": "10.20",
  "max_brix": "11.20"
}
```

#### Hourly Analysis

**Create Analysis**:
```http
POST /api/lab/hourly-analysis/
Authorization: Bearer <token>
Content-Type: application/json

{
  "batch": 1,
  "co2": "4.18",
  "t_acid": "3.52",
  "brix": "10.30",
  "grade": 1,
  "bb_date": "2024-07-15",
  "prod_date": "2024-01-15",
  "line": 1,
  "prod_time": "10:00:00"
}
```

### Traceability API

#### Grade Checking

**Direct Batch Lookup**:
```http
GET /api/trace/check-grade/?batch_id=1&date=2024-01-15&time=09:00:00
Authorization: Bearer <token>
```

**Batch Identification**:
```http
GET /api/trace/check-grade/?flavour_id=1&batch_number=B001&date=2024-01-15&time=09:00:00
Authorization: Bearer <token>
```

**Response**:
```json
{
  "batch_id": 1,
  "grade": {
    "id": 1,
    "grade": "A",
    "name": "Grade A"
  }
}
```

### Error Handling

**Standard Error Response**:
```json
{
  "error": "User-friendly error message"
}
```

**HTTP Status Codes**:
- `200`: Success
- `201`: Created
- `400`: Bad Request
- `401`: Unauthorized
- `403`: Forbidden
- `404`: Not Found
- `500`: Internal Server Error

---

## Security Implementation

### Authentication & Authorization

#### JWT Configuration

```python
# settings.py
SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=60),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=7),
    'ROTATE_REFRESH_TOKENS': True,
    'BLACKLIST_AFTER_ROTATION': True,
    'UPDATE_LAST_LOGIN': True,
    'ALGORITHM': 'HS256',
    'SIGNING_KEY': SECRET_KEY,
}
```

#### Permission Classes

```python
# Custom permissions
class LaboratoryOrManagerPermission(BasePermission):
    def has_permission(self, request, view):
        return (
            request.user.is_authenticated and 
            (request.user.groups.filter(name='Laboratory').exists() or
             request.user.groups.filter(name='Manager').exists())
        )
```

### CORS & CSRF Configuration

```python
# settings.py
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "https://yourdomain.com",
]

CSRF_TRUSTED_ORIGINS = [
    "https://yourdomain.com",
]

CORS_ALLOW_CREDENTIALS = True
```

### Security Headers

```python
# Custom middleware
class SecurityHeadersMiddleware:
    def __call__(self, request):
        response = self.get_response(request)
        
        # Security headers
        response['X-Content-Type-Options'] = 'nosniff'
        response['X-Frame-Options'] = 'DENY'
        response['X-XSS-Protection'] = '1; mode=block'
        response['Referrer-Policy'] = 'same-origin'
        
        return response
```

### Rate Limiting

```python
# API throttling
REST_FRAMEWORK['DEFAULT_THROTTLE_RATES'] = {
    'anon': '100/hour',
    'user': '1000/hour'
}
```

### Production Security Checklist

- [ ] `DEBUG = False`
- [ ] Strong `SECRET_KEY`
- [ ] HTTPS enforced
- [ ] Database credentials secured
- [ ] CORS properly configured
- [ ] Rate limiting enabled
- [ ] Security headers implemented
- [ ] Input validation in place
- [ ] SQL injection protection
- [ ] XSS protection enabled

---

## Testing & Quality Assurance

### Backend Testing

#### Unit Tests

```python
# laboratory/tests.py
class BatchModelTest(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username='testuser',
            password='testpass'
        )
        self.flavour = Flavour.objects.create(
            flavour='TEST',
            container=container,
            size=size,
            sugar=False
        )
    
    def test_batch_creation(self):
        batch = Batch.objects.create(
            start_datetime=timezone.now(),
            flavour=self.flavour,
            batch_number='TEST001',
            min_ta='3.0',
            max_ta='4.0',
            min_co2='4.0',
            max_co2='5.0',
            created_by=self.user,
            updated_by=self.user
        )
        self.assertEqual(batch.batch_number, 'TEST001')
```

#### API Tests

```python
# laboratory/tests.py
class BatchAPITest(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username='testuser',
            password='testpass'
        )
        self.client.force_authenticate(user=self.user)
    
    def test_create_batch(self):
        url = '/api/lab/batches/'
        data = {
            'start_datetime': '2024-01-01T10:00:00Z',
            'flavour': self.flavour.id,
            'batch_number': 'API001',
            'min_ta': '3.0',
            'max_ta': '4.0',
            'min_co2': '4.0',
            'max_co2': '5.0'
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
```

### Frontend Testing

#### Manual Testing Checklist

**Authentication**:
- [ ] Login with valid credentials
- [ ] Login with invalid credentials
- [ ] Password reset flow
- [ ] Session timeout handling
- [ ] JWT token refresh

**Laboratory Module**:
- [ ] Create new batch
- [ ] Add hourly analysis
- [ ] Grade calculation
- [ ] Data validation
- [ ] Error handling

**Traceability Module**:
- [ ] Create shipment
- [ ] Add pallets
- [ ] Best before calculation
- [ ] Grade checking

### Running Tests

```bash
# Backend tests
python manage.py test

# Specific app tests
python manage.py test laboratory
python manage.py test authentication

# Coverage report
pip install coverage
coverage run --source='.' manage.py test
coverage report
coverage html
```

---

## Deployment Guide

### Docker Deployment

#### Dockerfile

```dockerfile
FROM python:3.13.3-slim as builder

ENV PYTHONDONTWRITEBYTECODE 1
ENV PYTHONUNBUFFERED 1

WORKDIR /app

# Install dependencies
RUN apt-get update && apt-get install -y gcc libpq-dev
COPY requirements.txt .
RUN pip install --upgrade pip && pip install -r requirements.txt

# Copy source
COPY . .

# Production image
FROM python:3.13.3-slim
WORKDIR /app
RUN apt-get update && apt-get install -y libpq-dev
COPY --from=builder /usr/local /usr/local
COPY --from=builder /app /app

ENV DJANGO_SETTINGS_MODULE=suqcd.settings
EXPOSE 8000

CMD ["sh", "-c", "python manage.py migrate --noinput && python manage.py collectstatic --noinput && uvicorn suqcd.asgi:application --host 0.0.0.0 --port 8000"]
```

#### Docker Commands

```bash
# Build image
docker build -t suqcd .

# Run container
docker run -p 8000:8000 \
  -e DEBUG=False \
  -e SECRET_KEY=your-secret-key \
  -e DATABASE_URL=your-database-url \
  suqcd
```

### Fly.io Deployment

#### fly.toml

```toml
app = "your-app-name"
primary_region = "fra"

[build]
  dockerfile = "Dockerfile"

[env]
  PORT = "8000"

[[services]]
  internal_port = 8000
  protocol = "tcp"

  [[services.ports]]
    handlers = ["http"]
    port = 80

  [[services.ports]]
    handlers = ["tls", "http"]
    port = 443
```

#### Deployment Commands

```bash
# Install Fly CLI
curl -L https://fly.io/install.sh | sh

# Login and deploy
fly auth login
fly launch
fly deploy

# Set secrets
fly secrets set SECRET_KEY=your-secret-key
fly secrets set DATABASE_URL=your-database-url
```

### Environment Configuration

#### Production Settings

```python
# Production-specific settings
if not DEBUG:
    SECURE_SSL_REDIRECT = True
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    SECURE_BROWSER_XSS_FILTER = True
    SECURE_CONTENT_TYPE_NOSNIFF = True
    SECURE_HSTS_SECONDS = 31536000
    SECURE_HSTS_INCLUDE_SUBDOMAINS = True
    SECURE_HSTS_PRELOAD = True
```

### Database Migration

```bash
# Run migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Collect static files
python manage.py collectstatic --noinput
```

---

## Maintenance & Monitoring

### Health Checks

#### Django Health Check Endpoint

```python
# Add to urls.py
from django.http import JsonResponse
from django.db import connections

def health_check(request):
    try:
        # Check database connection
        db_conn = connections['default']
        db_conn.cursor()
        
        return JsonResponse({
            'status': 'healthy',
            'database': 'connected',
            'timestamp': timezone.now().isoformat()
        })
    except Exception as e:
        return JsonResponse({
            'status': 'unhealthy',
            'error': str(e)
        }, status=500)
```

### Monitoring

#### Application Metrics

```python
# Add to middleware or views
import logging
import time

logger = logging.getLogger('suqcd.metrics')

class MetricsMiddleware:
    def __call__(self, request):
        start_time = time.time()
        response = self.get_response(request)
        end_time = time.time()
        
        # Log request metrics
        logger.info({
            'method': request.method,
            'path': request.path,
            'status_code': response.status_code,
            'duration': end_time - start_time,
            'user_id': getattr(request.user, 'id', None)
        })
        
        return response
```

#### Database Performance

```sql
-- Monitor slow queries
SELECT query, calls, total_time, mean_time
FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 10;

-- Monitor database connections
SELECT count(*) as connections, state
FROM pg_stat_activity
GROUP BY state;
```

### Backup Strategy

#### Database Backup

```bash
# PostgreSQL backup
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d_%H%M%S).sql

# Restore
psql $DATABASE_URL < backup_file.sql
```

#### File Backup

```bash
# Static files and media
tar -czf static_backup_$(date +%Y%m%d).tar.gz staticfiles/
tar -czf media_backup_$(date +%Y%m%d).tar.gz media/
```

### Log Management

#### Logging Configuration

```python
# settings.py
LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'formatters': {
        'verbose': {
            'format': '{levelname} {asctime} {module} {process:d} {thread:d} {message}',
            'style': '{',
        },
    },
    'handlers': {
        'file': {
            'level': 'INFO',
            'class': 'logging.FileHandler',
            'filename': 'suqcd.log',
            'formatter': 'verbose',
        },
        'console': {
            'level': 'DEBUG',
            'class': 'logging.StreamHandler',
            'formatter': 'verbose',
        },
    },
    'loggers': {
        'suqcd': {
            'handlers': ['file', 'console'],
            'level': 'INFO',
            'propagate': False,
        },
    },
}
```

### Performance Optimization

#### Database Optimization

```python
# Use select_related and prefetch_related
batches = Batch.objects.select_related('flavour', 'created_by').prefetch_related('hourly_analysis')

# Database indexing
class Meta:
    indexes = [
        models.Index(fields=['batch_number', 'start_datetime']),
        models.Index(fields=['prod_date', 'prod_time']),
    ]
```

#### Caching

```python
# settings.py
CACHES = {
    'default': {
        'BACKEND': 'django.core.cache.backends.redis.RedisCache',
        'LOCATION': 'redis://127.0.0.1:6379/1',
    }
}

# In views
from django.views.decorators.cache import cache_page

@cache_page(60 * 15)  # 15 minutes
def api_view(request):
    # Cached for 15 minutes
    pass
```

---

## Contributing Guidelines

### Code Standards

#### Python Code Style

```python
# Follow PEP 8
# Use meaningful variable names
# Add docstrings to functions and classes

class BatchViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing Batch objects.
    
    Provides CRUD operations for laboratory batches
    with automatic user tracking.
    """
    queryset = Batch.objects.all()
    serializer_class = BatchSerializer
    permission_classes = [LaboratoryOrManagerPermission]
    
    def perform_create(self, serializer):
        """Save the batch with current user as creator."""
        serializer.save(
            created_by=self.request.user,
            updated_by=self.request.user
        )
```

#### JavaScript Code Style

```javascript
// Use descriptive function names
// Keep components focused and small
// Add comments for complex logic

function calculateBestBeforeDate(flavourObj, prodDateISO) {
    /**
     * Calculate expiry date based on product type and production date.
     * 
     * @param {Object} flavourObj - Flavour information
     * @param {string} prodDateISO - Production date in ISO format
     * @returns {string} Best before date in ISO format
     */
    
    if (!flavourObj || !prodDateISO) {
        throw new Error('Invalid arguments provided');
    }
    
    // Implementation here...
}
```

### Git Workflow

#### Branch Strategy

```bash
# Main branches
main          # Production-ready code
develop       # Integration branch

# Feature branches
feature/lab-improvements
feature/new-auth-system
hotfix/security-patch
```

#### Commit Messages

```bash
# Format: type(scope): description

feat(laboratory): add batch duplicate detection
fix(auth): resolve JWT token refresh issue
docs(api): update authentication documentation
refactor(frontend): modularize React components
test(laboratory): add batch creation tests
```

### Pull Request Process

1. **Create Feature Branch**:
```bash
git checkout -b feature/your-feature-name
git push -u origin feature/your-feature-name
```

2. **Make Changes**: Follow coding standards and write tests

3. **Create Pull Request**: Include description of changes

4. **Code Review**: Address reviewer feedback

5. **Merge**: Squash and merge after approval

### Documentation Requirements

- Update API documentation for new endpoints
- Add user guide sections for new features  
- Include code comments for complex logic
- Update deployment guides if needed

### Testing Requirements

- Unit tests for new models and functions
- API tests for new endpoints
- Frontend tests for new components
- Integration tests for complex workflows

---

## Troubleshooting Common Issues

### Development Issues

**Database Migration Errors**:
```bash
# Reset migrations (development only)
python manage.py migrate --fake-initial
python manage.py migrate
```

**Static Files Not Loading**:
```bash
# Collect static files
python manage.py collectstatic --clear
```

**CORS Errors**:
```python
# Add to CORS_ALLOWED_ORIGINS in settings.py
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
```

### Production Issues

**Memory Issues**:
```bash
# Monitor memory usage
docker stats
htop

# Optimize Django settings
DEBUG = False
CONN_MAX_AGE = 60
```

**Database Connection Pool**:
```python
# Use connection pooling
DATABASES['default']['CONN_MAX_AGE'] = 600
DATABASES['default']['OPTIONS'] = {
    'MAX_CONNS': 20
}
```

---

## Support & Resources

### Internal Resources

- **API Testing**: Use Django REST Framework browsable API
- **Admin Interface**: `/suqcd-admin/` for data management
- **Health Check**: `/health/` endpoint for monitoring

### External Resources

- [Django Documentation](https://docs.djangoproject.com/)
- [Django REST Framework](https://www.django-rest-framework.org/)
- [React Documentation](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)

### Getting Help

1. **Check logs** for error details
2. **Search existing issues** in repository
3. **Create detailed bug report** with:
   - Steps to reproduce
   - Expected vs actual behavior
   - Environment details
   - Error messages

---

*This developer guide is maintained alongside the codebase. Please update documentation when making significant changes.*

**Last Updated**: December 2024  
**Version**: 2.0