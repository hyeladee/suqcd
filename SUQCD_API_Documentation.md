# SUQCD API Documentation for Frontend Team

Based on comprehensive analysis of the codebase, here's complete API documentation for both the **Laboratory** and **Traceability** apps:

## 🔗 Base URLs
- **Laboratory API**: `/api/lab/`
- **Traceability API**: `/api/trace/`

## 🔐 Authentication
All endpoints require authentication. Include authentication headers in all requests.

---

# 🧪 Laboratory App APIs

## 1. Batches API
**Base URL**: `/api/lab/batches/`  
**ViewSet**: `BatchViewSet` (Full CRUD with nested hourly analysis)  
**Pagination**: 15 items per page

### List Batches
- **Method**: `GET`
- **URL**: `/api/lab/batches/`
- **Description**: Retrieve all batches with prefetched hourly analysis data
- **Response**: Paginated list of batches (15 per page)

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

---

## 2. Hourly Analysis API
**Base URL**: `/api/lab/hourly-analysis/`  
**ViewSet**: `HourlyAnalysisViewSet` (Full CRUD)  
**Pagination**: No pagination (returns all records)

### List Hourly Analysis
- **Method**: `GET`
- **URL**: `/api/lab/hourly-analysis/`

**Example Response:**
```json
{
  "count": 150,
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

---

# 📦 Traceability App APIs

## 1. Read-Only Reference Data
**Pagination**: No pagination (returns all records)

### Truck Types
- **URL**: `/api/trace/truck-types/`
- **Methods**: `GET` (list), `GET` (detail)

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

### Flavours
- **URL**: `/api/trace/flavours/`
- **Methods**: `GET` (list), `GET` (detail)
- **Special Field**: `display_name` for UI display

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
- **Pagination**: No pagination (returns all records)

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
- **Pagination**: 15 items per page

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
      "destination": "Lagos",
      "state": "Lagos",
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
  "destination": "Abuja",
  "state": "FCT",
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
**No Data Found (both scenarios):**
```json
{
  "batch_id": null,
  "grade": {
    "id": 3,
    "grade": "X",
    "name": "No Data"
  }
}
```

**Missing Parameters:**
```json
{
  "error": "Either provide (batch_id, date, time) or (flavour_id, batch_number, date, time)"
}
```

**Invalid Date/Time Format:**
```json
{
  "error": "Invalid date or time format: time data '25:00:00' does not match format '%H:%M:%S'"
}
```

---

## 📝 Important Notes

### Automatic Field Management
- `created_by`, `updated_by`, `created_at`, `updated_at` are automatically managed
- These fields are read-only in API requests

### Nested Operations
- **Batches**: Support nested `hourly_analysis` creation/updates
- **Shipments**: Support nested `pallets` creation/updates
- When updating nested objects, provide `id` to update existing, omit `id` to create new
- Objects not included in update requests will be deleted

### Pagination Summary
- **Paginated (15 items per page)**: Batches, Shipments
- **Not Paginated**: Hourly Analysis, Truck Types, Flavours, Lines, Grades, Pallets
- Use `page` parameter for pagination: `?page=2`

### Search Logic
- **Check Grade**: Searches by exact hour match (minutes ignored)
- **Scenario 2**: Searches within ±3 days of provided date
- Results ordered by production time, returns first match

### HTTP Status Codes
- **200**: Success
- **201**: Created
- **400**: Bad Request (validation errors, missing parameters)
- **401**: Unauthorized
- **404**: Not Found
- **500**: Internal Server Error

---

## 🚀 Quick Start Examples

### Authentication
Include authentication headers in all requests:
```javascript
headers: {
  'Authorization': 'Bearer your-token-here',
  'Content-Type': 'application/json'
}
```

### Fetch All Flavours
```javascript
fetch('/api/trace/flavours/', {
  headers: { 'Authorization': 'Bearer your-token' }
})
.then(response => response.json())
.then(data => console.log(data.results));
```

### Create a New Batch
```javascript
fetch('/api/lab/batches/', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer your-token',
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
  headers: { 'Authorization': 'Bearer your-token' }
})
.then(response => response.json())
.then(data => console.log(data.grade));
```

This documentation provides all the essential information needed to integrate with the SUQCD APIs effectively.
