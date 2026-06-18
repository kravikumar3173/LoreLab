# LoreLab 🎬 — Frontend & Backend Localhost Setup Guide

This project is structured as a full-stack, enterprise-ready web application. It features a complete logical separation of **Frontend** and **Backend** code, unified by a high-performance Express-Vite orchestrator for seamless development on `localhost`.

---

## 📂 Architecture & Directory Structure

The files and folders in this repository are strictly organized into dedicated layers:

```text
├── src/                    # 💻 FRONTEND (React 19 + TypeScript + Vite)
│   ├── components/         # Reusable UI elements (Navbar, Cards, input zones)
│   ├── pages/              # Primary page/tab views (Home, History)
│   ├── hooks/              # Custom hooks for state and server calls (useDrama, useHistory)
│   ├── context/            # React global context (Theme, settings)
│   ├── utils/              # Client-side utility functions (image compression, export)
│   ├── main.tsx            # React client entry point
│   └── App.tsx             # Main React application shell
│
├── server/                 # ⚙️ BACKEND (Express Node.js + TypeScript)
│   ├── config/             # Database connection setup & fallback configs
│   ├── controllers/        # Route handler functions containing business logic
│   ├── routes/             # Express API router definitions (/api/drama, /api/health)
│   ├── models/             # Schema-less data models with JSON and MongoDB dual-fallback
│   └── utils/              # Backend services, including the Google Gen AI (Gemini) API
│
├── public/                 # 📂 Static assets & user uploads folder
├── data/                   # 💾 Local JSON-file storage (database fallback of the app)
├── server.ts               # 🔗 Full-Stack Orchestrator / Custom Express Server
├── package.json            # 📦 Workspace dependencies and running scripts
└── .env.example            # 🗺️ Template for your secret credentials
```

---

## 🛠️ Step 1: Local Prerequisites

To run this application on your local machine, ensure you have the following installed:

1. **Node.js** (v18.x or v20.x recommended)
2. **NPM** (comes bundled with Node.js)
3. **MongoDB** (Optional): The application includes an automated smart fallback. If MongoDB is not running or credentials are not supplied, it automatically utilizes a high-performance local JSON-file cache system inside `./data/`, so MongoDB is not strictly required to get started right away!

---

## ⚙️ Step 2: Environment Configuration

Before launching the app, configure your local environment keys:

1. In the root directory, create a new file named `.env` by copying `.env.example`:
   ```bash
   cp .env.example .env
   ```
2. Open the newly created `.env` file and insert your API keys:
   ```env
   # Your Groq API Key - Required for AI analysis
   # Get a free key at: https://console.groq.com/keys
   GROQ_API_KEY="gsk_YourActualGroqApiKeyGoesHere"

   # Local app environment metadata
   APP_URL="http://localhost:3000"

   # MongoDB Connection string (Leave empty or unchanged to use the offline JSON file-based database)
   MONGODB_URI="mongodb://localhost:27017/lorelab"
   ```

---

## 🚀 Step 3: Run the Application on Localhost

You have **two options** to clean-boot the app on your computer:

### Option A: Unified Full-Stack Mode (Highly Recommended)
This runs the Express backend and the Vite frontend on a *single unified port* (`3000`), allowing Express to handle API requests and Vite to hot-reload React assets automatically:

1. **Install all dependencies:**
   ```bash
   npm install
   ```
2. **Start the collaborative dev server:**
   ```bash
   npm run dev
   ```
3. Open your browser and navigate to:
   👉 **`http://localhost:3000`**

---

### Option B: Decoupled Standalone Mode
If you prefer to run the **Backend API** and the **Frontend client** as completely separate server processes on different ports:

#### 1. Setup & Start the Backend Server (on Port 3000)
Edit `server.ts` or run a headless instance to host the REST API:
```bash
# Starts the background port controller
npx tsx server.ts
```
*Your backend endpoints are now fully active at `http://localhost:3000/api/`*

#### 2. Start the Frontend Vite Server (on Port 5173 / any available port)
Run standard Vite in a separate terminal:
```bash
npx vite
```
*Your web interface is now running independently on `http://localhost:5173` with fast hot-module replacement (HMR).*

---

## 📦 Production Build & Deployment

To build a production-ready, highly compressed distribution bundle:

1. **Compile both layers:**
   ```bash
   npm run build
   ```
   *This command compiles the React frontend into static assets `/dist` and bundles the entire backend into a fast CJS file entry point `/dist/server.cjs`.*

2. **Launch the optimized production bundle locally:**
   ```bash
   npm start
   ```

Enjoy building and exploring! 🎬
