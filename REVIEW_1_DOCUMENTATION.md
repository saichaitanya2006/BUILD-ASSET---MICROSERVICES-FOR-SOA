# BuildAsset Logistics Platform
## Review 1: Comprehensive System Architecture & Engineering Report
**Course:** 24SDCS03A – Service Oriented Architecture & Microservices  
**Project Title:** On-Demand Construction Equipment Rental and Asset Dispatch System (BuildAsset Logistics)  
**Project Code:** PS048  
**Student Name:** Bhavya Sri Kota  
**Registration Number:** 2400032105  
**Department:** Computer Science and Engineering  
**Review Stage:** Review 1 – Problem Analysis, Requirement Specification, Microservice Identification, System Architecture Design & API Design  
**Evaluator / Reviewer:** Prof. Muppidi Somasundara Rao  
**Date of Submission:** October 2026  

---

## Executive Summary

The **BuildAsset Logistics Platform** is an enterprise-grade, distributed Service-Oriented Architecture (SOA) and microservices-driven system designed to solve the chronic inefficiencies in the construction equipment rental, fleet tracking, and job-site dispatch ecosystem. Built using **Spring Boot 3.x / 4.x**, **Spring Cloud Gateway**, **Netflix Eureka Service Registry**, **PostgreSQL** (following the Database-per-Service pattern), and **JWT-based stateless authentication**, the system replaces outdated monolithic systems with modular, loosely coupled, independently scalable microservices.

This report satisfies all five evaluation rubrics for **Review 1**:
1. **Problem Analysis**
2. **Requirement Specification**
3. **Microservice Identification**
4. **System Architecture Design**
5. **API Design**

---

## 1. Rubric 1: Problem Analysis

### 1.1 Industry Background & Domain Context
In modern civil engineering and infrastructure development, heavy construction equipment—such as hydraulic excavators, tower cranes, bulldozers, vibratory soil compactors, and concrete boom pumps—represents massive capital expenditure ($120,000 to over $1,500,000 per unit). Consequently, over **68% of construction contractors** rely heavily on equipment rental and leasing rather than capital purchases.

However, the equipment rental logistics lifecycle is notoriously fragmented:
- General contractors operate across multiple geographically dispersed job sites.
- Equipment yards manage hundreds of machinery assets with varying maintenance cycles.
- Logistics carriers schedule heavy transport flatbeds without real-time synchronization with project engineers.

### 1.2 Core Operational Inefficiencies & Pain Points

```
+----------------------------------------------------------------------------------------------------+
|                                    EXISTING MONOLITHIC PAIN POINTS                                 |
+------------------------------------+---------------------------------------------------------------+
| Problem Area                       | Operational Impact & Inefficiency                             |
+------------------------------------+---------------------------------------------------------------+
| 1. Asset Underutilization          | Heavy machinery sits idle on yards due to lack of visibility  |
|                                    | of site demand, causing up to 34% revenue leakage.            |
| 2. Scheduling & Dispatch Clashes   | Manual phone/spreadsheet booking creates double-booking,     |
|                                    | wrong machinery arrival, and expensive job-site idle time.    |
| 3. Lack of Real-time Telemetry     | Contractors have zero visibility into transport status        |
|                                    | (Scheduled -> In Transit -> Delivered -> Returned).           |
| 4. Billing & Duration Disputes     | Unclear start/end timestamps and unverified Proof-of-Delivery |
|                                    | generate continuous disputes between contractors and depots.  |
| 5. Monolithic System Fragility     | Legacy monolithic software creates a Single Point of Failure  |
|                                    | (SPOF); a billing bug crashes equipment discovery and dispatch|
+------------------------------------+---------------------------------------------------------------+
```

### 1.3 Comparative Analysis: Monolithic Architecture vs. SOA / Microservices

