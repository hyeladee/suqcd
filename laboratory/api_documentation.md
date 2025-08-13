# SUQCD API Documentation

This document provides a detailed overview of the SUQCD REST API endpoints for the `Traceability` and `Laboratory` applications. It is intended for frontend developers who will be consuming these APIs.

## General Information

*   **Base URL**: All API endpoints are relative to the application's domain. The examples use relative paths like `/api/...`.
*   **Authentication**: All endpoints listed here require the user to be authenticated. API requests must include a valid session cookie or authentication token (e.g., in the `Authorization` header). Unauthenticated requests will receive a `401 Unauthorized` or `403 Forbidden` response.
*   **Data Format**: All request and response bodies are in `JSON` format. Ensure the `Content-Type: application/json` header is set for POST, PUT, and PATCH requests.
*   **Pagination**:
    *   Endpoints that return a list of items are paginated. The default page size is **15 items**.
    *   Paginated responses have the following structure:
        ```json
        {
            "count": 123,
            "next": "http://<domain>/api/...?page=2",
            "previous": null,
            "results": [
                { ...item 1... },
                { ...item 2... },
                ...
            ]
        }
        ```
    *   The `next` and `previous` fields contain the full URL for the next or previous page of results. If a link is `null`, you are at the beginning or end of the list.

---

## Traceability API

This API provides access to core traceability data like flavours and production lines.

### 1. List Flavours

*   **Endpoint**: `GET /api/trace/flavours/`
*   **Method**: `GET`
*   **Description**: Retrieves a list of all available flavours. This endpoint is **not paginated**.
*   **Authentication**: Required.
*   **Successful Response (`200 OK`)**: Returns an array of flavour objects.

    **Example Response:**
    ```json
    [
        {
            "id": 1,
            "name": "Cola",
            "code": "CO",
            "display_name": "Cola Classic",
            "sugar": true
        },
        {
            "id": 2,
            "name": "Orange",
            "code": "OR",
            "display_name": "Fizzy Orange",
            "sugar": true
        },
        {
            "id": 3,
            "name": "Cola Zero",
            "code": "CZ",
            "display_name": "Cola Zero Sugar",
            "sugar": false
        }
    ]
    ```

### 2. List Production Lines

*   **Endpoint**: `GET /api/trace/lines/`
*   **Method**: `GET`
*   **Description**: Retrieves a list of all production lines. This endpoint is **not paginated**.
*   **Authentication**: Required.
*   **Successful Response (`200 OK`)**: Returns an array of line objects.

    **Example Response:**
    ```json
    [
        {
            "id": 1,
            "line": "L1"
        },
        {
            "id": 2,
            "line": "L2"
        }
    ]
    ```

### 3. Check Expiry Date

*   **Endpoint**: `POST /api/trace/check-expiry/`
*   **Method**: `POST`
*   **Description**: Calculates the Best Before (BB) date for a given flavour and production date. This is used when creating a lab log to determine the `bb_date` for the datecode.
*   **Authentication**: Required.
*   **Request Body**:

    | Field       | Type      | Required | Description                               |
    |-------------|-----------|----------|-------------------------------------------|
    | `flavour`   | `integer` | Yes      | The primary key (ID) of the flavour.      |
    | `prod_date` | `string`  | Yes      | The production date in `YYYY-MM-DD` format. |

    **Example Request:**
    ```json
    {
        "flavour": 1,
        "prod_date": "2023-10-27"
    }
    ```

*   **Successful Response (`200 OK`)**:
    ```json
    {
        "bb_date": "2024-04-27"
    }
    ```

---

## Laboratory API

This API handles the creation and management of production batches and their associated hourly lab analysis logs.

### 1. Batches

This is a standard RESTful resource managed by a ViewSet.

#### List Batches

*   **Endpoint**: `GET /api/lab/batches/`
*   **Method**: `GET`
*   **Description**: Retrieves a paginated list of all submitted batches.
*   **Authentication**: Required.
*   **Pagination**: Yes, 15 items per page.
*   **Successful Response (`200 OK`)**: A paginated response object containing an array of batch objects in the `results` field.

    **Example Response:**
    ```json
    {
        "count": 1,
        "next": null,
        "previous": null,
        "results": [
            {
                "id": 10,
                "user": "dave",
                "flavour": {
                    "id": 1,
                    "name": "Cola",
                    "code": "CO",
                    "display_name": "Cola Classic",
                    "sugar": true
                },
                "batch_number": "B101-A",
                "start_time": "2023-10-27T08:00:00Z",
                "stop_time": "2023-10-27T16:00:00Z",
                "control_ta": "4.50",
                "control_brix": "10.20",
                "control_co2": "3.80",
                "created_at": "2023-10-27T16:05:00Z"
            }
        ]
    }
    ```

#### Create Batch

*   **Endpoint**: `POST /api/lab/batches/`
*   **Method**: `POST`
*   **Description**: Creates a new batch record. The `user` is automatically assigned based on the authenticated session. **Note**: This endpoint does not accept nested lab logs. Lab logs must be created separately after the batch is created.
*   **Authentication**: Required.
*   **Request Body**:

    | Field          | Type      | Required | Description                               |
    |----------------|-----------|----------|-------------------------------------------|
    | `flavour_id`   | `integer` | Yes      | The primary key (ID) of the flavour.      |
    | `batch_number` | `string`  | Yes      | The batch number identifier.              |
    | `start_time`   | `string`  | Yes      | ISO 8601 datetime string (`YYYY-MM-DDTHH:MM`). |
    | `stop_time`    | `string`  | No       | ISO 8601 datetime string (`YYYY-MM-DDTHH:MM`). |
    | `control_ta`   | `number`  | No       | Control value for Titratable Acid.        |
    | `control_brix` | `number`  | No       | Control value for Brix.                   |
    | `control_co2`  | `number`  | No       | Control value for CO₂.                    |

    **Example Request:**
    ```json
    {
        "flavour_id": 1,
        "batch_number": "B102-C",
        "start_time": "2023-10-28T09:00:00Z",
        "stop_time": null,
        "control_ta": "4.55",
        "control_brix": "10.25",
        "control_co2": "3.85"
    }
    ```

