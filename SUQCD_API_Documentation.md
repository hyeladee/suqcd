# SUQCD API Documentation for Frontend Team

Based on comprehensive analysis of the codebase, here's complete API documentation for both the **Laboratory** and **Traceability** apps:

## 🔗 Base URLs
- **Authentication API**: `/api/auth/`
- **Laboratory API**: `/api/lab/`
- **Traceability API**: `/api/trace/`
- **JWT Tokens**: `/api/token/`

## 🔐 Authentication
All endpoints require authentication. Use JWT tokens for API access:

### JWT Token Authentication
- **Login**: `POST /api/token/` - Get access and refresh tokens
- **Refresh**: `POST /api/token/refresh/` - Refresh access token

**Login Request:**
```json
{
  "username": "your-username",
  "password": "your-password"
}
```

**Response:**
```json
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
}
```

**Include in requests:**
```
Authorization: Bearer your-access-token-here
Content-Type: application/json
```

---

# 🔑 Authentication API

The authentication system provides both traditional session-based authentication and JWT token-based API access.

## Authentication Endpoints
**Base URL**: `/api/auth/`

### User Registration
- **URL**: `/api/auth/signup/`
- **Method**: `POST`
- **Description**: Create new user account

**Request:**
```json
{
  "username": "newuser",
  "email": "user@example.com",
  "password1": "securepassword123",
  "password2": "securepassword123",
  "first_name": "John",
  "last_name": "Doe"
}
```

### User Login (JWT)
- **URL**: `/api/auth/login/`
- **Method**: `POST`
- **Description**: Login and receive JWT tokens

### User Profile
- **URL**: `/api/auth/profile/`
- **Method**: `GET`
- **Description**: Get current user profile information
- **Authentication**: Required

### Logout
- **URL**: `/api/auth/logout/`
- **Method**: `POST`
- **Description**: Logout (for session-based auth)

### Password Reset Request
- **URL**: `/api/auth/password-reset/`
- **Method**: `POST`
- **Description**: Request password reset email

### Password Reset Confirm
- **URL**: `/api/auth/password-reset/confirm/`
- **Method**: `POST`
- **Description**: Confirm password reset with token

---

# 🧪 Laboratory App APIs

## 1. Batches API
**Base URL**: `/api/lab/batches/`  
**ViewSet**: `BatchViewSet` (Full CRUD with nested hourly analysis)  
**Pagination**: Default DRF pagination  
**Permissions**: Authenticated users only  
**Ordering**: By `start_datetime` ascending

### List Batches
- **Method**: `GET`
- **URL**: `/api/lab/batches/`
- **Description**: Retrieve all batches with prefetched hourly analysis data
- **Response**: Paginated list of batches

**Example Response:**
```json
{
  "count": 25,
  "next": "/api/lab/batches/?page=2",
  "previous": null,
  "results": [
    {
      "id": 1,
      "start_datetime": "2024-01-15T08:00:00Z",
      "stop_datetime": "2024-01-15T16:00:00Z",
      "flavour": 1,
      "batch_number": "B001",
      "control_ta": "3.50",
      "control_brix": "10.50",
      "control_co2": "4.20",
      "min_ta": "3.20",
      "max_ta": "3.80",
      "min_co2": "4.00",
      "max_co2": "4.40",
      "min_brix": "10.00",
      "max_brix": "11.00",
      "hourly_analysis": [
        {
          "id": 1,
          "co2": "4.15",
          "t_acid": "3.45",
          "brix": "10.25",
          "grade": 1,
          "bb_date": "2024-07-15",
          "prod_date": "2024-01-15",
          "line": 1,
          "prod_time": "09:00:00"
        }
      ],
      "created_at": "2024-01-15T07:30:00Z",
      "updated_at": "2024-01-15T16:30:00Z"
    }
  ]
}
```

### Create Batch
- **Method**: `POST`
- **URL**: `/api/lab/batches/`
- **Description**: Create new batch with optional nested hourly analysis
- **Auto Fields**: `created_by`/`updated_by` set from request user