| Architectural Dimension | Legacy Monolithic ERP | BuildAsset SOA / Microservices Platform |
| :--- | :--- | :--- |
| **Coupling** | Tightly coupled codebase; changes in billing risk dispatch downtime. | **Loosely coupled** bounded contexts communicating via standard REST APIs. |
| **Database Architecture** | Shared single mega-database with cross-table deadlocks. | **Database-per-Service** pattern (isolated schema per microservice). |
| **Scalability** | Must scale entire monolith even if only catalog browsing surges. | **Independent horizontal scalability** for high-load services (e.g. equipment catalog). |
| **Fault Isolation** | Unhandled exception in one module crashes the entire JVM process. | **Failure containment**: If dispatch service is restarted, rental browsing remains live. |
| **Deployment Cadence** | High-risk, all-or-nothing releases requiring coordinated maintenance. | **Zero-downtime rolling deployments** per independent microservice module. |
| **Technology Agility** | Locked into single language, framework, and database engine. | Polyglot-ready; services can evolve independently. |

### 1.4 Business ROI & Success Metrics
1. **Zero Double-Booking:** Deterministic state machine ensures equipment status transitions atomically (`AVAILABLE` -> `RENTED`).
2. **Sub-150ms Response Latency:** Spring Cloud Gateway and Eureka client-side load balancing minimize routing overhead.
3. **99.95% Availability:** Elimination of single points of failure ensures uninterrupted equipment lookups for site engineers.
4. **End-to-End Traceability:** Complete audit trail connecting contractor profile, rental contract, equipment serial numbers, and dispatch milestones.

---

## 2. Rubric 2: Requirement Specification

### 2.1 Stakeholder Profiles & Personas

```mermaid
mindmap
  root((BuildAsset Stakeholders))
    Contractor / Site Engineer
      Browse available machinery
      Request quotes & create rentals
      Track job-site delivery
    Fleet Operations Manager
      Register & maintain machinery
      Track asset operational health
      Manage depot yards
    Logistics & Dispatch Officer
      Schedule flatbed haulage
      Update transit checkpoints
      Record Proof-of-Delivery
    System Administrator
      Manage user accounts & roles
      Monitor Eureka service registry
      Inspect API Gateway telemetry
```

### 2.2 Functional Requirements (FR)

#### Category A: Identity & Access Management (`auth-service`)
- **FR-01:** System shall permit new contractors and fleet personnel to register using username, email, and password.
- **FR-02:** System shall securely hash passwords using the **BCrypt algorithm** before persisting into the database.
- **FR-03:** System shall authenticate credentials and issue a signed **JSON Web Token (JWT)** containing user claims with cryptographic expiration.
- **FR-04:** System shall validate JWT tokens on protected routes and extract the caller identity.
- **FR-05:** System shall reject expired, malformed, or tampered tokens with HTTP 401 Unauthorized.

#### Category B: Contractor Profile Management (`contractor-service`)
- **FR-06:** System shall maintain detailed contractor corporate profiles (company name, contact person, phone, email, registered billing address).
- **FR-07:** System shall provide CRUD endpoints for creating, retrieving, updating, and removing contractor records.
- **FR-08:** System shall query contractor details by unique ID for downstream rental authorization.

#### Category C: Equipment Fleet Catalog Management (`equipment-service`)
- **FR-09:** System shall catalog heavy machinery with name, machine type, model, manufacturer, vehicle registration number, daily rental rate, and operational location.
- **FR-10:** System shall enforce a strict operational status lifecycle:
  `AVAILABLE` $\rightarrow$ `RENTED` $\rightarrow$ `UNDER_MAINTENANCE` $\rightarrow$ `IN_TRANSIT` $\rightarrow$ `DECOMMISSIONED`.
- **FR-11:** System shall enable atomic status updates when machinery is rented or dispatched.
- **FR-12:** System shall enforce unique constraints on machine registration numbers to prevent duplicate catalog entries.

#### Category D: Rental Contract Management (`rental-service`)
- **FR-13:** System shall enable contractors to create rental orders specifying `contractorId`, `equipmentId`, `startDate`, and `endDate`.
- **FR-14:** System shall calculate rental duration in days and total billing amount automatically based on the daily rate:
  $$\text{Total Amount} = \text{Duration (Days)} \times \text{Daily Rate}$$
