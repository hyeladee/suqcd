# React Frontend for SUQCD

This Django app provides a modern React-based frontend for the SUQCD (7up Quality Control) system, served directly from Django templates using unpkg CDN for React and Babel.

## Overview

The React frontend provides the same functionality as the original Django template-based frontend but with a modern, responsive React interface that:

- Uses React 18 via unpkg CDN
- Integrates with existing Django APIs
- Maintains role-based access control
- Supports dark/light theme switching
- Provides real-time API integration with full CRUD operations

## Architecture

### Technology Stack
- **React 18** (via unpkg CDN)
- **Babel** (for JSX transpilation)
- **Tailwind CSS** (via CDN)
- **Lucide React Icons** (via unpkg)
- **Django REST Framework** (backend APIs)

### File Structure
```
react_frontend/
├── templates/react_frontend/
│   ├── base_react.html          # Base template with React setup
│   ├── landing.html             # Landing page template
│   ├── laboratory.html          # Laboratory page template
│   └── shipments.html           # Shipments page template
├── views.py                     # Django views for serving React pages
├── urls.py                      # URL configuration
└── README.md                    # This file

static/react_frontend/js/
├── landing.js                   # Landing page React component
├── laboratory.js               # Laboratory management component
└── shipments.js                # Shipments management component
```

## Features

### 1. Landing Page (`/react/`)
- **Modern Dashboard**: Clean, responsive design with feature cards
- **Role-based Navigation**: Shows only modules the user has access to
- **Quick Stats**: Real-time statistics from the API
- **Feature Overview**: Comprehensive description of system capabilities

### 2. Shipments Page (`/react/shipments/`)
- **Full CRUD Operations**: Create, read, update, delete shipments
- **Pallet Management**: Add/remove/edit individual pallets
- **API Integration**: Real-time sync with `/api/trace/shipments/`
- **Auto-calculations**: Expiry dates, grade checking, datecode generation
- **Hash Navigation**: URL-based routing (e.g., `#edit/123`, `#new`)

### 3. Laboratory Page (`/react/laboratory/`)
- **Batch Management**: Full batch lifecycle management
- **Hourly Analysis**: Add/edit lab measurements (CO₂, TA, Brix)
- **Spec Compliance**: Real-time validation against batch specifications
- **Auto-grading**: Automatic quality grade assignment based on values
- **API Integration**: Full sync with `/api/lab/batches/` and `/api/lab/hourly-analysis/`

## Key Components

### Authentication & Permissions
- Uses Django's existing authentication system
- Respects group-based permissions (Laboratory, Traceability, Manager)
- Seamless integration with existing user management

### API Integration
- Full integration with SUQCD REST APIs
- Automatic CSRF token handling
- Global error handling with toast notifications
- Real-time data synchronization

### User Experience
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Dark Mode Support**: Automatic theme detection and manual toggle
- **Toast Notifications**: Success/error feedback for all operations
- **Loading States**: Proper loading indicators for async operations
- **Form Validation**: Client-side validation with server-side backup

## URL Structure

| URL | View | Description | Permissions |
|-----|------|-------------|-------------|
| `/react/` | `ReactLandingPageView` | Main dashboard | All users |
| `/react/laboratory/` | `ReactLaboratoryPageView` | Lab management | Laboratory, Manager |
| `/react/shipments/` | `ReactShipmentsPageView` | Shipment tracking | Traceability, Manager |

## Development Notes

### Why This Approach?
1. **No Build Process**: Uses unpkg CDN for React, eliminating need for webpack/npm
2. **Django Integration**: Leverages existing authentication, permissions, and APIs
3. **Progressive Enhancement**: Can coexist with existing Django templates
4. **Easy Deployment**: No additional build or deployment steps required

### CDN Dependencies
- React 18 (Development version for debugging)
- ReactDOM 18
- Babel Standalone (for JSX compilation)
- Tailwind CSS
- Lucide icons

### API Endpoints Used
- `/api/trace/shipments/` - Shipment CRUD operations
- `/api/trace/grades/` - Grade reference data
- `/api/trace/lines/` - Production line reference
- `/api/trace/truck-types/` - Truck type reference
- `/api/trace/flavours/` - Flavour reference data
- `/api/trace/check-grade/` - Grade verification
- `/api/lab/batches/` - Batch CRUD operations
- `/api/lab/hourly-analysis/` - Lab analysis CRUD

## Usage

### For Users
1. Navigate to `/react/` for the main dashboard
2. Use the navigation cards to access different modules
3. The interface automatically adapts based on user permissions
4. All data is saved in real-time through the API

### For Developers
1. React components are in `static/react_frontend/js/`
2. Templates are in `react_frontend/templates/react_frontend/`
3. All components use functional React with hooks
4. Global utilities are available via `window.fetchFromAPI` and `window.SUQCD_USER_DATA`

## Future Enhancements

When ready to migrate to a full Next.js build:
1. Extract React components from the current inline approach
2. Set up proper npm/webpack build process
3. Implement proper routing with React Router
4. Add TypeScript for better type safety
5. Implement proper state management (Redux/Zustand)

This current implementation serves as an excellent bridge between Django templates and a full React application, providing immediate benefits while maintaining simplicity.