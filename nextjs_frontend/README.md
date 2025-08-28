# SUQCD Quality Control - Next.js Frontend

This is the Next.js frontend for the SUQCD Quality Control system, completely ported from the existing React frontend with **functional parity**.

## Features

- **Landing Page**: Dashboard with stats and navigation cards
- **Laboratory Module**: Batch management with hourly analysis
- **Shipments Module**: Pallet tracking and shipment management
- **Authentication**: JWT + session-based auth with Django backend
- **Theme Management**: Light/Dark/System theme support
- **Responsive Design**: Mobile-first responsive interface
- **Real-time Updates**: Auto-grading and live feedback
- **Draft System**: Local storage for unsaved work
- **Error Handling**: Comprehensive error management

## Architecture

- **Next.js 15.5.0** with App Router
- **React 19.1.0** with modern hooks
- **Tailwind CSS** for styling with dark mode
- **Independent Node Environment** (separate from Django)
- **API Integration** with Django REST API
- **Context-based State Management**

## Setup Instructions

### 1. Environment Configuration

Create `.env.local` file:
```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_APP_NAME=SUQCD Quality Control
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Django Backend Configuration

Ensure your Django backend has CORS configured:

```python
# settings.py
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",  # Next.js dev server
    # Add your production domains
]

CORS_ALLOW_CREDENTIALS = True

CSRF_TRUSTED_ORIGINS = [
    "http://localhost:3000",
    # Add your production domains
]
```

### 4. Start Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

### 5. Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
nextjs_frontend/
├── app/                      # App Router pages
│   ├── laboratory/          # Laboratory module
│   ├── shipments/           # Shipments module  
│   ├── login/              # Authentication
│   ├── signup/             # User registration
│   ├── layout.js           # Root layout
│   └── page.js             # Landing page
├── components/             # Reusable components
│   ├── laboratory/         # Lab-specific components
│   ├── shipments/          # Shipment-specific components
│   └── UniversalNavbar.js  # Global navigation
├── contexts/               # React contexts
│   ├── AuthContext.js      # Authentication state
│   ├── ThemeContext.js     # Theme management
│   └── ToastContext.js     # Notifications
├── lib/                    # Utilities
│   ├── api.js              # API functions
│   └── utils.js            # Helper functions
└── public/                 # Static assets
```

## Component Mapping

### Original → Next.js Port

- `landing.js` → `app/page.js`
- `laboratory.js` → `app/laboratory/page.js` + `components/laboratory/`
- `shipments.js` → `app/shipments/page.js` + `components/shipments/`
- Global utilities → `lib/` and `contexts/`

### Key Components

1. **HourlyAnalysisCard**: Lab analysis input with auto-grading
2. **BatchEditor**: Batch creation and management
3. **PalletCard**: Pallet data entry with datecode generation
4. **ShipmentEditor**: Complete shipment management
5. **UniversalNavbar**: Global navigation with theme toggle

## API Integration

All API calls maintained exactly as in original:
- JWT authentication with refresh token handling
- Session-based auth fallback
- Comprehensive error handling
- Master data caching
- Real-time grade checking

## Business Logic Preservation

All business logic ported without changes:
- **Grade Checking**: CO₂, T.Acid, Brix validation
- **Expiry Date Calculation**: Container-specific logic (PET/RGB/MD/AQF)
- **Batch Number Validation**: Format enforcement
- **Shipment Rules**: M-grade validation requirements
- **Datecode Generation**: Production tracking codes

## State Management

- **AuthContext**: User authentication state
- **ThemeContext**: Dark mode and theme preferences  
- **ToastContext**: Global notifications
- **Local Storage**: Drafts and caching
- **URL Hash Navigation**: Deep linking support

## Styling & Themes

- **Tailwind CSS**: Utility-first styling
- **Dark Mode**: System/manual theme switching
- **Responsive**: Mobile-first design
- **Animations**: Smooth transitions and loading states
- **Accessibility**: WCAG compliant components

## Testing & Quality

- **Functional Parity**: Zero differences from React frontend
- **Error Boundaries**: Comprehensive error handling
- **Loading States**: Progressive loading indicators
- **Form Validation**: Client-side validation with server feedback
- **Browser Compatibility**: Modern browsers supported

## Deployment

### Environment Variables for Production

```bash
NEXT_PUBLIC_API_URL=https://your-django-backend.com
NEXT_PUBLIC_APP_NAME=SUQCD Quality Control
```

### Docker Deployment (Optional)

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## Migration Notes

This Next.js frontend is a complete 1:1 port of the React frontend:
- **No functional changes**: Every feature works identically
- **Same workflows**: User experience is preserved
- **Same business rules**: All validation and calculations maintained
- **Same API integration**: Compatible with existing Django backend
- **Enhanced architecture**: Better performance with SSR and modern React

The codebase follows the recommendation: **functional parity first**, architectural improvements second.