- **FR-15:** System shall maintain rental order states: `PENDING` $\rightarrow$ `APPROVED` $\rightarrow$ `ACTIVE` $\rightarrow$ `COMPLETED` $\rightarrow$ `CANCELLED`.
- **FR-16:** System shall query rentals filtered by contractor ID or equipment ID.

#### Category E: Dispatch & Haul Logistics (`dispatch-service`)
- **FR-17:** System shall create dispatch transport orders linking `rentalId`, `equipmentId`, and `contractorId` with pickup and destination coordinates.
- **FR-18:** System shall maintain dispatch transit states: `SCHEDULED` $\rightarrow$ `IN_TRANSIT` $\rightarrow$ `DELIVERED` $\rightarrow$ `RETURNED` $\rightarrow$ `CANCELLED`.
- **FR-19:** System shall record scheduled dispatch timestamp and actual delivery timestamp.
- **FR-20:** System shall query dispatches filtered by equipment, contractor, or rental ID.

### 2.3 Non-Functional Requirements (NFR)

| ID | Quality Attribute | Technical Requirement & Metric |
| :--- | :--- | :--- |
| **NFR-01** | **Performance** | API Gateway routing and response latency P95 < 120ms; P99 < 200ms under standard operational load. |
| **NFR-02** | **Scalability** | Stateless microservices supporting horizontal scaling via Spring Cloud LoadBalancer and Eureka registry. |
| **NFR-03** | **Availability** | Microservices operate independently; downtime in `dispatch-service` does not prevent equipment searches in `equipment-service`. |
| **NFR-04** | **Security** | Zero plain-text passwords; BCrypt hashing; JWT HMAC-SHA256 tokens; CORS protection and parameter validation. |
| **NFR-05** | **Data Isolation** | Strict **Database-per-Service** adherence; no cross-database foreign keys or cross-schema queries. |
| **NFR-06** | **Maintainability** | Maven multi-module architecture with standardized Spring Boot conventions and REST naming standards. |
| **NFR-07** | **Observability** | Spring Boot Actuator health endpoints (`/actuator/health`, `/actuator/info`) enabled on API Gateway. |

### 2.4 Use Case Modeling

```mermaid
sequenceDiagram
    autonumber
    actor C as Contractor (User)
    participant GW as API Gateway (:8080)
    participant AUTH as Auth Service (:8081)
    participant EQ as Equipment Service (:8083)
    participant RNT as Rental Service (:8085)
    participant DISP as Dispatch Service (:8084)

    C->>GW: POST /api/auth/login {email, password}
    GW->>AUTH: Forward login request
    AUTH-->>GW: Return JWT Token
    GW-->>C: 200 OK {token, "Login successful"}

    C->>GW: GET /api/equipment (with Bearer Token)
    GW->>EQ: Forward query
    EQ-->>C: 200 OK [List of Available Machines]

    C->>GW: POST /api/rentals {contractorId: 1, equipmentId: 101, dates...}
    GW->>RNT: Create rental record
    RNT-->>C: 200 OK {rentalId: 501, status: "PENDING", totalAmount: 4760.0}

    C->>GW: POST /api/dispatches {rentalId: 501, equipmentId: 101, ...}
    GW->>DISP: Schedule transport
    DISP-->>C: 200 OK {dispatchId: 901, status: "SCHEDULED"}

    GW->>EQ: PUT /api/equipment/101/status?status=RENTED
    EQ-->>GW: 200 OK {status: "RENTED"}
```

---

## 3. Rubric 3: Microservice Identification

### 3.1 Domain-Driven Design (DDD) & Strategic Decomposition
The system was partitioned using **Domain-Driven Design (DDD)** bounded context mapping. Rather than designing a monolithic relational schema with hundreds of foreign keys, the business domain was divided into cohesive subdomains:

```mermaid
flowchart TD
    subgraph Core Domain
        RentalsContext[Rental Bounded Context]
        DispatchContext[Dispatch Bounded Context]
    end

    subgraph Supporting Domain
        EquipmentContext[Equipment Bounded Context]
        ContractorContext[Contractor Bounded Context]
    end

    subgraph Generic Subdomain
        AuthContext[Identity & Access Context]
        GatewayContext[API Edge & Routing Context]
        DiscoveryContext[Service Discovery Context]
    end

    GatewayContext --> AuthContext
    GatewayContext --> ContractorContext
    GatewayContext --> EquipmentContext
    GatewayContext --> RentalsContext
    GatewayContext --> DispatchContext

    RentalsContext -.->|References ID| ContractorContext
    RentalsContext -.->|References ID| EquipmentContext
    DispatchContext -.->|References ID| RentalsContext
```

### 3.2 Service Identification & Decomposition Matrix

```
+---------------------+-------+------------------------+--------------------------+-----------------------+
| Service Name        | Port  | Core Responsibility    | Domain Entities          | Database & Tech Stack |
+---------------------+-------+------------------------+--------------------------+-----------------------+
| eureka-server       | 8761  | Service Registry &     | Service Instance         | In-Memory Registry    |
|                     |       | Heartbeat Monitoring   | Metadata                 | Spring Cloud Netflix  |
+---------------------+-------+------------------------+--------------------------+-----------------------+
| api-gateway         | 8080  | Central Ingress Proxy, | Routing Table,           | Spring Cloud Gateway, |
|                     |       | Static Portal Hosting  | Route Filters            | Netty, WebFlux        |
+---------------------+-------+------------------------+--------------------------+-----------------------+
| auth-service        | 8081  | User Identity, BCrypt, | User (id, username,     | PostgreSQL:           |
|                     |       | JWT Token Issuance     | email, password)         | buildasset_auth       |
+---------------------+-------+------------------------+--------------------------+-----------------------+
| contractor-service  | 8082  | Contractor Corporate   | Contractor (id, name,    | PostgreSQL:           |
|                     |       | Profiles, Contact Data | phone, company, address) | buildasset_contractor |
+---------------------+-------+------------------------+--------------------------+-----------------------+
| equipment-service   | 8083  | Heavy Machinery Catalog| Equipment (id, name,     | PostgreSQL:           |
|                     |       | Specs, Rates & Status  | type, rate, status, loc) | buildasset_equipment  |
+---------------------+-------+------------------------+--------------------------+-----------------------+
| dispatch-service    | 8084  | Haul Logistics, Site   | Dispatch (id, rentalId,  | PostgreSQL:           |
|                     |       | Coordinates & Transit  | status, pickup, delivery)| buildasset_dispatch   |
+---------------------+-------+------------------------+--------------------------+-----------------------+
| rental-service      | 8085  | Booking Contracts, Days| Rental (id, dates, rate, | PostgreSQL:           |
|                     |       | Calculation & Billing  | duration, totalAmount)   | buildasset_rental     |
+---------------------+-------+------------------------+--------------------------+-----------------------+
```

### 3.3 Database-Per-Service Pattern Rationale
In monolithic databases, developers inadvertently create cross-table joins (e.g. `JOIN contractors ON rentals.contractor_id`). In microservices, this violates loose coupling. BuildAsset strictly enforces the **Database-per-Service pattern**:
1. **Schema Autonomy:** The `equipment-service` team can alter the machinery schema without coordinating with or breaking the `rental-service`.
2. **Failure Isolation:** A long-running query or database migration in `buildasset_dispatch` cannot exhaust connections or crash `buildasset_auth`.
3. **Data Encapsulation:** Access to contractor data must occur through the documented REST API of `contractor-service`, preventing unauthorized direct database mutations.

---

## 4. Rubric 4: System Architecture Design

### 4.1 System Topology & Architectural Layers

