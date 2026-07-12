# TransitOps 🚚 — Smart Transport Operations Platform

> Official repository for our team's submission to the **Odoo Hackathon 2026 – Virtual Round**.

TransitOps is a centralized transport operations management platform that digitizes the full lifecycle of fleet, driver, dispatch, maintenance, and expense management. It replaces spreadsheet-driven logistics workflows with a rule-enforced, role-based system that gives Fleet Managers, Drivers, Safety Officers, and Financial Analysts real-time operational visibility.

## 👥 Team

- **Team Leader:** Sujal Prajapati
- Devang Patel
- Shikha Shah
- Shlok Stampwala

## 🧩 Problem Statement

Logistics companies often run transport operations through spreadsheets and manual logbooks, leading to scheduling conflicts, underutilized vehicles, missed maintenance cycles, unnoticed license expiries, and inaccurate cost tracking. TransitOps enforces business rules at the system level (not manually) and gives everyone a single, real-time source of truth.

## ✨ Core Features

- 🔐 Authentication with Role-Based Access Control (RBAC) — Admin, Fleet Manager, Driver, Safety Officer, Financial Analyst
- 🚛 Vehicle registry (CRUD) with automatic status lifecycle (Available → On Trip → In Shop → Retired)
- 🧑‍✈️ Driver management (CRUD) with license expiry and safety score tracking
- 🗺️ Trip management with server-side dispatch validation (Draft → Dispatched → Completed → Cancelled)
- 🛠️ Maintenance workflow that automatically syncs vehicle status
- ⛽ Fuel & expense logging with automatic operational cost computation
- 📊 Dashboard with live KPIs, charts, and CSV export
- 📈 Analytics: fuel efficiency, fleet utilization, cost per vehicle, vehicle ROI

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MySQL |
| ORM | Prisma |
| Auth | JWT-based session auth with RBAC middleware |
| Tooling | Git & GitHub |

## 🏗️ Architecture

TransitOps follows a modular, Odoo-inspired architecture: master data, transactional workflows, and reporting are kept in distinct, interconnected modules rather than one monolithic block. All business-rule validation happens server-side so it can't be bypassed via direct API calls.

```mermaid
flowchart TB
    subgraph Client["Client (React + Tailwind)"]
        UI[Web App UI]
        Dash[Dashboard & Charts]
        Forms[Vehicle / Driver / Trip Forms]
    end

    subgraph API["Server (Node.js + Express)"]
        Auth[Core / Auth Module<br/>Login, JWT, RBAC]
        Fleet[Fleet Module<br/>Vehicle Registry]
        HR[Driver Module<br/>Driver Management]
        Ops[Operations Module<br/>Trip Dispatch & Lifecycle]
        Maint[Maintenance Module<br/>Maintenance Logs]
        Fin[Finance Module<br/>Fuel & Expenses]
        Analytics[Analytics Module<br/>KPIs, ROI, CSV Export]
        Rules[(Business Rule Engine<br/>server-side validation)]
    end

    subgraph Data["Database (MySQL via Prisma)"]
        DBUser[(User)]
        DBVehicle[(Vehicle)]
        DBDriver[(Driver)]
        DBTrip[(Trip)]
        DBMaint[(Maintenance)]
        DBFuel[(FuelLog)]
        DBExpense[(Expense)]
    end

    UI --> Auth
    Forms --> Fleet
    Forms --> HR
    Forms --> Ops
    Dash --> Analytics

    Auth --> DBUser
    Fleet --> Rules
    HR --> Rules
    Ops --> Rules
    Maint --> Rules

    Rules --> DBVehicle
    Rules --> DBDriver
    Rules --> DBTrip

    Fleet --> DBVehicle
    HR --> DBDriver
    Ops --> DBTrip
    Maint --> DBMaint
    Fin --> DBFuel
    Fin --> DBExpense
    Analytics --> DBVehicle
    Analytics --> DBTrip
    Analytics --> DBFuel
    Analytics --> DBExpense
```

### Request flow (dispatch example)