**Example Request:**
```json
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
  "max_brix": "11.20",
  "hourly_analysis": [
    {
      "co2": "4.20",
      "t_acid": "3.55",
      "brix": "10.75",
      "grade": 1,
      "bb_date": "2024-07-16",
      "prod_date": "2024-01-16",
      "line": 1,
      "prod_time": "09:00:00"
    }
  ]
}
```

### Retrieve/Update/Delete Batch
- **Methods**: `GET`, `PUT`, `PATCH`, `DELETE`
- **URL**: `/api/lab/batches/{id}/`
- **Description**: Standard CRUD operations for specific batch
- **Update Behavior**: Nested hourly analysis can be created, updated, or deleted

---

## 2. Hourly Analysis API
**Base URL**: `/api/lab/hourly-analysis/`  
**ViewSet**: `HourlyAnalysisViewSet` (Full CRUD)  
**Pagination**: Default DRF pagination  
**Permissions**: Authenticated users only  
**Ordering**: By `prod_date`, `prod_time` ascending

### Field Validation
- `co2`, `t_acid`, `brix`: Must be non-negative decimal values (max 5 digits, 2 decimal places)
- `brix`: Required if flavour has `sugar=True`
- All `created_by`/`updated_by` fields automatically set to request user

### List Hourly Analysis
- **Method**: `GET`
- **URL**: `/api/lab/hourly-analysis/`
- **Query Parameters**: Standard DRF pagination (`page`, `page_size`)

**Example Response:**
```json
{
  "count": 150,
  "next": "/api/lab/hourly-analysis/?page=2",
  "previous": null,
  "results": [
    {
      "id": 1,
      "batch": 1,
      "co2": "4.15",
      "t_acid": "3.45",
      "brix": "10.25",
      "grade": 1,
      "bb_date": "2024-07-15",
      "prod_date": "2024-01-15",
      "line": 1,
      "prod_time": "09:00:00",
      "created_at": "2024-01-15T09:15:00Z",
      "updated_at": "2024-01-15T09:15:00Z"
    }
  ]
}
```

### Create Hourly Analysis
- **Method**: `POST`
- **URL**: `/api/lab/hourly-analysis/`

