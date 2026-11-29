<<<<<<< HEAD
# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
=======
# BuildAsset Logistics Platform
### PS048: On-Demand Construction Equipment Rental and Asset Dispatch System
> **Course:** 24SDCS03A – Service Oriented Architecture & Microservices (SOA)  
> **Student:** Bhavya Sri Kota (Reg No: 2400032105) | Department of Computer Science & Engineering  
> **Reviewer:** Prof. Muppidi Somasundara Rao  
> **Review Phase:** Review 1 (Architecture, Requirements, Service Decomposition & API Design)

---

## Project Overview

**BuildAsset Logistics** is a distributed enterprise platform engineered to optimize heavy machinery leasing, site allocation, and heavy-haul job-site dispatch operations. The system is architected as an asynchronous, loosely coupled **Service-Oriented Microservices Architecture (SOA)** built upon the **Spring Cloud** ecosystem and **PostgreSQL Database-per-Service** design.

```
+---------------------------------------------------------------------------------------------------------+
|                                  BUILDASSET LOGISTICS PLATFORM ARCHITECTURE                             |
+---------------------------------------------------------------------------------------------------------+
|                                                                                                         |
|     +---------------------------------------------------------------------------------------------+     |
|     |                       CLIENT TIER: Web Portal (:8080) | Postman | REST API                   |     |
|     +---------------------------------------------------------------------------------------------+     |
|                                                    |                                                    |
|                                                    v (HTTP / REST)                                      |
|     +---------------------------------------------------------------------------------------------+     |
|     |                    API GATEWAY: Spring Cloud Gateway (:8080)                                |     |
|     |           * Dynamic Routing  * Host Web Portal UI  * Actuator Metrics                       |     |
|     +---------------------------------------------------------------------------------------------+     |
|                             |                      |                      |                             |
|                             |                      v                      |                             |
|                             |          +-----------------------+          |                             |
|                             |          | EUREKA SERVER (:8761) |          |                             |
|                             |          | Service Discovery Hub |          |                             |
|                             |          +-----------------------+          |                             |
|                             |                      ^                      |                             |
|            +----------------+                      |                      +----------------+            |
|            |                        Heartbeat Registration                         |            |
|            v                                       v                                       v            |
|   +------------------+   +--------------------+   +-------------------+   +--------------------+   +------------------+  |
|   |   AUTH SERVICE   |   | CONTRACTOR SERVICE |   | EQUIPMENT SERVICE |   |  DISPATCH SERVICE  |   |  RENTAL SERVICE  |  |
|   |    Port :8081    |   |     Port :8082     |   |    Port :8083     |   |     Port :8084     |   |    Port :8085    |  |
|   |   JWT & BCrypt   |   |  Profiles & KYC    |   | Catalog & Status  |   |  Haul & Tracking   |   | Contracts & Days |  |
|   +------------------+   +--------------------+   +-------------------+   +--------------------+   +------------------+  |
|            |                      |                         |                       |                       |            |
|            v                      v                         v                       v                       v            |
|      [(PostgreSQL)]         [(PostgreSQL)]            [(PostgreSQL)]          [(PostgreSQL)]          [(PostgreSQL)]     |
|     buildasset_auth      buildasset_contractor     buildasset_equipment    buildasset_dispatch      buildasset_rental    |
|                                                                                                         |
+---------------------------------------------------------------------------------------------------------+
```

---

## Review 1 Rubrics Coverage

This project strictly satisfies all 5 evaluation rubrics for **Review 1**:

