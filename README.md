# ✦ TaskFlow – Secure Task Management Platform

TaskFlow is a production-grade, full-stack REST API application built to demonstrate modern backend engineering principles, secure authentication paradigms, and role-based authorization rules. The project features a robust Node.js/Express backend migrated to MongoDB and Mongoose, paired with a high-fidelity, interactive dark-mode React interface.

---

## 🚀 Key Feature Implementations

### 1. Robust Authentication & Session Management
* **Secure Hashing:** Passwords are fully encrypted using a custom asynchronous pre-save document hook utilizing `bcryptjs` with a high workload factor (12 rounds) to resist offline attacks.
* **JWT Access Tokens:** Implements stateless, short-lived JSON Web Tokens (`15m` expiration) to securely authenticate protected route calls via HTTP Bearer headers.
* **Token Rotation (Refresh Tokens):** Long-lived refresh tokens (`30d` lifespan) are safely managed inside a dedicated MongoDB collection to issue new access tokens upon expiry. An Axios response interceptor on the client automatically catches `401 Unauthorized` responses and refreshes the session seamlessly behind the scenes.
* **Session Revocation:** Changing user passwords triggers an automatic global purge of all active refresh tokens for that unique identifier across database records to prevent unauthorized session persistence.

### 2. Role-Based Access Control (RBAC)
* **Standard User Path:** Regular accounts can create, view, modify, and delete their own personal tasks. They are completely restricted from viewing or altering other users' workspaces.
* **Admin Dashboard Overlays:** Accounts designated with an `admin` role bypass owner criteria to view all tasks system-wide. Additionally, they gain access to a protected User Management panel capable of viewing registration metrics and soft-deactivating user accounts.

### 3. Production-Ready Security & Defensive Enhancements
* **Advanced Rate Limiting:** Outfitted with `express-rate-limit` windows to block automated scrapers, alongside a significantly stricter limitation constraint applied to authentication fields to mitigate distributed brute-force dictionary attacks.
* **Security Headers & Cross-Origin Rules:** Integrates `helmet` middleware scripts to automatically populate secure HTTP headers and configures strict `cors` white-listing parameters.
* **Payload Sanitation & Data Integrity:** Employs centralized `express-validator` schema arrays to safely scrub, normalize, and validate inbound controller fields, systematically returning structured, unified JSON validation error arrays.
* **Centralized Logging Framework:** Configured with professional `winston` logging transport pipelines that capture application telemetry and split error trace paths into distinct file streams (`logs/error.log` and `logs/combined.log`).

---

## 🛠️ Technology Stack

* **Backend Engine:** Node.js, Express.js
* **Database & Modeling:** MongoDB, Mongoose Object Data Modeling (ODM)
* **Frontend Web App:** React.js (Functional Components, Hooks, Context API)
* **Routing Architecture:** React Router DOM v6 (with isolated Public vs Private route protections)
* **Network Client:** Axios (with automated Token-Refreshing request/response interceptors)
* **API Standardization & Docs:** OpenAPI/Swagger UI engine
* **Containerization DevOps:** Multi-stage Docker deployment engines

---

## 📂 Project Architecture Layout

```text
taskflow-project/
├── backend/                  # Node.js/Express API Workspace
│   ├── src/
│   │   ├── config/           # Database configuration & Swagger parameters
│   │   ├── controllers/      # Route controllers (Auth, Tasks, Users)
│   │   ├── middleware/       # Auth guards, Error handling, Express validation
│   │   ├── models/           # Mongoose Database Schemas
│   │   ├── routes/           # REST API Route declarations (versioned v1)
│   │   ├── utils/            # Shared response objects, JSON token logic, logging
│   │   ├── validators/       # Input request structural validation schemas
│   │   └── server.js         # Express Entry Point script
│   └── .env                  # Local Configuration Variable environment file
└── frontend/                 # React User Interface Workspace
    ├── public/               # Static assets & document canvas
    └── src/
        ├── api/              # Axios instance setup & target endpoints
        ├── components/       # Re-usable UI components (Task modals, Admin panels)
        ├── context/          # State provider (Authentication Context tracker)
        ├── pages/            # View components (Login, Register, Dashboard)
        ├── App.js            # Frontend router orchestration setup
        └── index.js          # React Virtual DOM client entry point
### Option A — Local Setup

```bash
# 1. Backend
cd backend
cp .env.example .env          # fill in your database variables & JWT secrets
npm install
npm run dev                   # starts on :5000

# 2. Frontend (in a separate terminal)
cd frontend
npm install
npm start                     # starts on :3000
