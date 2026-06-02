# ✦ TaskFlow API

A **production-grade REST API** with JWT authentication, role-based access control, and a React frontend — built as an assignment demonstrating scalable Node.js and MongoDB architecture.

---

## 🗂 Project Structure

taskflow/
├── backend/               # Node.js + Express API
│   ├── src/
│   │   ├── config/        # DB connection, Swagger definitions
│   │   ├── controllers/   # Request handlers (Auth, Tasks, Users)
│   │   ├── middleware/    # Auth guards, validation, error handling
│   │   ├── models/        # Mongoose database models & methods
│   │   ├── routes/        # Express routers (with JSDoc for Swagger)
│   │   ├── utils/         # JWT helpers, response envelope, logger
│   │   ├── validators/    # express-validator rule sets
│   │   └── server.js      # App entry point
│   ├── .env.example
│   └── Dockerfile
├── frontend/              # React 18 SPA
│   ├── src/
│   │   ├── api/           # Axios client + endpoint modules
│   │   ├── context/       # AuthContext (global auth state)
│   │   ├── pages/         # Login, Register, Dashboard
│   │   └── components/    # TaskModal, AdminUsersPanel
│   └── Dockerfile
└── docker-compose.yml

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB Community Server (or Docker)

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