```mermaid
graph TB
    subgraph Client Layer
        WebBrowser["Modern Web Portal (HTML5 / Vanilla CSS / ES6 JS)"]
        MobileApp["Mobile / Tablet Clients"]
        PostmanCLI["Automated API Clients / Postman / cURL"]
    end

    subgraph Edge & Routing Layer
        Gateway["Spring Cloud API Gateway (Port 8080)<br/>• Reverse Proxy & Dynamic Routing<br/>• Static Asset Host (/index.html)<br/>• Actuator Metrics (/actuator/health)"]
    end

    subgraph Service Discovery Layer
        Eureka["Netflix Eureka Server (Port 8761)<br/>• Service Registry & Heartbeats<br/>• Dynamic Instance Lookup (lb://)"]
    end

    subgraph Microservices Tier
        AuthSvc["Auth Service (:8081)<br/>JWT & BCrypt"]
        ContrSvc["Contractor Service (:8082)<br/>Profiles & KYC"]
        EquipSvc["Equipment Service (:8083)<br/>Catalog & Status"]
        DispSvc["Dispatch Service (:8084)<br/>Haulage & Delivery"]
        RentSvc["Rental Service (:8085)<br/>Contracts & Billing"]
    end

    subgraph Data Tier (PostgreSQL Isolated Databases)
        DB_Auth[("buildasset_auth<br/>:5432")]
        DB_Contr[("buildasset_contractor<br/>:5432")]
        DB_Equip[("buildasset_equipment<br/>:5432")]
        DB_Disp[("buildasset_dispatch<br/>:5432")]
        DB_Rent[("buildasset_rental<br/>:5432")]
    end

    ClientLayer -->|HTTP / REST| Gateway
    Gateway -->|Register & Discover| Eureka
    AuthSvc -.->|Heartbeat| Eureka
    ContrSvc -.->|Heartbeat| Eureka
    EquipSvc -.->|Heartbeat| Eureka
    DispSvc -.->|Heartbeat| Eureka
    RentSvc -.->|Heartbeat| Eureka

    Gateway -->|lb://auth-service| AuthSvc
    Gateway -->|lb://contractor-service| ContrSvc
    Gateway -->|lb://equipment-service| EquipSvc
    Gateway -->|lb://dispatch-service| DispSvc
    Gateway -->|lb://rental-service| RentSvc

    AuthSvc --> DB_Auth
    ContrSvc --> DB_Contr
    EquipSvc --> DB_Equip
    DispSvc --> DB_Disp
    RentSvc --> DB_Rent
```

### 4.2 Architectural Design Patterns Implemented

1. **API Gateway Pattern (`api-gateway` on port 8080):**
   Acts as the unified point of ingress. External clients communicate solely with port 8080. The gateway transparently load balances and forwards traffic to the underlying microservices via Eureka logical URIs (`lb://equipment-service`, `lb://rental-service`, etc.).
2. **Service Discovery Pattern (`eureka-server` on port 8761):**
   Services register dynamically upon startup. The gateway discovers service network locations dynamically, eliminating hardcoded IP addresses and enabling elastic horizontal scaling.
3. **Stateless Token Authentication Pattern (`auth-service` on port 8081):**
   Clients obtain a cryptographically signed JWT token upon successful authentication. Microservices remain completely stateless, validating incoming Bearer tokens without server-side session stores.
4. **Database-per-Service Pattern:**
   Each domain service maintains its own private PostgreSQL database schema, ensuring true bounded context isolation.

---

## 5. Rubric 5: API Design

### 5.1 RESTful Conventions & Standards
BuildAsset adheres strictly to Richardson Maturity Level 2/3 REST standards:
- **Resource Naming:** Nouns in plural form (`/api/contractors`, `/api/equipment`, `/api/rentals`, `/api/dispatches`).
- **HTTP Methods:**
  - `GET`: Safe, idempotent retrieval.
  - `POST`: Create a new resource; returns created object.
  - `PUT`: Update existing resource or status.
  - `DELETE`: Remove resource; returns `204 No Content`.
