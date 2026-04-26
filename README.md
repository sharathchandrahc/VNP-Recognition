# 🛡️ GuardGate — Vehicle Access Control System

A mobile-first security app for gate guards to scan vehicle licence plates and verify access in real time.

---

## ✨ Features

- 📷 **Live camera scanning** with auto OCR (Tesseract.js — no API key needed)
- 📁 **Photo upload fallback** when live scan fails
- ⌨️ **Manual plate entry** as last resort
- ✅ **Instant authorized / denied result** with owner details
- 🚗 **Vehicle registry** — add/edit/delete with plate, name, unit, mobile, type, photo
- 📋 **Scan logs** with timestamps, stats dashboard
- 🔍 **Optional Claude Vision** upgrade for higher OCR accuracy
- 📱 **PWA-ready** — works on any phone browser, no install needed

---

## 🗂️ Project Structure

```
vehicle-guard-app/
├── backend/               # Node.js + Express API
│   ├── db/database.js     # PostgreSQL schema + connection
│   ├── routes/
│   │   ├── vehicles.js    # CRUD for vehicle registry
│   │   ├── logs.js        # Scan log read/write/stats
│   │   └── ocr.js         # Plate lookup + optional Claude Vision
│   ├── server.js          # Express entry point
│   ├── .env.example       # Environment variable template
│   └── railway.toml       # Railway deployment config
│
└── frontend/              # React PWA
    ├── src/
    │   ├── pages/
    │   │   ├── Scanner.jsx    # Live camera + OCR + result
    │   │   ├── Admin.jsx      # Vehicle registry management
    │   │   └── Logs.jsx       # Scan history + stats
    │   ├── utils/api.js       # API client
    │   ├── App.js             # App shell + navigation
    │   └── App.css            # Full styling
    └── public/index.html
```

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- Node.js v18+
- PostgreSQL (local or free cloud instance)
- Git

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/vehicle-guard-app.git
cd vehicle-guard-app
```

### 2. Set up the Backend
```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` and fill in your database URL:
```
DATABASE_URL=postgresql://postgres:password@localhost:5432/vehicleguard
PORT=5000
```

Start backend:
```bash
npm run dev
```

### 3. Set up the Frontend
```bash
cd ../frontend
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000) on your phone or browser.

---

## ☁️ Deploy to Railway (Free Cloud Hosting)

### Step 1 — Push to GitHub (see section below)

### Step 2 — Deploy Backend
1. Go to [railway.app](https://railway.app) → **New Project**
2. Select **Deploy from GitHub repo** → choose `vehicle-guard-app`
3. Set **Root Directory** to `backend`
4. Railway auto-detects Node.js and starts the server

### Step 3 — Add PostgreSQL
1. In your Railway project → **+ New Service** → **Database** → **PostgreSQL**
2. Click the PostgreSQL service → **Variables** tab → copy `DATABASE_URL`
3. Go to your backend service → **Variables** → add:
   ```
   DATABASE_URL=<paste value>
   NODE_ENV=production
   FRONTEND_URL=https://your-frontend-url.vercel.app
   ```

### Step 4 — Deploy Frontend
1. Go to [vercel.com](https://vercel.com) → **New Project** → import GitHub repo
2. Set **Root Directory** to `frontend`
3. Add environment variable:
   ```
   REACT_APP_API_URL=https://your-backend.railway.app
   ```
4. Deploy ✅

### Step 5 — (Optional) Enable Claude Vision for better OCR
In Railway backend variables, add:
```
ANTHROPIC_API_KEY=your_key_here
```
Get your key at [console.anthropic.com](https://console.anthropic.com) — ~$5 free credits on signup.

---

## 📤 Push to GitHub

Follow these exact steps:

```bash
# 1. Go to github.com → New Repository
#    Name: vehicle-guard-app
#    Visibility: Private (recommended)
#    Do NOT initialize with README
#    Click "Create repository"

# 2. In your terminal, navigate to the project folder
cd vehicle-guard-app

# 3. Initialize git
git init

# 4. Stage all files
git add .

# 5. First commit
git commit -m "feat: initial GuardGate app — scanner, admin panel, scan logs"

# 6. Add your GitHub remote (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/vehicle-guard-app.git

# 7. Push
git branch -M main
git push -u origin main
```

Done! Your code is now on GitHub. ✅

---

## 🔐 Environment Variables Reference

| Variable | Where | Description |
|---|---|---|
| `DATABASE_URL` | backend | PostgreSQL connection string |
| `PORT` | backend | Server port (default 5000) |
| `NODE_ENV` | backend | `development` or `production` |
| `FRONTEND_URL` | backend | Frontend URL for CORS |
| `ANTHROPIC_API_KEY` | backend | Optional — enables Claude Vision OCR |
| `REACT_APP_API_URL` | frontend | Backend API base URL |

---

## 📡 API Endpoints

### Vehicles
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/vehicles` | List all vehicles |
| GET | `/api/vehicles/check/:plate` | Check if plate is authorized |
| POST | `/api/vehicles` | Add new vehicle |
| PUT | `/api/vehicles/:id` | Update vehicle |
| DELETE | `/api/vehicles/:id` | Delete vehicle |

### Scan Logs
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/logs` | Get all logs (with vehicle details) |
| GET | `/api/logs/stats` | Get summary stats |
| POST | `/api/logs` | Create log entry |
| DELETE | `/api/logs/:id` | Delete log entry |

### OCR
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/ocr/scan` | Submit plate or image for lookup |

---

## 🛣️ Roadmap (Phase 2)

- [ ] Admin login / PIN protection
- [ ] Push notifications for denied vehicles
- [ ] Export logs to CSV / Excel
- [ ] Vehicle photo uploads to Cloudinary
- [ ] Visitor pass — temporary access by time window
- [ ] Multi-gate / multi-guard support
- [ ] WhatsApp alert to owner on vehicle entry

---

## 🧠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Tesseract.js OCR, react-webcam |
| Backend | Node.js, Express |
| Database | PostgreSQL |
| OCR (basic) | Tesseract.js (free, in-browser) |
| OCR (upgrade) | Claude Vision API |
| Hosting (backend) | Railway |
| Hosting (frontend) | Vercel |

---

## 📄 License

MIT — free to use and modify.
