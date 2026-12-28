# Nepal Pharma Times — Full-Stack Portal & Admin CMS

A full-stack pharmaceutical journalism, regulatory tracking, academic repository, and career portal for Nepal, built with **React + Vite + Tailwind CSS** (`client/`) and **Express + MySQL** (`server/`).

---

## Folder Structure

```
Nepal Pharma Times/
├── client/                        # React + Vite + Tailwind CSS Frontend
│   ├── public/                    # Static images & logos
│   ├── src/
│   │   ├── admin/                 # Full Admin Dashboard CMS (/admin)
│   │   │   ├── AdminApp.jsx       # Admin layout, sidebar, routing & toast notifications
│   │   │   ├── AdminLogin.jsx     # Admin JWT authentication screen
│   │   │   ├── components/        # ImageUploader, DocumentUploader, ModalForm
│   │   │   └── sections/          # DashboardOverview, HeroManager, TickerManager,
│   │   │                          # UpdatesManager, NewsManager, ResearchManager,
│   │   │                          # JobsManager, StudyManager, SiteTextEditor,
│   │   │                          # InquiriesManager, MediaLibrary, AccountSettings
│   │   ├── components/            # Public UI components (Header, HeroSlider, NewsFeed, etc.)
│   │   ├── context/               # SiteDataContext (fetches /api/bootstrap with static fallback)
│   │   ├── data/                  # Static fallback data (pharmaData.js)
│   │   ├── pages/                 # Public pages (Home, News & Notice, Study, Jobs, About, Detail)
│   │   └── services/              # API client & file upload helpers (api.js)
│   └── vite.config.js             # Proxies /api and /uploads to http://localhost:5001
│
└── server/                        # Express + MySQL Backend API
    ├── .env                       # Environment & MySQL credentials
    ├── .env.example               # Example environment variables
    ├── uploads/                   # Uploaded images & PDF documents (auto-created)
    └── src/
        ├── config/                # env.js, db.js (mysql2 connection pool)
        ├── controllers/           # Route handlers for auth, posts, research, jobs, study, etc.
        ├── database/
        │   ├── schema.sql         # 13 MySQL tables (CREATE TABLE IF NOT EXISTS)
        │   ├── seedData.js        # Initial seed content matching the portal
        │   └── initDb.js          # Auto-creates DB, tables, admin account & seed data
        ├── middleware/            # JWT auth (verifyToken, requireAdmin), multer upload, errorHandler
        ├── routes/                # Express routers mounted under /api
        ├── utils/                 # asyncHandler & JSON/entity formatters
        ├── app.js                 # Express app setup (CORS, Helmet, Morgan, static /uploads)
        └── server.js              # Entry point: initializes MySQL & starts HTTP server
```

---

## Prerequisites

- **Node.js** v18+ (recommended v20+)
- **MySQL Server** running locally (e.g., MySQL 8.x / 9.x on `127.0.0.1:3306`)

---

## 1. Configure MySQL & Environment Variables

Make sure your local MySQL server is running, then open `server/.env` and set your MySQL password (and any custom settings if needed):

```env
PORT=5001
NODE_ENV=development

# MySQL Database Configuration
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_root_password
DB_NAME=nepal_pharma_times

# Authentication & Security
JWT_SECRET=npt_local_dev_jwt_secret_2026_change_me
JWT_EXPIRES_IN=7d

# Default Admin Seed Account
ADMIN_NAME=Nepal Pharma Admin
ADMIN_EMAIL=admin@nepalpharmatimes.com.np
ADMIN_PASSWORD=Admin@123

# CORS Allowed Origins
CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:5173

# Public website URL used for links in newsletter emails
CLIENT_URL=http://localhost:5173
```

> **Note:** You do **not** need to manually create the `nepal_pharma_times` database or tables in MySQL. The backend handles that automatically.

---

## 2. Start the Backend Server

```bash
cd server
npm install      # (Already installed if cloned/set up locally)
npm run dev      # Starts with nodemon on http://localhost:5001
```

Or for production:

```bash
cd server
npm start
```

### How Automatic Database Setup & Seeding Works

When `server/src/server.js` starts (or when you run `npm run db:init` inside `server/`):

1. **Database Creation:** Connects to MySQL and executes `CREATE DATABASE IF NOT EXISTS nepal_pharma_times`.
2. **Table Creation:** Executes `server/src/database/schema.sql`, automatically creating all **13 tables** if they don't exist:
   - `admins`, `users`
   - `hero_slides`, `ticker_notices`, `update_cards`
   - `research_papers`, `news_notices`
   - `jobs`, `job_applications`
   - `study_materials`, `colleges`
   - `site_contents`, `inquiries`, `media_files`
