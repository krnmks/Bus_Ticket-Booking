# BusBook – Real-Time Bus Ticketing Platform

BusBook is a full-stack bus ticketing application that allows passengers to book bus tickets in real-time and organizers to manage trips. The system supports seat holding, ticket purchasing, email/PDF confirmations, and live seat updates via WebSockets.

---

## Table of Contents

- [Features](#features)
- [Folder Structure](#folder-structure)
- [Tech Stack](#tech-stack)
- [Setup & Development](#setup--development)
- [Deployment](#deployment)
- [Environment Variables](#environment-variables)
- [API Endpoints](#api-endpoints)
- [Screenshots](#screenshots)
- [License](#license)

---

## Features

- **Passenger Dashboard:** View trips, hold seats, purchase tickets.
- **Organizer Dashboard:** Create and manage trips, view bookings.
- **Seat Management:** Real-time seat status via WebSockets.
- **Email Confirmations:** PDF invoice sent to passenger & organizer after purchase.
- **Authentication:** Supabase-based JWT login with **automatic email verification** and role-based access control.
- **Responsive UI:** Fully responsive frontend with React.

---

## Folder Structure

```
├── backend
│   ├── src
│   │   ├── app.js
│   │   ├── index.js
│   │   ├── controllers
│   │   ├── db
│   │   ├── middlewares
│   │   ├── models
│   │   ├── routes
│   │   ├── sockets
│   │   └── utils
│   ├── package.json
│   └── package-lock.json
└── frontend
    ├── src
    │   ├── api
    │   ├── components
    │   ├── pages
    │   ├── store
    │   └── assets
    ├── package.json
    └── vite.config.js
```

---

## Tech Stack

- **Frontend:** React, Vite, React Router, Redux Toolkit
- **Backend:** Node.js, Express, Sequelize (PostgreSQL)
- **Database:** PostgreSQL (Supabase)
- **Email Service:** SendGrid (PDF invoice)
- **WebSockets:** Socket.IO for live seat updates
- **Deployment:** Docker, Render.com

---

## Setup & Development

### 1. Clone the repository

```bash
git clone https://github.com/Rajatt09/Bus-Ticket-Booking.git
cd Bus-Ticket-Booking
```

### 2. Install dependencies

**Backend:**

```bash
cd backend
npm install
```

**Frontend:**

```bash
cd frontend
npm install
```

### 3. Set environment variables

Create `.env` files in both backend and frontend as needed.

Example for backend:

```ini
# Database (PostgreSQL / Supabase)
DATABASE_URL=postgresql://postgres:randompassword@randomhost.supabase.co:6543/postgres
SUPABASE_URL=https://randomproject.supabase.co
SUPABASE_JWT_SECRET=random_jwt_secret_key
SUPABASE_SERVICE_ROLE_KEY=random_service_role_key

# Redis (Upstash)
REDIS_URL=rediss://default:random_redis_password@random-redis.upstash.io:6379

# SendGrid Email
SENDGRID_API_KEY=SG.random_sendgrid_api_key
FROM_EMAIL=example@example.com

# Frontend URL (for CORS)
CLIENT_URL=http://localhost:5173

# Server Port
PORT=8000
NODE_ENV=development # change to 'production' for deployments

```

Example for Frontend:

```ini
# API / Server (if using locally)
VITE_SERVER_URL=http://localhost:8000/api/v1
# FOR SOCKETS (Backend BASE URL)
VITE_API_URL=http://localhost:8000

# Supabase
VITE_SUPABASE_URL=https://randomproject.supabase.co
VITE_SUPABASE_ANON_KEY=random_supabase_anon_key


```

### 4. Run in development mode

**Backend:**

```bash
cd backend
npm run dev
```

**Frontend:**

```bash
cd frontend
npm run dev
```

---

## Docker Build & Run Locally

**Build the Docker image:**

```bash
docker build -t busbook-app .
```

**Run the container:**

```bash
docker run -p 8000:8000 --env-file .env busbook-app
```

Replace `8000` with the port you want to expose.

> The `.env` file should contain both backend and frontend environment variables if needed.

---

## Deployment

### Docker Deployment (Single Container)

- Create a Dockerfile in the project root that builds both frontend and backend.
- Push to a Git repository.
- Deploy container on Render.com (free tier supported).

> **Note:** On free tier, initial loading may take a few seconds to spin up.

---

## API Endpoints

### Auth

| Method | Endpoint               | Description                           | Protected |
| ------ | ---------------------- | ------------------------------------- | --------- |
| POST   | `/api/v1/auth/login`   | Login a user (passenger or organizer) | ❌        |
| POST   | `/api/v1/auth/signup`  | Register a new user                   | ❌        |
| POST   | `/api/v1/auth/logout`  | Logout user and clear tokens          | ✅        |
| POST   | `/api/v1/auth/refresh` | Refresh access token                  | ✅        |

### Users

| Method | Endpoint           | Description                     | Protected           |
| ------ | ------------------ | ------------------------------- | ------------------- |
| GET    | `/api/v1/users/me` | Get current user profile        | ✅                  |
| PUT    | `/api/v1/users/me` | Update current user profile     | ✅                  |
| GET    | `/api/v1/users/`   | Get trips/bookings of organizer | ✅ (Organizer only) |

### Trips

| Method | Endpoint                  | Description                        | Protected           |
| ------ | ------------------------- | ---------------------------------- | ------------------- |
| POST   | `/api/v1/trips/`          | Create a new trip (Organizer only) | ✅                  |
| GET    | `/api/v1/trips/organizer` | Get all trips created by organizer | ✅ (Organizer only) |
| GET    | `/api/v1/trips/`          | Get all trips                      | ✅                  |
| GET    | `/api/v1/trips/:id`       | Get trip details by ID             | ✅                  |

### Bookings

| Method | Endpoint                        | Description                            | Protected |
| ------ | ------------------------------- | -------------------------------------- | --------- |
| POST   | `/api/v1/bookings/:id/hold`     | Hold seats for a trip (Passenger only) | ✅        |
| POST   | `/api/v1/bookings/:id/purchase` | Purchase held seats (Passenger only)   | ✅        |
| GET    | `/api/v1/bookings/my-bookings`  | Get current passenger’s bookings       | ✅        |

> ✅ Protected: Requires authentication (`authMiddleware`).  
> 🔒 Role restricted: Some routes require passenger or organizer role.

All endpoints are JWT-protected and role-based.

---

## Screenshots

### Signup Page

![Signup Page](screenshots/signup.png)

### Passenger Dashboard

![Passenger Dashboard](screenshots/passenger-dashboard.png)

### Book Seat

![Book Seat](screenshots/book-seat.png)

### Check Seat Availability

![Check Seat Availability](screenshots/seat-availability.png)

### Check all Bookings

![Check all bookings](screenshots/bookings.png)

### Profile

![Profile](screenshots/profile.png)

---

## Notes

- Seats are automatically released if not purchased within hold time.
- PDF invoice is sent to passenger and organizer after purchase.
- Free-tier deployment on Render may take a few seconds for the first load.

---