**Example Request:**
```json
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

### Standard CRUD Operations
- **Methods**: `GET`, `PUT`, `PATCH`, `DELETE`
- **URL**: `/api/lab/hourly-analysis/{id}/`
- **Validation**: All decimal fields validated for non-negative values
- **Auto Fields**: `created_by`/`updated_by` automatically managed

---

# 📦 Traceability App APIs

## 1. Read-Only Reference Data
**Pagination**: Default DRF pagination  
**Permissions**: Authenticated users only  
**ViewSet Type**: `ReadOnlyModelViewSet` (only `GET` methods supported)

### Truck Types
- **URL**: `/api/trace/truck-types/`
- **Methods**: `GET` (list), `GET` (detail)
- **Ordering**: By `type` alphabetical

**Example Response:**
```json
{
  "results": [
    {
      "id": 1,
      "type": "Truck 10T"
    }
  ]
}
```

### Containers
- **URL**: `/api/trace/containers/`
- **Methods**: `GET` (list), `GET` (detail)
- **Ordering**: By `container` alphabetical
- **Fields**: `container` (3 char max), `name` (optional)

**Example Response:**
```json
{
  "results": [
    {
      "id": 1,
      "container": "PET",
      "name": "Plastic Bottle"
    },
    {
      "id": 2,
      "container": "CAN",
      "name": "Aluminum Can"
    }
  ]
}
```

### Sizes
- **URL**: `/api/trace/sizes/`
- **Methods**: `GET` (list), `GET` (detail)
- **Ordering**: By `size` numeric
- **Fields**: `size` (positive integer), `unit` (optional, 2 char max)

**Example Response:**
```json
{
  "results": [
    {
      "id": 1,
      "size": 330,
      "unit": "ml"
    },
    {
      "id": 2,
      "size": 500,
      "unit": "ml"
    }
  ]
}
```

### Flavours
- **URL**: `/api/trace/flavours/`
- **Methods**: `GET` (list), `GET` (detail)
- **Special Field**: `display_name` for UI display (computed from `__str__` method)
- **Ordering**: By `flavour`, `size`, `container`
- **Constraints**: Unique combination of `flavour`, `size`, `container`

**Example Response:**
```json
{
  "results": [
    {
      "id": 1,
      "flavour": "7UP",
      "full_name": "7UP Original",
      "container": 1,
      "size": 1,
      "sugar": false,
      "display_name": "7UP 500 PET"
    }
  ]
}
```

### Lines
- **URL**: `/api/trace/lines/`
- **Methods**: `GET` (list), `GET` (detail)
- **Ordering**: By `line` alphabetical
- **Constraints**: `line` field is unique (1 character max)

**Example Response:**
```json
{
  "results": [
    {
      "id": 1,
      "line": "A",
      "name": "Line A"
    }
  ]
}
```

### Grades
- **URL**: `/api/trace/grades/`
- **Methods**: `GET` (list), `GET` (detail)
- **Ordering**: By `id` (primary key order)
- **Constraints**: `grade` field is unique (1 character max)
- **Standard Values**: 
  - ID 1: Grade "A" (within spec)
  - ID 2: Grade "B" (out of spec) 
  - ID 3: Grade "X" (no data)

**Example Response:**
```json
{
  "results": [
    {
      "id": 1,
      "grade": "A",
      "name": "Grade A"
    },
    {
      "id": 2,
      "grade": "B",
      "name": "Grade B"
    },
    {
      "id": 3,
      "grade": "X",
      "name": "No Data"
    }
  ]
}
```

### States
- **URL**: `/api/trace/states/`
- **Methods**: `GET` (list), `GET` (detail)
- **Ordering**: By `state` alphabetical
- **Purpose**: Nigerian states for shipment destinations

**Example Response:**
```json
{
  "results": [
    {
      "id": 1,
      "state": "Lagos"
    },
    {
      "id": 2,
      "state": "Abuja"
    },
    {
      "id": 3,
      "state": "Kano"
    }
  ]
}
```

---

## 2. Full CRUD Operations

### Pallets API
- **URL**: `/api/trace/pallets/`
- **Methods**: `GET`, `POST`, `PUT`, `PATCH`, `DELETE`
- **Description**: Manage pallets with embedded datecode information
- **Pagination**: Default DRF pagination
- **Permissions**: Authenticated users only
- **Ordering**: By `flavour`, `created_at`
- **Relationships**: 
  - Belongs to a `Shipment` (CASCADE delete)
  - References `Flavour`, `Grade`, `Line` (PROTECT)
  - Optional reference to `laboratory.Batch` (SET_NULL)

**Example Response:**
```json
{
  "results": [
    {
      "id": 1,
      "shipment": 1,
      "pallet_number": "P001",
      "flavour": 1,
      "grade": 1,
      "bb_date": "2024-07-15",
      "batch_number": "B001",
      "batch": 1,
      "prod_date": "2024-01-15",
      "line": 1,
      "prod_time": "09:00:00",
      "created_at": "2024-01-15T10:00:00Z",
      "updated_at": "2024-01-15T10:00:00Z"
    }
  ]
}
```

### Shipments API
- **URL**: `/api/trace/shipments/`
- **Methods**: `GET`, `POST`, `PUT`, `PATCH`, `DELETE`
- **Description**: Manage shipments with nested pallets support
- **Pagination**: Default DRF pagination
- **Permissions**: Authenticated users only
- **Ordering**: By `loading_date`, `truck_number`, `dealer`
- **Prefetch**: Includes nested `pallets` data
- **Note**: Model has `Address` field (should be `address` - potential typo)

**Example Response:**
```json
{
  "count": 45,
  "next": "/api/trace/shipments/?page=2",
  "previous": null,
  "results": [
    {
      "id": 1,
      "loading_date": "2024-01-16",
      "truck_number": "ABC123",
      "dealer": "Lagos Distributor",
      "Address": "Lagos Warehouse District",
      "state": 1,
      "truck_type": 1,
      "remarks": "Regular delivery",
      "pallet_quantity": 20,
      "grade": 1,
      "pallets": [
        {
          "id": 1,
          "pallet_number": "P001",
          "flavour": 1,
          "grade": 1,
          "bb_date": "2024-07-15",
          "batch_number": "B001",
          "batch": 1,
          "prod_date": "2024-01-15",
          "line": 1,
          "prod_time": "09:00:00"
        }
      ],
      "created_at": "2024-01-16T08:00:00Z",
      "updated_at": "2024-01-16T08:00:00Z"
    }
  ]
}
```

**Create Shipment with Nested Pallets:**
```json
{
  "loading_date": "2024-01-17",
  "truck_number": "XYZ789",
  "dealer": "Abuja Distributor",
  "Address": "Abuja Central",
  "state": 2,
  "truck_type": 1,
  "pallet_quantity": 15,
  "grade": 1,
  "pallets": [
    {
      "pallet_number": "P002",
      "flavour": 1,
      "grade": 1,
      "bb_date": "2024-07-17",
      "batch_number": "B002",
      "batch": 2,
      "prod_date": "2024-01-17",
      "line": 1,
      "prod_time": "08:00:00"
    }
  ]
}
```

---

## 3. Custom API Endpoints

### Check Grade API
- **URL**: `/api/trace/check-grade/`
- **Method**: `GET`
- **Description**: Check grade information with two lookup scenarios
- **Authentication**: Required
- **Purpose**: Determine product grade based on production data and lab analysis
- **Implementation**: Uses `GradeChecker` utility class with comprehensive error handling

#### Scenario 1: Direct Batch Lookup
**Query Parameters:**
- `batch_id` (required): Primary key of the batch
- `date` (required): Production date in YYYY-MM-DD format
- `time` (required): Production time in HH:MM:SS format (minutes ignored)

**Example Request:**
```
GET /api/trace/check-grade/?batch_id=1&date=2024-01-15&time=09:00:00
```

**Example Response:**
```json
{
  "grade": {
    "id": 1,
    "grade": "A",
    "name": "Grade A"
  }
}
```

#### Scenario 2: Batch Identification
**Query Parameters:**
- `flavour_id` (required): Primary key of the flavour
- `batch_number` (required): Batch number string
- `date` (required): Production date in YYYY-MM-DD format (searches ±3 days)
- `time` (required): Production time in HH:MM:SS format (minutes ignored)

**Example Request:**
```
GET /api/trace/check-grade/?flavour_id=1&batch_number=B001&date=2024-01-15&time=09:00:00
```

**Example Response:**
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

#### Error Responses
**No Data Found (returns 404):**
```json
{
  "error": "No hourly analysis found for the given batch and time"
}
```

**Or for scenario 2:**
```json
{
  "error": "Batch found but no hourly analysis for date=2024-01-15, hour=9"
}
```

**Missing Parameters (400):**
```json
{
  "error": "Either provide (batch_id, date, time) or (flavour_id, batch_number, date, time)"
}
```

**Invalid Date/Time Format (400):**
```json
{
  "error": "Invalid date or time format: time data '25:00:00' does not match format '%H:%M:%S'"
}
```

**Server Error (500):**
```json
{
  "error": "An error occurred: [detailed error message]"
}
```

---

## 📝 Important Notes

### Automatic Field Management
- `created_by`, `updated_by`, `created_at`, `updated_at` are automatically managed
- These fields are read-only in API requests

### Nested Operations
- **Batches**: Support nested `hourly_analysis` creation/updates (atomic transactions)
- **Shipments**: Support nested `pallets` creation/updates (atomic transactions)
- When updating nested objects, provide `id` to update existing, omit `id` to create new
- Objects not included in update requests will be deleted (be careful!)
- All operations wrapped in database transactions for consistency

### Pagination Summary
- **Default DRF Pagination**: All list endpoints use Django REST Framework's default pagination
- **Configuration**: Check `REST_FRAMEWORK['PAGE_SIZE']` in settings for page size (currently 100)
- **Parameters**: Use `page` for pagination: `?page=2`
- **Response Format**: Standard DRF pagination with `count`, `next`, `previous`, `results`

### Search Logic
- **Check Grade**: Searches by exact hour match (minutes and seconds ignored)
- **Scenario 2**: 
  - Searches within ±3 days of provided date for batch identification
  - Uses case-insensitive batch number matching (`batch_number__iexact`)
  - Results ordered by `start_datetime`, returns first match
  - Debug logging enabled for troubleshooting

### HTTP Status Codes
- **200**: Success
- **201**: Created
- **400**: Bad Request (validation errors, missing parameters)
- **401**: Unauthorized
- **404**: Not Found
- **500**: Internal Server Error

---

## 🚀 Quick Start Examples

### Get JWT Token
```javascript
const response = await fetch('/api/token/', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    username: 'your-username',
    password: 'your-password'
  })
});