```mermaid
sequenceDiagram
    participant U as User (Driver role)
    participant C as Client (React)
    participant A as Auth Middleware
    participant O as Operations Module
    participant R as Rule Engine
    participant DB as MySQL (Prisma)

    U->>C: Create & dispatch trip
    C->>A: POST /trips/dispatch (JWT)
    A->>A: Verify token + role permission
    A->>O: Forward request
    O->>R: Validate cargo weight, vehicle/driver availability, license status
    R->>DB: Check Vehicle & Driver status
    DB-->>R: Current status
    alt Rules pass
        R-->>O: Approved
        O->>DB: Update Trip=DISPATCHED, Vehicle=ON_TRIP, Driver=ON_TRIP
        DB-->>O: Confirmed
        O-->>C: 200 OK, trip dispatched
    else Rules fail
        R-->>O: Rejected (reason)
        O-->>C: 400 Bad Request, validation error
    end
```

## 🗃️ Data Model

```mermaid
erDiagram
    USER {
        int id PK
        string fullName
        string email
        string password
        enum role
    }
    VEHICLE {
        int id PK
        string registrationNumber
        string vehicleName
        string vehicleModel
        string vehicleType
        float maximumLoadCapacity
        float odometer
        float acquisitionCost
        enum status
    }
    DRIVER {
        int id PK
        string fullName
        string licenseNumber
        string licenseCategory
        datetime licenseExpiryDate
        string contactNumber
        float safetyScore
        enum status
    }
    TRIP {
        int id PK
        string tripNumber
        string source
        string destination
        float cargoWeight
        float plannedDistance
        float actualDistance
        datetime startTime
        datetime endTime
        enum status
        int vehicleId FK
        int driverId FK
    }
    MAINTENANCE {
        int id PK
        int vehicleId FK
        string maintenanceType
        string description
        float cost
        datetime startDate
        datetime endDate
        enum status
    }
    FUELLOG {
        int id PK
        int vehicleId FK
        int tripId FK
        float liters
        float cost
        datetime fuelDate
    }
    EXPENSE {
        int id PK
        int vehicleId FK
        enum expenseType
        float amount
        string description
        datetime expenseDate
    }

    VEHICLE ||--o{ TRIP : "has"
    DRIVER ||--o{ TRIP : "has"
    VEHICLE ||--o{ MAINTENANCE : "has"
    VEHICLE ||--o{ FUELLOG : "has"
    VEHICLE ||--o{ EXPENSE : "has"
    TRIP ||--o{ FUELLOG : "logged during"
```

## ✅ Mandatory Business Rules (enforced server-side)

1. Vehicle registration number must be unique.
2. Vehicles with status `RETIRED` or `IN_SHOP` never appear in dispatch selection.
3. Drivers with an expired license or `SUSPENDED` status cannot be assigned to trips.
4. A driver or vehicle already `ON_TRIP` cannot be assigned to another trip.
5. Cargo weight must not exceed the vehicle's maximum load capacity.
6. Dispatching a trip sets both vehicle and driver status to `ON_TRIP`.
7. Completing a trip resets both vehicle and driver status to `AVAILABLE`.
8. Cancelling a dispatched trip restores vehicle and driver to `AVAILABLE`.
9. Creating an active maintenance record sets vehicle status to `IN_SHOP`.
10. Closing a maintenance record restores vehicle to `AVAILABLE` (unless `RETIRED`).

## 📂 Project Structure

```
.
├── client/          # React frontend
├── server/          # Node.js + Express backend
│   └── prisma/
│       └── schema.prisma
├── .gitignore
└── README.md
```

## 🚀 Getting Started

### Clone the Repository

```bash
git clone https://github.com/Sujal140607/odoo-hackathon-2026.git
cd odoo-hackathon-2026
```

### Backend

```bash
cd server
npm install

# configure environment
cp .env.example .env
# set DATABASE_URL="mysql://USER:PASSWORD@HOST:PORT/DBNAME" in .env

npx prisma generate
npx prisma migrate dev --name init

npm run dev
```

### Frontend

```bash
cd client
npm install
npm run dev
```

## 🌿 Git Workflow

- Every team member commits their own work.
- Push changes regularly to the `main` branch.
- Use meaningful commit messages, e.g.:

```
feat: implement user authentication
fix: resolve login validation issue
docs: update README
ui: add dashboard layout
```

## 📄 License

This repository is created solely for participation in **Odoo Hackathon 2026**.
