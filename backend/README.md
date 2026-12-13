# IPMS Backend — Node.js + Express Modular Monolith (Render + Neon)

Implements the Application Tier and Data/Storage/Mail Adapters from the IPMS architecture diagram:
- **12 Domain Modules (`/api/v1`)**: `AUTH`, `STU`, `COM`, `OPP`, `ELG`, `APP`, `DRV`, `INT`, `OFR`, `NTF`, `RPT`, `ADM`
- **Middleware**: `express-rate-limit`, JWT `HttpOnly` cookie + Bearer authentication, `requireRole` RBAC, Zod request validation, central error handler
- **Adapters**: Prisma ORM (Neon PostgreSQL), private volume PDF storage (`UPLOAD_DIR`), optional external SMTP (`nodemailer`)

## 1. Neon PostgreSQL Setup
1. Create a free database at [neon.tech](https://neon.tech).
2. Copy the PostgreSQL connection string (`postgresql://...?sslmode=require`).

## 2. Local Full-Stack Run
```bash
cd backend
cp .env.example .env   # set DATABASE_URL and JWT_SECRET
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

In another terminal (project root):
```bash
# set VITE_API_BASE_URL=http://localhost:5000/api/v1 in .env
npm run dev
```

## 3. Deploy Backend to Render
1. Push repository to GitHub.
2. On [render.com](https://render.com), create a **New Web Service** (or use `render.yaml` Blueprint) with:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install && npx prisma generate && npx prisma db push --accept-data-loss`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/v1/health`
3. Add Environment Variables on Render:
   - `DATABASE_URL` = your Neon connection string
   - `JWT_SECRET` = strong random secret
   - `FRONTEND_URL` = your Vercel URL (e.g. `https://ipms-app.vercel.app`)
   - `UPLOAD_DIR` = `/var/data/uploads` (if attaching a Render Persistent Disk, else `/tmp/ipms-uploads`)
4. Seed the Neon database once (`npm run db:seed` locally against `DATABASE_URL`, or click **Reset demo data** in any portal sidebar to invoke `POST /api/v1/demo/reset`).

## 4. Deploy Frontend to Vercel
1. Import the repo root in Vercel (Framework Preset: **Vite**).
2. Add Environment Variable:
   - `VITE_API_BASE_URL` = `https://<your-render-service>.onrender.com/api/v1`
3. Deploy — `vercel.json` handles React Router v6 client-side routing.
