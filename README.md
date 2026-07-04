# QuickBite | Online Food Ordering & Live Delivery Tracking Platform

A modern, responsive, full-stack food delivery application built using **React (Vite)**, **Node.js (Express)**, **MongoDB (Mongoose)**, and **Tailwind CSS**. It features real-time order tracking notifications using **Socket.io**, an interactive Swagger API playground, sandbox Stripe checkout simulation, and dynamic theme switching.

---

## 🌟 Key Features

1. **User Authentication**: Secure register, login, and forgot-password flows using JSON Web Tokens (JWT) and `bcryptjs` password hashing. Contains a custom user profile displaying favorites, addresses, and order history.
2. **Dynamic Browse Feed**: Browse menus by category tags (Pizza, Burgers, Sushi, etc.), search by name, or sort restaurants by delivery speed, rating, minimum order amount, or newness.
3. **Cart Drawer**: Add items, dynamically increment/decrement quantities, compute charges, and check out from a single kitchen. Employs a guest checkout state that syncs automatically upon logging in.
4. **Interactive Sandbox Payments**: Simulates checkout validations using Stripe, Razorpay, or COD.
5. **Real-time Order Tracker**: Uses Socket.io to stream delivery status changes (`Pending` -> `Preparing` -> `Out for Delivery` -> `Delivered`) instantly from the store to the consumer's screen.
6. **Robust Admin Dashboard**: Visual KPI counts (revenue, users, kitchens, dishes), order status update controllers, and CRUD managers for menu items and restaurants.
7. **Responsive & Premium Design**: Custom styled scrollbars, glassmorphism cards, micro-animations, loading skeletons, and Light/Dark mode.
8. **Interactive Swagger Docs**: Visual API playground available directly in your browser.
9. **Zero-Configuration Setup**: Smart fallback connects to an **in-memory database** (`mongodb-memory-server`) automatically on startup if a local MongoDB service is missing.

---

## 🛠️ Technology Stack

- **Frontend**: React (Vite), Tailwind CSS v3, React Router DOM, Lucide Icons, Socket.io-client, Axios.
- **Backend**: Node.js, Express.js, Socket.io, JWT (jsonwebtoken), bcryptjs, Multer.
- **Database**: MongoDB, Mongoose ODM.
- **API Documentation**: Swagger UI Express, Swagger JSDoc.

---

## 📂 Project Directory Structure

```text
/Project
│  docker-compose.yml       # Docker Compose service definition
│  README.md                # System Setup instructions (this file)
│
├───client                  # React SPA Client (Vite)
│   │  package.json
│   │  tailwind.config.js
│   │  postcss.config.js
│   │  index.html
│   │  Dockerfile
│   └───src
│       ├───components      # Navbar, Footer, Skeletons, Notification banners
│       ├───context         # AuthContext, CartContext, SocketContext providers
│       ├───pages           # Home, Details, Login, Checkout, Tracking, Profile, Admin
│       ├───utils           # Axios config (api.js)
│       └───main.jsx / App.jsx
│
└───server                  # Node Express server
    │  package.json
    │  server.js            # Express Entrypoint
    │  seed.js              # Database seed CLI utility
    │  autoSeed.js          # Auto-seeder module on startup
    │  Dockerfile
    │  .env                 # Configuration file
    │
    ├───config              # Database, Socket.io, and Swagger initialization
    ├───controllers         # Request logic controllers
    ├───middleware          # JWT Auth, Role verification, and Error formatting
    ├───models              # Mongoose database models
    └───routes              # REST endpoints routing maps
```

---

## ⚙️ Setup & Running Instructions

### Prerequisites
- **Node.js**: v18.0.0+ (Tested on v22)
- **NPM**: v9.0.0+ (Tested on v10)
- **MongoDB**: (Optional) Standard local service on default port 27017 or Atlas URI. The backend automatically switches to a self-contained in-memory database if no connection is active.

---

### Step 1: Run the Backend Server

1. Open a terminal in `/server` directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   npm run dev
   ```
   *Note: On boot, the server will scan for a database. If it defaults to the in-memory database, it will immediately execute `autoSeed.js` to seed categories, restaurants, menu items, reviews, and credentials.*

- **Backend URL**: `http://localhost:5000`
- **Swagger Documentation**: [http://localhost:5000/api-docs](http://localhost:5000/api-docs)

---

### Step 2: Run the React Client

1. Open a separate terminal in `/client` directory:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the dev client:
   ```bash
   npm run dev
   ```

- **Client URL**: `http://localhost:5173` (or `http://localhost:5174` if port 5173 is occupied)

---

## 🔑 Sandbox Credentials for Demo Testing

You can use these credentials to log in instantly. Since the database auto-seeds, these profiles exist out-of-the-box:

### 1. Store Administrator Profile
- **Email**: `admin@food.com`
- **Password**: `password123`
- **Permissions**: Full access to analytics, updating order statuses, and adding/deleting restaurants or menu items.

### 2. Standard Customer Profile
- **Email**: `user@food.com`
- **Password**: `password123`
- **Permissions**: Browsing, adding items to cart, checkout, and checking live delivery statuses.

---

## 📦 Docker Containerization (Optional)

To run the entire ecosystem (MongoDB, Backend, and Frontend) inside containers, run this command from the root folder:
```bash
docker-compose up --build
```
- **React Client URL**: `http://localhost:8080`
- **Express Server URL**: `http://localhost:5000`
- **MongoDB Database**: `mongodb://localhost:27017`
