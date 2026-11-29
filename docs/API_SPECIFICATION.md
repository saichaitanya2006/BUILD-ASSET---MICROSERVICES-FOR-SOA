# BuildAsset Logistics Platform - Complete REST API Specification

This document details every REST endpoint exposed by the BuildAsset Logistics Platform microservices, accessible both centrally through the **API Gateway (port 8080)** and directly via individual microservice ports.

---

## Service Overview & Ports

| Microservice | Base Path (Gateway) | Direct Port | Direct Base URL |
| :--- | :--- | :--- | :--- |
| **API Gateway & Web Portal** | `/` | 8080 | `http://localhost:8080` |
| **Eureka Service Registry** | N/A | 8761 | `http://localhost:8761` |
| **Authentication Service** | `/api/auth` | 8081 | `http://localhost:8081` |
| **Contractor Service** | `/api/contractors` | 8082 | `http://localhost:8082` |
| **Equipment Service** | `/api/equipment` | 8083 | `http://localhost:8083` |
| **Dispatch Service** | `/api/dispatches` | 8084 | `http://localhost:8084` |
| **Rental Service** | `/api/rentals` | 8085 | `http://localhost:8085` |

---

## 1. Authentication Service (`auth-service`)

### 1.1 Register New User
- **Method:** `POST`
- **Gateway Endpoint:** `http://localhost:8080/api/auth/register`
- **Direct Endpoint:** `http://localhost:8081/api/auth/register`
- **Request Headers:** `Content-Type: application/json`
- **Request Payload:**
```json
{
  "username": "contractor_apex",
  "email": "apex@heavyinfra.com",
  "password": "SecurePassword123!"
}
```
- **Response `200 OK`:**
```json
{
  "id": 1,
  "username": "contractor_apex",
  "email": "apex@heavyinfra.com"
}
```
- **cURL Command:**
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"contractor_apex","email":"apex@heavyinfra.com","password":"SecurePassword123!"}'
```

### 1.2 User Login & Token Generation
- **Method:** `POST`
- **Gateway Endpoint:** `http://localhost:8080/api/auth/login`
- **Direct Endpoint:** `http://localhost:8081/api/auth/login`
- **Request Headers:** `Content-Type: application/json`
- **Request Payload:**
```json
{
  "email": "apex@heavyinfra.com",
  "password": "SecurePassword123!"
}
```
- **Response `200 OK`:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhcGV4QGhlYXZ5aW5mcmEuY29tIiwiZXhwIjoxNzkzMTIwMDAwfQ...",
  "message": "Login successful"
}
```
- **cURL Command:**
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"apex@heavyinfra.com","password":"SecurePassword123!"}'
```

### 1.3 Verify JWT Token
- **Method:** `GET`
- **Gateway Endpoint:** `http://localhost:8080/api/auth/verify`
- **Direct Endpoint:** `http://localhost:8081/api/auth/verify`
- **Request Headers:** `Authorization: Bearer <TOKEN>`
- **Response `200 OK`:**
```json
{
  "valid": true,
  "email": "apex@heavyinfra.com"
}
```
- **cURL Command:**
```bash
curl -X GET http://localhost:8080/api/auth/verify \
  -H "Authorization: Bearer <TOKEN>"
```

---

## 2. Contractor Service (`contractor-service`)

### 2.1 Create Contractor
- **Method:** `POST`
- **Gateway Endpoint:** `http://localhost:8080/api/contractors`
- **Direct Endpoint:** `http://localhost:8082/api/contractors`
- **Request Headers:** `Content-Type: application/json`
- **Request Payload:**
```json
{
  "name": "Marcus Vance",
  "email": "marcus.vance@apexheavy.com",
  "phone": "+1-555-019-2834",
  "company": "Apex Heavy Infrastructure Ltd",
  "address": "440 Industrial Parkway, Austin, TX"
}
```
- **Response `200 OK`:**
```json
{
  "id": 1,
  "name": "Marcus Vance",
  "email": "marcus.vance@apexheavy.com",
  "phone": "+1-555-019-2834",
  "company": "Apex Heavy Infrastructure Ltd",
  "address": "440 Industrial Parkway, Austin, TX"
}
```

### 2.2 Get All Contractors
- **Method:** `GET`
- **Gateway Endpoint:** `http://localhost:8080/api/contractors`
- **Response `200 OK`:** Array of Contractor objects.

### 2.3 Get Contractor by ID
- **Method:** `GET`
- **Gateway Endpoint:** `http://localhost:8080/api/contractors/1`