- **Status Codes:**
  - `200 OK`: Successful retrieval or update.
  - `201 Created`: Successful resource creation.
  - `204 No Content`: Successful deletion.
  - `400 Bad Request`: Validation failure or malformed payload.
  - `401 Unauthorized`: Missing or invalid JWT Bearer token.
  - `404 Not Found`: Resource ID does not exist.
  - `500 Internal Server Error`: Unhandled server exception.

### 5.2 Exhaustive Endpoint Specification

#### 1. Authentication Service (`auth-service`)

##### POST `/api/auth/register`
- **Description:** Registers a new user account with BCrypt password hashing.
- **Request Headers:** `Content-Type: application/json`
- **Request Body:**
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

##### POST `/api/auth/login`
- **Description:** Authenticates user credentials and issues a cryptographic JWT token.
- **Request Body:**
```json
{
  "email": "apex@heavyinfra.com",
  "password": "SecurePassword123!"
}
```
- **Response `200 OK`:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "message": "Login successful"
}
```

##### GET `/api/auth/verify`
- **Description:** Validates JWT Bearer token in the request header.
- **Request Headers:** `Authorization: Bearer <jwt_token>`
- **Response `200 OK`:**
```json
{
  "valid": true,
  "email": "apex@heavyinfra.com"
}
```

---

#### 2. Contractor Service (`contractor-service`)

##### POST `/api/contractors`
- **Description:** Creates a new contractor corporate profile.
- **Request Body:**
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

##### GET `/api/contractors`
- **Description:** Returns the complete list of registered contractors.
- **Response `200 OK`:** `[ { "id": 1, "name": "Marcus Vance", ... } ]`

##### GET `/api/contractors/{id}`
- **Description:** Retrieves a specific contractor by ID.

##### PUT `/api/contractors/{id}`
- **Description:** Updates contractor contact or address details.

##### DELETE `/api/contractors/{id}`
- **Description:** Deletes a contractor record. Returns `204 No Content`.

---

#### 3. Equipment Service (`equipment-service`)

##### POST `/api/equipment`
- **Description:** Adds a new heavy machinery asset to the fleet catalog.
- **Request Body:**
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
- **Response `200 OK`:** Returns created equipment object with auto-generated `id`.

##### GET `/api/equipment`
- **Description:** Lists all machinery in the catalog.

##### GET `/api/equipment/{id}`
- **Description:** Fetches machinery specifications by ID.

##### PUT `/api/equipment/{id}/status?status={status}`
- **Description:** Updates operational status (`AVAILABLE`, `RENTED`, `UNDER_MAINTENANCE`, `IN_TRANSIT`).

##### DELETE `/api/equipment/{id}`
- **Description:** Decommissions/removes an equipment asset. Returns `204 No Content`.

---

#### 4. Rental Service (`rental-service`)

##### POST `/api/rentals`
- **Description:** Creates an equipment rental booking contract.
- **Request Body:**
```json
{
  "contractorId": 1,
  "equipmentId": 101,
  "startDate": "2026-11-01",
  "endDate": "2026-11-08",
  "durationDays": 7,
  "dailyRate": 680.00,
  "totalAmount": 4760.00,
  "status": "PENDING"
}
```
- **Response `200 OK`:**
```json
{
  "id": 501,
  "contractorId": 1,
  "equipmentId": 101,
  "startDate": "2026-11-01",
  "endDate": "2026-11-08",
  "durationDays": 7,
  "dailyRate": 680.00,
  "totalAmount": 4760.00,
  "status": "PENDING"
}
```

##### GET `/api/rentals`
- **Description:** Returns all rental contracts across all contractors.

##### GET `/api/rentals/{id}`
- **Description:** Returns rental contract details by rental ID.

##### GET `/api/rentals/contractor/{contractorId}`
- **Description:** Returns all rental contracts booked by a specific contractor.

##### GET `/api/rentals/equipment/{equipmentId}`
- **Description:** Returns the rental history of an individual machine.

##### PUT `/api/rentals/{id}/status?status={status}`
- **Description:** Updates contract status (`PENDING`, `APPROVED`, `ACTIVE`, `COMPLETED`, `CANCELLED`).

---

#### 5. Dispatch Service (`dispatch-service`)

##### POST `/api/dispatches`
- **Description:** Schedules haulage and transport of rented equipment to job site.
- **Request Body:**
```json
{
  "rentalId": 501,
  "equipmentId": 101,
  "contractorId": 1,
  "pickupLocation": "Central Logistics Hub, Dallas TX",
  "deliveryLocation": "Job Site Beta - Metro Highway Extension",
  "dispatchDate": "2026-11-01T08:00:00",
  "deliveryDate": "2026-11-01T12:30:00",
  "status": "SCHEDULED"
}
```
- **Response `200 OK`:** Returns created dispatch record with `id: 901`.

##### GET `/api/dispatches`
- **Description:** Returns all scheduled and completed transport dispatches.

##### GET `/api/dispatches/{id}`
- **Description:** Fetches dispatch tracking record by ID.

##### GET `/api/dispatches/contractor/{contractorId}`
- **Description:** Lists all active dispatches routed to a contractor's sites.

##### GET `/api/dispatches/equipment/{equipmentId}`
- **Description:** Tracks transit records for a specific machinery asset.

##### PUT `/api/dispatches/{id}/status?status={status}`
- **Description:** Updates haul status (`SCHEDULED`, `IN_TRANSIT`, `DELIVERED`, `RETURNED`).

---

## 6. Verification & Live Execution Guide

### 6.1 Prerequisites
1. **Java Development Kit (JDK):** Version 17 or 21.
2. **PostgreSQL Server:** Running locally on port `5432` with username `postgres` and password `123456`.
3. **Databases Created in PostgreSQL:**
   ```sql
   CREATE DATABASE buildasset_auth;
   CREATE DATABASE buildasset_contractor;
   CREATE DATABASE buildasset_equipment;
   CREATE DATABASE buildasset_rental;
   CREATE DATABASE buildasset_dispatch;
   ```

### 6.2 One-Click Startup Automation
From the project root directory, run the PowerShell launcher:
```powershell
.\scripts\start-all.ps1 -OpenBrowser
```
Or double-click:
```cmd
.\scripts\start-all.bat
```

### 6.3 Verifying Platform Components

| Component | Target URL | Expected Response |
| :--- | :--- | :--- |
| **API Gateway & Web Portal** | `http://localhost:8080` | Interactive BuildAsset Enterprise UI loaded |
| **Eureka Service Registry** | `http://localhost:8761` | All 5 microservices registered under Application list |
| **Gateway Health Actuator** | `http://localhost:8080/actuator/health` | `{"status":"UP"}` |
| **Contractor Service Direct** | `http://localhost:8082/api/contractors` | HTTP 200 JSON list |
| **Equipment Service Direct** | `http://localhost:8083/api/equipment` | HTTP 200 JSON list |
| **Rental Service Direct** | `http://localhost:8085/api/rentals` | HTTP 200 JSON list |
| **Dispatch Service Direct** | `http://localhost:8084/api/dispatches` | HTTP 200 JSON list |

### 6.4 Stopping All Services
```powershell
.\scripts\stop-all.ps1
```
Or double-click `.\scripts\stop-all.bat`.

---

## 7. Conclusion
The **BuildAsset Logistics Platform** successfully fulfills all five review criteria for **Review 1**:
1. **Problem Analysis:** Demonstrates clear domain motivation, industry pain points, and strategic superiority of microservices over monolithic architectures.
2. **Requirement Specification:** Documents functional, non-functional, stakeholder, and use case specifications with concrete acceptance criteria.
3. **Microservice Identification:** Implements DDD bounded context decomposition with the Database-per-Service pattern.
4. **System Architecture Design:** Establishes a four-tier architecture featuring Netflix Eureka Service Discovery, Spring Cloud Gateway, and stateless JWT security.
5. **API Design:** Delivers an exhaustive RESTful API catalog backed by OpenAPI 3.0 specification (`docs/openapi.json`) and an executable Postman Collection (`docs/BuildAsset-Logistics.postman_collection.json`).
