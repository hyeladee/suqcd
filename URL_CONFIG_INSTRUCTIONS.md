# Django URL Configuration for SUQCD v2

## Step 1: Add v2 app to Django settings

Add to your `INSTALLED_APPS` in `settings.py`:

```python
INSTALLED_APPS = [
    # ... existing apps ...
    'react_frontend',      # Original v1 app
    'react_frontend_v2',   # New v2 app
    # ... other apps ...
]
```

## Step 2: Update your main project's `urls.py`

Add the v2 URL patterns to your main project's `urls.py`:

```python
# In your main project's urls.py (e.g., suqcd/urls.py)
from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    
    # Existing v1 routes (keep these for backward compatibility)
    path('', include('react_frontend.urls')),
    path('react/', include('react_frontend.urls')),
    
    # New v2 routes
    path('v2/', include('react_frontend_v2.urls')),
    
    # API routes (shared between v1 and v2)
    path('api/', include('your_api_app.urls')),
    
    # Other existing routes...
]
```

## Step 3: Access the new v2 frontend

Once configured, you can access the new v2 frontend at:

### 🎯 **Main Pages**
- **Landing Page**: `http://localhost:8000/v2/`
- **Demo/Showcase**: `http://localhost:8000/v2/demo/`
- **Check Grade**: `http://localhost:8000/v2/check-grade/`
- **Laboratory**: `http://localhost:8000/v2/laboratory/`
- **Shipments**: `http://localhost:8000/v2/shipments/`

### 🔐 **Authentication Pages**
- **Login**: `http://localhost:8000/v2/login/`
- **Signup**: `http://localhost:8000/v2/signup/`
- **Password Reset**: `http://localhost:8000/v2/password-reset/`

## Step 4: Compare v1 vs v2

- **Original v1**: `http://localhost:8000/`
- **New v2**: `http://localhost:8000/v2/`
- **Demo Page**: `http://localhost:8000/v2/demo/`

## Migration Strategy

### Phase 1: Side-by-side deployment ✅
- Both v1 and v2 run simultaneously
- Users can test v2 while v1 remains active
- Zero downtime deployment

### Phase 2: Gradual migration (optional)
- Update specific URLs to point to v2
- Example: Change login redirects to `/v2/check-grade/`

### Phase 3: Full migration (when ready)
- Update main URL patterns:
  ```python
  # Change from:
  path('', include('react_frontend.urls')),
  # To:
  path('', include('react_frontend_v2.urls')),
  ```

## Benefits of v2 URLs

✅ **Safe testing** - v1 remains untouched  
✅ **Easy comparison** - side-by-side functionality  
✅ **Zero risk** - can rollback instantly  
✅ **User choice** - gradual adoption possible  
✅ **Development friendly** - both versions active  

## Technical Notes

- **Same API endpoints** - v2 uses identical backend APIs
- **Same authentication** - shares login sessions with v1
- **Same permissions** - inherits all access controls
- **Same data** - no database changes required
- **Same functionality** - identical behavior, better code

The v2 system is now ready to use! 🚀