### 2.4 Update Contractor
- **Method:** `PUT`
- **Gateway Endpoint:** `http://localhost:8080/api/contractors/1`
- **Request Payload:** Full updated Contractor JSON.

### 2.5 Delete Contractor
- **Method:** `DELETE`
- **Gateway Endpoint:** `http://localhost:8080/api/contractors/1`
- **Response `204 No Content`**

---

## 3. Equipment Service (`equipment-service`)

### 3.1 Register Machinery Asset
- **Method:** `POST`
- **Gateway Endpoint:** `http://localhost:8080/api/equipment`
- **Direct Endpoint:** `http://localhost:8083/api/equipment`
- **Request Payload:**
```json
{
  "name": "CAT 320 Hydraulic Excavator",
  "type": "Excavator",
  "model": "320 GC Tier 4",
  "manufacturer": "Caterpillar Inc.",
  "registrationNumber": "CAT-EX-320-TX9",
  "dailyRate": 680.00,
  "status": "AVAILABLE",
  "location": "Central Equipment Yard, Dallas TX"
}
```

### 3.2 List All Equipment
- **Method:** `GET`
- **Gateway Endpoint:** `http://localhost:8080/api/equipment`

### 3.3 Get Equipment by ID
- **Method:** `GET`
- **Gateway Endpoint:** `http://localhost:8080/api/equipment/1`

### 3.4 Update Equipment Status
- **Method:** `PUT`
- **Gateway Endpoint:** `http://localhost:8080/api/equipment/1/status?status=RENTED`
- **Allowed Statuses:** `AVAILABLE`, `RENTED`, `UNDER_MAINTENANCE`, `IN_TRANSIT`, `DECOMMISSIONED`.

---

## 4. Rental Service (`rental-service`)

### 4.1 Create Rental Contract
- **Method:** `POST`
- **Gateway Endpoint:** `http://localhost:8080/api/rentals`
- **Direct Endpoint:** `http://localhost:8085/api/rentals`
- **Request Payload:**
```json
{
  "contractorId": 1,
  "equipmentId": 1,
  "startDate": "2026-11-01",
  "endDate": "2026-11-08",
  "durationDays": 7,
  "dailyRate": 680.00,
  "totalAmount": 4760.00,
  "status": "PENDING"
}
```

### 4.2 List All Rentals
- **Method:** `GET`
- **Gateway Endpoint:** `http://localhost:8080/api/rentals`

### 4.3 Get Rentals by Contractor ID
- **Method:** `GET`
- **Gateway Endpoint:** `http://localhost:8080/api/rentals/contractor/1`

### 4.4 Get Rentals by Equipment ID
- **Method:** `GET`
- **Gateway Endpoint:** `http://localhost:8080/api/rentals/equipment/1`

### 4.5 Update Rental Status
- **Method:** `PUT`
- **Gateway Endpoint:** `http://localhost:8080/api/rentals/1/status?status=APPROVED`
- **Allowed Statuses:** `PENDING`, `APPROVED`, `ACTIVE`, `COMPLETED`, `CANCELLED`.

---

## 5. Dispatch Service (`dispatch-service`)

### 5.1 Schedule Dispatch Order
- **Method:** `POST`
- **Gateway Endpoint:** `http://localhost:8080/api/dispatches`
- **Direct Endpoint:** `http://localhost:8084/api/dispatches`
- **Request Payload:**
```json
{
  "rentalId": 1,
  "equipmentId": 1,
  "contractorId": 1,
  "pickupLocation": "Central Logistics Hub, Dallas TX",
  "deliveryLocation": "Job Site Beta - Metro Highway Extension",
  "dispatchDate": "2026-11-01T08:00:00",
  "deliveryDate": "2026-11-01T12:30:00",
  "status": "SCHEDULED"
}
```

### 5.2 List All Dispatches
- **Method:** `GET`
- **Gateway Endpoint:** `http://localhost:8080/api/dispatches`

### 5.3 Get Dispatches by Contractor ID
- **Method:** `GET`
- **Gateway Endpoint:** `http://localhost:8080/api/dispatches/contractor/1`

### 5.4 Update Dispatch Status
- **Method:** `PUT`
- **Gateway Endpoint:** `http://localhost:8080/api/dispatches/1/status?status=IN_TRANSIT`
- **Allowed Statuses:** `SCHEDULED`, `IN_TRANSIT`, `DELIVERED`, `RETURNED`, `CANCELLED`.