const tokens = await response.json();
// Store tokens.access and tokens.refresh
```

### Use JWT Token in Requests
```javascript
headers: {
  'Authorization': `Bearer ${accessToken}`,
  'Content-Type': 'application/json'
}
```

### Fetch All Flavours
```javascript
fetch('/api/trace/flavours/', {
  headers: { 'Authorization': `Bearer ${accessToken}` }
})
.then(response => response.json())
.then(data => console.log(data.results));
```

### Create a New Batch
```javascript
fetch('/api/lab/batches/', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${accessToken}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    start_datetime: '2024-01-16T08:00:00Z',
    flavour: 1,
    batch_number: 'B002',
    // ... other fields
  })
});
```

### Check Grade
```javascript
const params = new URLSearchParams({
  batch_id: 1,
  date: '2024-01-15',
  time: '09:00:00'
});

fetch(`/api/trace/check-grade/?${params}`, {
  headers: { 'Authorization': `Bearer ${accessToken}` }
})
.then(response => response.json())
.then(data => console.log(data.grade));
```

---

## 📋 Model Constraints & Business Logic

### Laboratory App
- **Batch Model**: 
  - Unique constraint on `(flavour, batch_number, start_datetime)`
  - All range fields (`min_ta`, `max_ta`, etc.) are required except Brix ranges which are optional
  - Control values (`control_ta`, `control_brix`, `control_co2`) are optional

- **HourlyAnalysis Model**:
  - Linked to Batch via foreign key with CASCADE protection
  - All measurement fields validated for non-negative values
  - Brix field required if the related flavour has `sugar=True`

### Traceability App
- **Flavour Model**: 
  - Unique constraint on combination of `(flavour, size, container)`
  - `sugar` boolean determines if Brix measurement is required in lab analysis

- **Shipment Model**:
  - References multiple foreign keys with PROTECT (prevents deletion of referenced objects)
  - Contains both `Address` and `state` fields for location information

- **Pallet Model**:
  - CASCADE delete with shipment (when shipment is deleted, pallets are auto-deleted)
  - Optional link to laboratory.Batch via SET_NULL (batch deletion won't affect pallet)

## 🔧 Advanced Features

### Automatic Field Management
- All models automatically track `created_by`, `updated_by`, `created_at`, `updated_at`
- User fields set from `request.user` in serializers
- Timestamp fields managed by Django (`auto_now_add`, `auto_now`)

### Transaction Safety
- Nested create/update operations use `transaction.atomic()`
- Ensures data consistency when creating batches with hourly analysis
- Rollback protection for complex shipment + pallets operations

### Performance Optimizations
- Batch queries use `prefetch_related('hourly_analysis')` to avoid N+1 queries
- Shipment queries use `prefetch_related('pallets')` for efficient data loading
- Grade checker uses `select_related('grade', 'batch')` for optimized lookups

This documentation provides all the essential information needed to integrate with the SUQCD APIs effectively.