*   **Successful Response (`201 Created`)**: Returns the complete batch object that was created, including its new `id`.

#### Retrieve, Update, Delete Batch

*   **Endpoint**: `/api/lab/batches/{id}/`
*   **Methods**: `GET`, `PUT`, `PATCH`, `DELETE`
*   **Description**:
    *   `GET`: Retrieves the details of a single batch.
    *   `PUT`/`PATCH`: Updates a batch. `PUT` requires all fields, `PATCH` allows partial updates.
    *   `DELETE`: Deletes a batch and its associated data.
*   **Authentication**: Required.
*   **Successful Responses**:
    *   `GET`: `200 OK` with the batch object.
    *   `PUT`/`PATCH`: `200 OK` with the updated batch object.
    *   `DELETE`: `204 No Content` with an empty body.

### 2. Hourly Analysis (Lab Logs)

#### Create Hourly Analysis Log

*   **Endpoint**: `POST /api/lab/hourly-analysis/`
*   **Method**: `POST`
*   **Description**: Creates a single hourly analysis (lab log) record. This must be associated with an existing `Batch`. The server automatically computes the grade based on the provided values and the flavour's specifications.
*   **Authentication**: Required.
*   **Request Body**: A nested JSON object.

    | Field      | Type      | Required | Description                                                               |
    |------------|-----------|----------|---------------------------------------------------------------------------|
    | `batch`    | `integer` | Yes      | The ID of the parent `Batch` record.                                      |
    | `flavour`  | `integer` | Yes      | The ID of the flavour being tested.                                       |
    | `co2`      | `integer` | Yes      | The measured CO₂ value.                                                   |
    | `t_acid`   | `integer` | Yes      | The measured Titratable Acid value.                                       |
    | `brix`     | `integer` | No       | The measured Brix value. Required only if `flavour.sugar` is `true`.      |
    | `datecode` | `object`  | Yes      | A nested object containing the datecode information for this specific log. |

    **`datecode` Object Fields:**

    | Field       | Type      | Required | Description                               |
    |-------------|-----------|----------|-------------------------------------------|
    | `bb_date`   | `string`  | Yes      | Best Before date (`YYYY-MM-DD`), obtained from `/api/trace/check-expiry/`. |
    | `batch`     | `string`  | Yes      | The batch number string (e.g., "B102-C").                                 |
    | `prod_date` | `string`  | Yes      | The production date for this log (`YYYY-MM-DD`).                          |
    | `line`      | `integer` | Yes      | The ID of the production line.                                            |
    | `prod_time` | `string`  | Yes      | The time of production for this log (`HH:MM` or `HH:MM:SS`).              |

    **Example Request:**
    ```json
    {
        "batch": 10,
        "flavour": 1,
        "co2": 381,
        "t_acid": 452,
        "brix": 1022,
        "datecode": {
            "bb_date": "2024-04-28",
            "batch": "B102-C",
            "prod_date": "2023-10-28",
            "line": 1,
            "prod_time": "10:05:00"
        }
    }
    ```

*   **Successful Response (`201 Created`)**: Returns the created hourly analysis object, including the server-assigned `id`, `grade`, and `user`.

#### List All Hourly Analysis Logs

*   **Endpoint**: `GET /api/lab/logs/`
*   **Method**: `GET`
*   **Description**: Retrieves a paginated list of all submitted hourly analysis logs across all batches.
*   **Authentication**: Required.
*   **Pagination**: Yes, 15 items per page.
*   **Successful Response (`200 OK`)**: A paginated response object containing an array of lab log objects in the `results` field. The structure of each log is detailed and includes nested flavour, grade, and datecode objects.

### 3. Compute Grade (Live Validation)

*   **Endpoint**: `POST /api/lab/compute-grade/`
*   **Method**: `POST`
*   **Description**: A utility endpoint for providing real-time feedback in the UI. It computes a grade based on lab values without creating any records in the database.
*   **Authentication**: Required.
*   **Request Body**:

    | Field     | Type      | Required | Description                                                               |
    |-----------|-----------|----------|---------------------------------------------------------------------------|
    | `flavour` | `integer` | Yes      | The ID of the flavour being tested.                                       |
    | `co2`     | `integer` | Yes      | The measured CO₂ value.                                                   |
    | `t_acid`  | `integer` | Yes      | The measured Titratable Acid value.                                       |
    | `brix`    | `integer` | No       | The measured Brix value. Required only if `flavour.sugar` is `true`.      |

    **Example Request:**
    ```json
    {
        "flavour": 1,
        "co2": 381,
        "t_acid": 452,
        "brix": 1022
    }
    ```

*   **Successful Response (`200 OK`)**: Returns the computed grade and any remarks about values that are out of spec.

    **Example (In Spec):**
    ```json
    {
        "grade": {
            "id": 1,
            "grade": "M",
            "name": "In Spec"
        },
        "remarks": "ok"
    }
    ```

    **Example (Out of Spec):**
    ```json
    {
        "grade": {
            "id": 2,
            "grade": "O",
            "name": "Out of Spec"
        },
        "remarks": "carbon dioxide is high, brix is low"
    }
    ```

*   **Error Response (`400 Bad Request`)**: If a required specification (e.g., CO₂ range) is not defined for the flavour in the database.
    ```json
    {
        "detail": "No CO₂ spec found for this flavour."
    }
    ```
