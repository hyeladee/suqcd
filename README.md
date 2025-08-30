# SUQCD - 7UP Quality Control Dashboard

A comprehensive quality control management system for beverage production, featuring laboratory analysis tracking, traceability management, and automated grade verification.

![Version](https://img.shields.io/badge/version-2.0-blue.svg)
![Django](https://img.shields.io/badge/Django-5.2.5-green.svg)
![React](https://img.shields.io/badge/React-18-blue.svg)
![License](https://img.shields.io/badge/license-Proprietary-red.svg)

## 🎯 Overview

SUQCD (7UP Quality Control Dashboard) is a full-stack web application designed to streamline quality control processes in beverage manufacturing. It provides real-time tracking of production batches, hourly quality analysis, shipment management, and automated product grading.

### Key Features

- **🧪 Laboratory Management**: Batch tracking and hourly quality analysis (CO₂, Titratable Acid, Brix)
- **📦 Traceability System**: End-to-end product tracking from production to distribution
- **🎯 Automated Grading**: Real-time quality assessment and grade assignment
- **👥 Role-Based Access**: Secure authentication with Manager, Laboratory, and Traceability roles
- **📱 Responsive Design**: Optimized for desktop, tablet, and mobile devices
- **🌗 Dark Mode**: User-friendly interface with theme customization
- **🔒 Enterprise Security**: JWT authentication, CORS protection, and comprehensive security headers

## 🏗️ Architecture

### Technology Stack

**Backend:**
- **Django 5.2.5** - Web framework
- **Django REST Framework** - API development
- **PostgreSQL/SQLite** - Database
- **JWT Authentication** - Secure token-based auth
- **Uvicorn** - ASGI server

**Frontend:**
- **React 18** - User interface library
- **Tailwind CSS** - Utility-first styling
- **Babel Standalone** - JavaScript transpilation
- **Modular Architecture** - Component-based design

**Infrastructure:**
- **Docker** - Containerization
- **Fly.io** - Cloud deployment
- **WhiteNoise** - Static file serving

### Project Structure

```
suqcd/
├── 📁 suqcd/              # Django project configuration
├── 📁 authentication/    # User management & JWT auth
├── 📁 laboratory/        # Quality control testing
├── 📁 traceability/      # Shipment & product tracking
├── 📁 react_frontend/    # React v1 (legacy)
├── 📁 react_v2/         # React v2 (modular)
├── 📁 legacy_frontend/   # Original Django templates
├── 📄 requirements.txt   # Python dependencies
├── 📄 Dockerfile        # Container configuration
├── 📄 userguide.md      # End-user documentation
└── 📄 devguide.md       # Developer documentation
```

## 🚀 Quick Start

### Prerequisites

- Python 3.13+
- pip (latest version)
- Git
- Docker (optional)

### Installation

1. **Clone the repository:**
```bash
git clone <repository-url>
cd suqcd
```

2. **Set up virtual environment:**
```bash
python -m venv venv
source venv/bin/activate  # Linux/Mac
venv\Scripts\activate     # Windows
```

3. **Install dependencies:**
```bash
pip install -r requirements.txt
```

4. **Configure environment:**
```bash
cp .env.example .env
# Edit .env with your configuration
```

5. **Set up database:**
```bash
python manage.py migrate
python manage.py createsuperuser
```

6. **Run development server:**
```bash
python manage.py runserver
```

Visit `http://localhost:8000` to access the application.

### Docker Setup

```bash
# Build and run with Docker
docker build -t suqcd .
docker run -p 8000:8000 suqcd
```

## 📚 Documentation

### For Users
- **[User Guide](userguide.md)** - Complete end-user documentation
  - Getting started and navigation
  - Laboratory module usage
  - Traceability and shipment management
  - Grade checking procedures
  - Mobile access guide

### For Developers
- **[Developer Guide](devguide.md)** - Comprehensive technical documentation
  - Architecture overview
  - Development setup
  - API documentation
  - Security implementation
  - Deployment guide

### Quick Links
- **API Docs**: `/api/` (when running)
- **Admin Interface**: `/suqcd-admin/`
- **Health Check**: `/health/`

## 🔧 Configuration

### Environment Variables

```bash
# Development
DEBUG=True
SECRET_KEY=your-secret-key-here
ALLOWED_HOSTS=localhost,127.0.0.1
DATABASE_URL=sqlite:///db.sqlite3

# Production  
DEBUG=False
SECRET_KEY=production-secret-key
ALLOWED_HOSTS=yourdomain.com
DATABASE_URL=postgresql://user:pass@host:port/db
EMAIL_HOST=smtp.yourdomain.com
EMAIL_HOST_USER=noreply@yourdomain.com
API_KEY=your-email-api-key
```

### Database Configuration

**SQLite (Development):**
```python
DATABASE_URL=sqlite:///db.sqlite3
```

**PostgreSQL (Production):**
```python
DATABASE_URL=postgresql://user:password@host:port/database
```

## 🏢 Application Modules

### 🧪 Laboratory Module
- **Batch Management**: Create and track production batches
- **Hourly Analysis**: Record CO₂, Titratable Acid, and Brix measurements
- **Quality Grading**: Automatic grade assignment (A/B/X)
- **Trend Analysis**: Historical quality data review

### 📦 Traceability Module
- **Shipment Creation**: Manage truck dispatches and deliveries
- **Pallet Tracking**: Individual product unit management
- **Best Before Calculation**: Automated expiry date assignment
- **Distribution Tracking**: End-to-end product journey

### 👤 Authentication System
- **JWT Tokens**: Secure API authentication
- **Role-Based Access**: Manager, Laboratory, Traceability permissions
- **Password Reset**: Email-based password recovery
- **Session Management**: Secure user session handling

## 🎨 Frontend Architecture

### React v2 (Modular)
The new modular frontend architecture provides:

- **Component Reusability**: Shared UI components across pages
- **Utility Functions**: Global helper functions and API handlers
- **Theme Management**: Light/Dark/System theme support
- **Responsive Design**: Mobile-first responsive layouts
- **Error Handling**: Comprehensive error management and user feedback

### Component Structure
```
react_v2/templates/react_v2/
├── utils/           # Core utilities and API functions
├── components/      # Reusable UI components
└── pages/          # Page-specific templates
```

## 🔒 Security Features

- **JWT Authentication**: Secure token-based API access
- **CORS Protection**: Cross-origin request security
- **CSRF Protection**: Cross-site request forgery prevention
- **Rate Limiting**: API endpoint protection
- **Security Headers**: XSS, clickjacking, and content-type protection
- **Input Validation**: Comprehensive data validation and sanitization
- **Password Security**: Strong password requirements and hashing

## 🚀 Deployment

### Docker Deployment
```bash
docker build -t suqcd .
docker run -p 8000:8000 \
  -e DEBUG=False \
  -e SECRET_KEY=your-secret-key \
  -e DATABASE_URL=your-database-url \
  suqcd
```

### Fly.io Deployment
```bash
fly launch
fly deploy
fly secrets set SECRET_KEY=your-secret-key
fly secrets set DATABASE_URL=your-database-url
```

### Manual Deployment
1. Set environment variables
2. Run `python manage.py migrate`
3. Run `python manage.py collectstatic`
4. Start with `uvicorn suqcd.asgi:application`

## 🧪 Testing

Run the test suite:
```bash
# All tests
python manage.py test

# Specific app
python manage.py test laboratory

# With coverage
coverage run --source='.' manage.py test
coverage report
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow PEP 8 for Python code
- Write comprehensive tests for new features
- Update documentation for API changes
- Use semantic commit messages

## 📊 API Overview

### Authentication Endpoints
```
POST /api/auth/login/           # User login
POST /api/auth/signup/          # User registration  
GET  /api/auth/profile/         # Current user profile
POST /api/auth/logout/          # User logout
```

### Laboratory API
```
GET/POST    /api/lab/batches/              # Batch management
GET/POST    /api/lab/hourly-analysis/      # Quality analysis
```

### Traceability API
```
GET         /api/trace/flavours/           # Product types
GET         /api/trace/containers/         # Container types
GET/POST    /api/trace/shipments/         # Shipment management
GET         /api/trace/check-grade/        # Grade verification
```

## 🐛 Troubleshooting

### Common Issues

**Database Connection Error:**
```bash
# Check DATABASE_URL configuration
python manage.py dbshell
```

**Static Files Not Loading:**
```bash
python manage.py collectstatic --clear
```

**CORS Errors:**
```python
# Add your domain to CORS_ALLOWED_ORIGINS in settings.py
```

**JWT Token Issues:**
```bash
# Check token expiration and refresh logic
# Verify SECRET_KEY consistency
```

## 📈 Performance

- **Database Optimization**: Efficient queries with select_related and prefetch_related
- **Caching**: Built-in caching for frequently accessed data
- **Static Files**: Optimized delivery with WhiteNoise
- **API Pagination**: Efficient data loading with pagination
- **Responsive Design**: Optimized for various screen sizes

## 🔄 Version History

- **v2.0**: Modular React frontend, enhanced security, comprehensive documentation
- **v1.x**: Initial release with basic functionality

## 📄 License

This project is proprietary software. All rights reserved.

## 📞 Support

For technical support or questions:

- 📧 Email: [Your Support Email]
- 📚 Documentation: See `userguide.md` and `devguide.md`
- 🐛 Issues: Create an issue in the repository

---

**SUQCD** - Ensuring quality control excellence in beverage production.

*Built with ❤️ for the 7UP quality control team*