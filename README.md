# 🍽️ Fork & Seat - Restaurant Table Reservation System

A full-stack web application for reserving restaurant tables, managing bookings, exploring menus, and managing restaurant operations through a dedicated **Admin Management Dashboard**.

---

## 🌟 Production-Ready Features

### 👤 Customer Portal
- **Browse & Filter Restaurants**: Search by cuisine, city location, rating, and seating availability.
- **Instant Table Reservation**: Select date, time slot, party size (guests), and meal type.
- **Table Conflict Prevention**: Real-time table availability check prevents double-booking the same table for the same date and time slot.
- **Automated HTML Email Confirmations**: Automatic booking confirmation and cancellation emails sent to customer email addresses (via Nodemailer).
- **My Reservations Dashboard**: Track active vs completed/cancelled reservations with table numbers and status labels.
- **User Profile Management**: Update user profile details and save favorite restaurants.

### 👑 Admin Management Dashboard (`/admin`)
- **Strict Role-Based Access Control (RBAC)**: Backend JWT & role verification blocks non-admin access.
- **Real-Time Analytics**: Metrics cards for total bookings, guests served, estimated booking revenue, and active restaurants.
- **System-Wide Reservation Control**: View, filter, and change reservation statuses (`Confirmed`, `Completed`, `Cancelled`) or delete bookings.
- **Restaurant Inventory CRUD**: Add new restaurants, edit seating capacity, change table counts, or remove entries via modal interface.
- **User Role Management**: List registered users and toggle roles between **Customer** and **Admin**.

### 🔒 Security & Backend Hardening
- **JWT Token Authentication**: Signed JWT tokens issued upon signup/login and validated via middleware (`verifyToken`, `requireAdmin`).
- **Password Hashing**: Passwords encrypted with `bcryptjs` (salt factor 10).
- **Protected REST API Endpoints**: Protected admin management routes.
- **Brute-Force & Rate Limiting**: `express-rate-limit` rate limiters on authentication and API routes.
- **Security HTTP Headers**: `helmet` security header protection.
- **Resilient MongoDB & Hybrid Fallback Architecture**: Custom string `_id` schema support across models enabling seamless operation with both custom string IDs (e.g. `restaurant1`, `res_demo_101`) and standard Mongo ObjectIDs, preventing Mongoose `Cast to ObjectId failed` errors.
- **Automatic Data & Admin Seeding**: Automatically seeds default system admin (`admin`) and restaurant data upon MongoDB connection or fallback.

---

## 📁 Repository Structure

```
restaurant-table-reservation-system/
├── backend/
│   ├── config/          # Database configuration (MongoDB Atlas / local + fallback)
│   ├── controllers/     # Controller logic (Users, Reservations, Restaurants)
│   ├── middleware/      # Auth & Role verification (verifyToken, requireAdmin)
│   ├── models/          # Mongoose Schemas (User, Reservation, Restaurant)
│   ├── routes/          # Express API Routes (/users, /reservations, /restaurants)
│   ├── services/        # Nodemailer HTML Email Service
│   ├── server.js        # Express Server Entry Point
│   ├── .env             # Local Environment Variables
│   ├── .env.example     # Environment blueprint template
│   └── package.json
├── frontend/
│   ├── public/          # Static assets & images
│   ├── src/
│   │   ├── pages/       # React pages (ReservationPage, DashboardPage, AdminDashboardPage, LoginPage, SignupPage)
│   │   ├── styles/      # CSS modular stylesheets (admin.css, dashboard.css, etc.)
│   │   ├── App.jsx      # React router configuration
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js   # Vite server & API proxy config
│   └── package.json
├── package.json         # Root scripts wrapper
└── README.md
```

---

## 🔑 Default Accounts

| Role | Username | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **Customer** | `namrata2040` | `password123` | Table Reservation & User Dashboard |
| **Admin** | `admin` | `adminpassword` | Full Admin Dashboard (`/admin`) & System Controls |

---