3. **Automatic Seeding:** Checks each table; if empty, inserts:
   - Default administrator account (`ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`, hashed with `bcryptjs`)
   - All hero cards, ticker notices, DDA/NPC & Local Mfg. cards, research papers, news & notices, job vacancies, study material tabs, pharmacy colleges, and site-wide texts (`general`, `home`, `pages`, `about`, `postDetail`).

You can also initialize/seed the database manually without starting the HTTP server:

```bash
cd server
npm run db:init
```

---

## 3. Start the Frontend Client

In a separate terminal:

```bash
cd client
npm install      # (Already installed)
npm run dev      # Starts Vite dev server on http://localhost:5173
```

Vite is configured (`client/vite.config.js`) to proxy `/api/*` and `/uploads/*` requests to `http://localhost:5001`.

- **Public Website:** http://localhost:5173/
- **Admin Dashboard:** http://localhost:5173/admin

---

## 4. Admin Dashboard Login Credentials

Navigate to **http://localhost:5173/admin** and sign in with the seeded administrator credentials:

- **Email:** `admin@nepalpharmatimes.com.np`
- **Password:** `Admin@123`

*(You can update the admin name, email, and password anytime inside the **Account & Users** tab in the Admin Dashboard.)*

### What You Can Manage in the Admin Dashboard

- **Dashboard Overview:** Live counts of news, jobs, research papers, applications, and inquiries.
- **Hero Cards:** Edit featured hero cards, badges, images, and details.
- **Ticker Notices:** Add/edit/toggle scrolling top notice bar items.
- **DDA & Spotlight:** Manage DDA & NPC Updates and Local Manufacturing Spotlight cards.
- **News & Notices:** Full CRUD with categories, urgent flags, excerpts, full content, and image upload.
- **Research Papers:** Full CRUD for research studies, DOI, theme colors, and featured flags.
- **Jobs & Applications:** Post/edit pharma job vacancies and review/update candidate applications.
- **Study & Colleges:** Edit curriculum tabs (`Diploma`, `B.Pharm`, `Medicine Info`, `Jurisprudence`), upload downloadable PDFs, and manage the accredited Pharmacy Colleges directory.
- **Site Text & About:** Edit all website copy — site name, logo, footer, home headings, page banners, founder bio/photo, mission/vision, contact secretariat, and post detail callouts.
- **Inquiries:** View and manage press releases / inquiries submitted from the About page.
- **Media Library:** Upload images and PDFs directly to `server/uploads/` and copy their URLs.
- **Account & Users:** Update admin profile, change password, and view/manage registered portal members.

---

## 5. Key API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server & MySQL health check |
| `GET` | `/api/bootstrap` | Public | All active site data & texts in one payload |
| `POST` | `/api/auth/admin/login` | Public | Admin login (returns JWT token) |
| `GET/PUT` | `/api/auth/admin/me` & `/profile` | Admin | Get/update admin profile |
| `PUT` | `/api/auth/admin/password` | Admin | Change admin password |
| `GET/POST/PUT/DELETE` | `/api/posts/news` | Public GET / Admin write | News & regulatory notices |
| `GET/POST/PUT/DELETE` | `/api/posts/hero` | Public GET / Admin write | Hero featured cards |
| `GET/POST/PUT/DELETE` | `/api/posts/ticker` | Public GET / Admin write | Ticker notices |
| `GET/POST/PUT/DELETE` | `/api/posts/updates` | Public GET / Admin write | DDA/NPC & Local Mfg cards |
| `GET/POST/PUT/DELETE` | `/api/research` | Public GET / Admin write | Research papers |
| `GET/POST/PUT/DELETE` | `/api/jobs` & `/api/jobs/:id/apply` | Public GET+Apply / Admin write | Jobs & applications |
| `GET/PUT` | `/api/study/materials` | Public GET / Admin write | Study material tabs |
| `GET/POST/PUT/DELETE` | `/api/study/colleges` | Public GET / Admin write | Pharmacy colleges directory |
| `GET/PUT` | `/api/site-contents/:key` | Public GET / Admin write | Site-wide text & JSON content |
| `POST/GET/PATCH/DELETE` | `/api/inquiries` | Public POST / Admin manage | Contact/editorial inquiries |
| `POST/GET/DELETE` | `/api/upload/image`, `/document`, `/media` | Admin | File uploads & media library |
