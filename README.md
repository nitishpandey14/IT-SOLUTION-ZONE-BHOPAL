# IT SOLUTION ZONE BHOPAL

Full-stack corporate website, admin management console, REST API, and MongoDB Atlas integration for **IT SOLUTION ZONE BHOPAL** (Bhopal, Madhya Pradesh, India).

## Project Structure

Four independent Pure JavaScript modules:

```text
it-solution-zone/
├── frontend/          # Public corporate website (React, Vite, JS/.jsx, Tailwind CSS)
├── admin/             # Business & catalog admin dashboard (React, Vite, JS/.jsx, Tailwind CSS)
├── backend/           # Node.js + Express REST API (/api/v1)
├── database/          # MongoDB Atlas connection & non-destructive seed utility
├── .gitignore
└── README.md
```

## Technology Stack (Pure JavaScript)

- **Frontend:** React 18, Vite, JavaScript (`.jsx`), Tailwind CSS, React Router DOM, Lucide Icons, Axios
- **Admin Panel:** React 18, Vite, JavaScript (`.jsx`), Tailwind CSS, React Router DOM, Lucide Icons, Axios
- **Backend:** Node.js, Express.js (`.js`), Mongoose, JWT, bcrypt, Multer, Helmet, Express Rate Limit, Nodemailer
- **Database:** MongoDB Atlas

---

## Local Development Setup

### 1. Configure Environment Variables

- **Backend (`backend/.env`):** Copy `backend/.env.example` to `backend/.env` and set your MongoDB Atlas `MONGO_URI`, a strong `JWT_SECRET`, `FRONTEND_URL`, and `ADMIN_URL`.
- **Frontend (`frontend/.env`):** Copy `frontend/.env.example` to `frontend/.env` (`VITE_API_URL=http://localhost:5000/api/v1`).
- **Admin (`admin/.env`):** Already configured for local development (`VITE_API_URL=http://localhost:5000/api/v1`, `VITE_FRONTEND_URL=http://localhost:5173`).

### 2. Install Dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
cd ../admin && npm install
```

### 3. Seed Default Categories, Services, Partners & Initial Settings (Non-Destructive)

```bash
cd database
npm run seed
```

### 4. Run Services

```bash
# Terminal 1: Backend API (http://localhost:5000)
cd backend && npm run dev

# Terminal 2: Public Website (http://localhost:5173)
cd frontend && npm run dev

# Terminal 3: Admin Panel (http://localhost:5174)
cd admin && npm run dev
```

### 5. First-Time Admin Setup

When no administrator account exists yet, open `http://localhost:5174/setup-admin` in your browser (or visit `/login`, which detects setup status automatically). Once the first administrator account is created, one-time initial signup is permanently disabled.

---

## Testing & Verification

```bash
# Backend integration tests (API, Auth, MongoDB CRUD, Image Upload)
cd backend && npm test

# Production builds
cd frontend && npm run build
cd ../admin && npm run build
```

---

## Production Deployment

### 1. Database — MongoDB Atlas
- Create a MongoDB Atlas cluster, database user, and network access rules.
- Set the Atlas connection string in Render's backend `MONGO_URI` environment variable.

### 2. Backend — Render
- **Root Directory:** `backend` (or run `cd backend && npm start` from repo root)
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/v1/health`
- **Required Env Vars:** `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `FRONTEND_URL`, `ADMIN_URL`, `CORS_ORIGINS` (comma-separated Cloudflare Pages & custom domains), and optional `ADMIN_SETUP_TOKEN` / `SMTP_*`.

### 3. Frontend — Cloudflare Pages
- **Root Directory:** `frontend`
- **Build Command:** `npm run build`
- **Build Output Directory:** `dist`
- **SPA Routing:** Handled by `frontend/public/_redirects` (`/* /index.html 200`)
- **Env Vars:** `VITE_API_URL=https://<your-render-backend>.onrender.com/api/v1`

### 4. Admin Panel — Cloudflare Pages
- **Root Directory:** `admin`
- **Build Command:** `npm run build`
- **Build Output Directory:** `dist`
- **SPA Routing:** Handled by `admin/public/_redirects` (`/* /index.html 200`)
- **Env Vars:**
  - `VITE_API_URL=https://<your-render-backend>.onrender.com/api/v1`
  - `VITE_FRONTEND_URL=https://<your-public-site>.pages.dev`
