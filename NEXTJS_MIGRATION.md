# Next.js Migration Guide for SUQCD

## Overview

This guide migrates the working React frontend (using unpkg) to a production-ready Next.js build while preserving all business logic and styling.

## Migration Status

✅ **Completed:**
- Next.js project structure setup
- Core utilities and API functions migrated  
- Landing page with exact business logic preserved
- UniversalNavbar component with theme switching
- Django integration for serving Next.js builds
- Authentication and user management
- Error handling and toast systems

🔄 **In Progress:**
- Additional pages (laboratory, shipments, check-grade, etc.)
- Form components and validations

## Architecture

### Current Working System (react_frontend)
- Django templates with React via unpkg CDN
- 900+ lines of utilities in base template
- Business logic embedded in templates
- Working authentication, theme management, caching

### New Next.js System (nextjs_frontend)  
- Proper React components with modern hooks
- Separated utilities in `/lib` directory
- Component-based architecture in `/components`
- Same business logic, better maintainability

## Key Preservation Points

### 1. Exact Business Logic
- User authentication flow identical
- Permission checking preserved (is_manager, is_laboratory, is_traceability)
- Time-based greetings and user display
- All API endpoints and error handling

### 2. Exact Styling
- All Tailwind classes preserved exactly
- Same gradients, animations, responsive behavior
- Dark mode support maintained
- Loading states and transitions identical

### 3. All Utilities Preserved
- Theme management (light/dark/system)
- Expiry date calculations
- CSRF token handling
- Caching mechanisms
- Toast notification system

## Setup Instructions

### 1. Install Dependencies
```bash
cd nextjs_frontend
npm install
# If npm install times out, try: npm install --timeout=300000
```

### 2. Build for Production
```bash
cd nextjs_frontend
npm run build
```

### 3. Static Files Configuration
The Next.js build outputs to `/nextjs_frontend/build/` and Django serves it via:
- URL: `/nextjs/` (parallel to existing frontends)
- Static files: Served from the build directory
- User data injected server-side

### 4. Test the Migration
```bash
# Start Django server
python manage.py runserver

# Access Next.js frontend at:
http://localhost:8000/nextjs/

# Compare with current frontend at:
http://localhost:8000/
```

## Current File Structure

```
nextjs_frontend/
├── app/
│   ├── layout.js          # Root layout with theme support
│   ├── page.js            # Landing page (exact replica)
│   └── globals.css        # Tailwind CSS
├── components/
│   ├── layout/
│   │   └── UniversalNavbar.js  # Extracted navbar component
│   └── ui/
│       ├── Button.js      # Button components
│       └── LoadingSpinner.js   # Loading components
├── lib/
│   ├── api.js             # All API functions
│   └── utils.js           # All utility functions
├── next.config.mjs        # Next.js configuration for static export
├── package.json           # Dependencies
└── Django integration files
```

## Remaining Tasks

### 1. Complete Page Migration
Extract and convert these templates:
- `/laboratory/` → `app/laboratory/page.js`
- `/shipments/` → `app/shipments/page.js`  
- `/check-grade/` → `app/check-grade/page.js`
- `/login/` → `app/login/page.js`
- `/signup/` → `app/signup/page.js`

### 2. Component Library
Migrate remaining UI components:
- Form inputs (FloatingLabelInput, DateInput, TimeInput)
- Business components (GradeDisplay, PalletCard, etc.)
- Toast system integration

### 3. Production Deployment
- Update main URL routing to serve Next.js as primary frontend
- Static file handling optimization
- Performance testing and validation

## Benefits of Migration

### 1. Performance
- Proper bundling instead of unpkg CDN
- Tree-shaking and code splitting
- Optimized production builds
- Better caching strategies

### 2. Development Experience
- Modern React development
- Hot reloading during development
- Better error handling and debugging
- Component reusability

### 3. Production Readiness
- Static build output
- SEO optimization potential
- Better security (no external CDNs)
- Version control over dependencies

## Testing Strategy

### 1. Functionality Testing
- [ ] User authentication flow
- [ ] Permission-based navigation
- [ ] Theme switching (light/dark/system)
- [ ] API integration
- [ ] Error handling

### 2. Visual Testing
- [ ] Exact styling match with current frontend
- [ ] Responsive behavior on mobile/desktop
- [ ] Dark mode appearance
- [ ] Loading states and animations

### 3. Performance Testing
- [ ] Page load times
- [ ] Bundle size optimization
- [ ] API response handling
- [ ] Caching effectiveness

## Deployment Commands

```bash
# Development
cd nextjs_frontend
npm run dev

# Production build
cd nextjs_frontend  
npm run build

# Django server (serves both old and new frontends)
python manage.py runserver
```

## Rollback Plan

If issues arise, the current working React frontend remains available at:
- Main URL: `http://localhost:8000/` (current working system)
- v2 URL: `http://localhost:8000/v2/` (modular but broken)
- Legacy: `http://localhost:8000/legacy/` (original Django templates)

The Next.js version runs in parallel at `http://localhost:8000/nextjs/` for safe testing and gradual migration.

## Next Steps

1. **Complete pages migration** - Laboratory, Shipments, Check Grade
2. **Form components** - Extract complex form logic
3. **Testing** - Comprehensive functionality testing  
4. **Performance optimization** - Bundle analysis and optimization
5. **Production switch** - Update main URL to serve Next.js frontend