| Rubric S.No | Topic | Deliverables & Implementation Location |
| :---: | :--- | :--- |
| **1** | **Problem Analysis** | Detailed analysis of construction equipment idle rates, scheduling conflicts, monolithic bottlenecks, and business ROI in [REVIEW_1_DOCUMENTATION.md](REVIEW_1_DOCUMENTATION.md#1-rubric-1-problem-analysis). |
| **2** | **Requirement Specification** | Complete Functional Requirements (FR-01 to FR-20), Non-Functional Requirements (NFR-01 to NFR-07), stakeholder personas, and use case diagrams in [REVIEW_1_DOCUMENTATION.md](REVIEW_1_DOCUMENTATION.md#2-rubric-2-requirement-specification). |
| **3** | **Microservice Identification** | Domain-Driven Design (DDD) bounded contexts, service decomposition matrix, and Database-per-Service isolation rationale in [REVIEW_1_DOCUMENTATION.md](REVIEW_1_DOCUMENTATION.md#3-rubric-3-microservice-identification). |
| **4** | **System Architecture Design** | 4-tier microservices architecture, Spring Cloud Gateway ingress, Netflix Eureka Service Discovery, and sequence diagrams in [REVIEW_1_DOCUMENTATION.md](REVIEW_1_DOCUMENTATION.md#4-rubric-4-system-architecture-design). |
| **5** | **API Design** | Exhaustive REST endpoint specifications with request/response schemas in [docs/API_SPECIFICATION.md](docs/API_SPECIFICATION.md), OpenAPI 3.0 specification in [docs/openapi.json](docs/openapi.json), and ready-to-run [Postman Collection](docs/BuildAsset-Logistics.postman_collection.json). |

---

## Microservices Catalog & Port Allocation

| Module | Service Name | Port | Description & Technology Stack |
| :--- | :--- | :---: | :--- |
| `eureka-server` | Service Registry | **8761** | Netflix Eureka Server; dynamic service discovery & heartbeats. |
| `api-gateway` | API Gateway & Portal | **8080** | Spring Cloud Gateway; routing reverse proxy & host for Web Portal. |
| `auth-service` | Auth Service | **8081** | Spring Security 6.x, JWT HMAC-SHA256 token issuance & BCrypt hashing. |
| `contractor-service` | Contractor Service | **8082** | Spring Boot, Spring Data JPA, PostgreSQL `buildasset_contractor`. |
| `equipment-service` | Equipment Service | **8083** | Machinery catalog, daily rental rates, status lifecycle management. |
| `dispatch-service` | Dispatch Service | **8084** | Transport dispatch scheduling, job-site delivery tracking. |
| `rental-service` | Rental Service | **8085** | Rental contract bookings, duration calculation, and billing logic. |

---

## Quick Start & Verification

### 1. Database Setup (PostgreSQL)
Ensure PostgreSQL is active on port `5432` with user `postgres` (password `123456`), then create the 5 microservice databases:
```sql
CREATE DATABASE buildasset_auth;
CREATE DATABASE buildasset_contractor;
CREATE DATABASE buildasset_equipment;
CREATE DATABASE buildasset_rental;
CREATE DATABASE buildasset_dispatch;
```

### 2. Launch All Services (One-Click)
Run the automated PowerShell startup script from the project root:
```powershell
.\scripts\start-all.ps1 -OpenBrowser
```
Or double-click:
```cmd
.\scripts\start-all.bat
```

### 3. Verify System Health
- **Web Portal:** Open `http://localhost:8080` in your web browser.
- **Eureka Registry:** Open `http://localhost:8761` to verify all 5 microservices registered with active heartbeats.
- **Gateway Health:** `http://localhost:8080/actuator/health`

### 4. Stopping the Services
```powershell
.\scripts\stop-all.ps1
```
Or double-click `.\scripts\stop-all.bat`.

---

## Render Demo Deployment

The root [render.yaml](render.yaml) Blueprint deploys the gateway, service registry, config server, and all seven business services. Its database-backed services reuse the existing Render `buildasset-db` instance in Ohio; they therefore share its data and must remain in the same region.

The gateway is the public API entry point. Back-end APIs require the JWT returned by the auth endpoints; use that token as a `Bearer` token for other routes.

This Blueprint intentionally uses free resources for a demo. Free web services can sleep after inactivity, the workspace has a shared monthly free-instance-hour allowance, and the free PostgreSQL database expires after 30 days. The services share `buildasset-db` with any existing deployments that use it, so this setup is not intended for production or durable data.

---

## Testing with Postman & OpenAPI
- **OpenAPI 3.0 Spec:** Import [docs/openapi.json](docs/openapi.json) into [Swagger Editor](https://editor.swagger.io/) or Postman.
- **Postman Collection:** Import [docs/BuildAsset-Logistics.postman_collection.json](docs/BuildAsset-Logistics.postman_collection.json) to execute pre-configured test scenarios across all microservices with automatic JWT token management.
>>>>>>> 1591106af4fe110ee2eacb2eaf6f6c2713e2ac1b