## 🚀 Local Development Setup

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [MongoDB](https://www.mongodb.com/) (Optional: Runs in **In-Memory Fallback Mode** if local MongoDB is offline)

### 2. Installation
Clone the repository and install dependencies:

```bash
git clone https://github.com/namrata2040/restaurant-table-reservation-system.git
cd restaurant-table-reservation-system

# Install backend and frontend dependencies
npm run install-all
```

### 3. Running the Application
Start the backend server and frontend development server:

```bash
# Terminal 1: Start Backend API Server (Port 5000)
cd backend
npm start

# Terminal 2: Start Frontend Vite Server (Port 5173)
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 🍃 How to Add & Set Up MongoDB

You can run MongoDB either **locally on your computer** or via **MongoDB Atlas Cloud**.

### Option A: Local MongoDB Setup (Community Server)
1. Download and install [MongoDB Community Server](https://www.mongodb.com/try/download/community).
2. Ensure the MongoDB service is running on your machine (default port `27017`).
3. Open `backend/.env` and verify the `MONGO_URI`:
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/restaurantDB
   ```
4. Restart the backend server (`npm start`). You will see:
   `MongoDB Connected Successfully to: mongodb://127.0.0.1:27017/restaurantDB`

---

### Option B: MongoDB Atlas Cloud Setup (Free Tier M0)
1. Sign up for a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Click **Create** -> Choose **Free (M0)** cluster -> Select a cloud provider/region.
3. Under **Database Access**:
   - Click **Add New Database User**.
   - Create a username (e.g. `dbuser`) and password (e.g. `MySecurePassword123`).
4. Under **Network Access**:
   - Click **Add IP Address**.
   - Select **Allow Access from Anywhere** (`0.0.0.0/0`) and click **Confirm**.
5. Click **Database** -> **Connect** -> Choose **Drivers (Node.js)**.
6. Copy the connection string format:
   `mongodb+srv://<username>:<password>@cluster0.xxxx.mongodb.net/restaurantDB?retryWrites=true&w=majority`
7. Replace `<username>` and `<password>` with your database user credentials.
8. Paste the connection string into `backend/.env` or Render environment variables:
   ```env
   MONGO_URI=mongodb+srv://dbuser:MySecurePassword123@cluster0.xxxx.mongodb.net/restaurantDB?retryWrites=true&w=majority
   ```

> 💡 **Zero-Config Fallback**: If MongoDB is not running or offline, the backend automatically runs in **In-Memory Fallback Mode** so testing and demonstration work seamlessly out of the box!

---

## ☁️ Deployment Guide

### Full-Stack Deployment on Render (Recommended)

1. **Push your repository** to GitHub.
2. Sign in to [Render](https://render.com/) and click **New +** -> **Web Service**.
3. Select your GitHub repository (`restaurant-table-reservation-system`).
4. Configure service settings:
   - **Environment**: `Node`
   - **Build Command**: `npm run build`
   - **Start Command**: `npm start`
5. Add **Environment Variables**:
   - `PORT`: `5000`
   - `JWT_SECRET`: `your_random_production_jwt_secret_key`
   - `MONGO_URI`: `mongodb+srv://<username>:<password>@cluster0.mongodb.net/restaurantDB?retryWrites=true&w=majority`
   - `SMTP_HOST`: `smtp.gmail.com` (Optional for production email delivery)
   - `SMTP_USER`: `your_email@gmail.com`
   - `SMTP_PASS`: `your_app_password`
6. Click **Create Web Service**.

---

## 🔌 API Endpoints Summary

### User Endpoints (`/users`)
- `POST /users/signup` - Register user & issue JWT
- `POST /users/login` - Authenticate user & issue JWT
- `GET /users` - List all users (Protected: Admin)
- `PUT /users/:userId` - Update user profile (Protected: Authenticated User)
- `PUT /users/:userId/role` - Toggle user role (Protected: Admin)

### Reservation Endpoints (`/reservations`)
- `POST /reservations` - Reserve table & trigger HTML confirmation email
- `GET /reservations/user/:userId` - Get user reservations
- `GET /reservations/all` - Get all reservations (Protected: Admin)
- `PUT /reservations/:id/cancel` - Cancel reservation & trigger cancellation email
- `PUT /reservations/:id/status` - Update booking status (Protected: Admin)
- `DELETE /reservations/:id` - Delete reservation (Protected: Admin)

### Restaurant Endpoints (`/restaurants`)
- `GET /restaurants` - List restaurants
- `POST /restaurants` - Add restaurant (Protected: Admin)
- `PUT /restaurants/:id` - Edit restaurant (Protected: Admin)
- `DELETE /restaurants/:id` - Delete restaurant (Protected: Admin)

---

## 📄 License

This project is open-source under the [ISC License](LICENSE).
