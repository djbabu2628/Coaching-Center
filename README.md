# BSA (BHANDE Sir's ACADEMY) — Full-Stack Portal

A production-ready full-stack coaching institute website and admin dashboard built with Vanilla JavaScript on the frontend, Node.js + Express.js on the backend, and MongoDB (via Mongoose) as the database.

---

## Table of Contents
1. [Features](#features)
2. [Folder Structure](#folder-structure)
3. [Environment Variables](#environment-variables)
4. [Backend Setup & Installation](#backend-setup--installation)
5. [Frontend Setup & Installation](#frontend-setup--installation)
6. [Database Seeding](#database-seeding)
7. [Running in Development](#running-in-development)
8. [Production Deployment](#production-deployment)
9. [REST API Documentation](#rest-api-documentation)
10. [Security & Performance Implementation](#security--performance-implementation)

---

## Features
- **Notice Board**: Scrolling marquee notice bar managed dynamically from the admin panel.
- **Course Catalog**: Filterable course list matching current academic programs.
- **Expert Faculty Profiles**: Bio cards and social channels managed by the admin.
- **Responsive Student Toppers**: Interactive results search, sorting, filtering (by course/year), and paginated result lists.
- **Lightbox Campus Gallery**: Seamless photo gallery with lazy-loaded image slides.
- **Admin Dashboard**: Full CRUD (Create, Read, Update, Delete) panel, backup operations, and password manager.
- **Dual Offline Fallback Cache**: Serves from local cache (`localStorage`) when the API server is unavailable.

---

## Folder Structure
```
Earn/
├── backend/
│   ├── src/
│   │   ├── config/             # Environment & DB configurations
│   │   ├── constants/          # HTTP statuses & response messages
│   │   ├── controllers/        # Express handlers (auth, settings, CRUD, backup)
│   │   ├── database/           # MongoDB seed script
│   │   ├── middleware/         # Security, rate limiter, uploads, auth handlers
│   │   ├── models/             # Mongoose schemas (Admin, Course, Results, etc.)
│   │   ├── routes/             # Express routes mount
│   │   ├── services/           # Business logic & factory handlers
│   │   ├── utils/              # API responders & custom errors
│   │   └── validators/         # Input request validators
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── css/                    # Styles (custom and Tailwind compiled)
│   ├── js/
│   │   ├── env.js              # Configured backend API URL
│   │   ├── api.js              # API service layer (with JWT handlers)
│   │   ├── storage.js          # local caching & offline fallback manager
│   │   ├── app.js              # Website initializer
│   │   ├── admin.js            # Admin dashboard logic
│   │   ├── components.js       # HTML generator components
│   │   └── animations.js       # Accordions, scroll reveals, lazy loaders
│   ├── index.html              # Main website
│   └── admin.html              # Admin panel
└── README.md                   # Project documentation
```

---

## Environment Variables
Create a `.env` file in the `backend/` folder based on `.env.example`:

| Key | Description | Example Value |
|---|---|---|
| `PORT` | Local server port | `5000` |
| `NODE_ENV` | App run environment | `development` / `production` |
| `MONGODB_URI` | Connection URI for MongoDB Atlas | `mongodb+srv://user:pass@cluster.mongodb.net/bsa` |
| `JWT_SECRET` | Secret key for JWT signatures | `use-a-strong-secret-key-32-chars` |
| `JWT_EXPIRE` | JWT duration | `7d` |
| `CLIENT_URL` | Frontend client origin (for CORS) | `http://localhost:5500` / `https://bsa.vercel.app` |
| `ADMIN_EMAIL` | Default admin email | `admin@bsa.com` |
| `ADMIN_PASSWORD`| Default admin seed password | `bsa@admin2024` |

---

## Backend Setup & Installation
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up the `.env` configuration file.

---

## Frontend Setup & Installation
1. Define the API backend address in `frontend/js/env.js`:
   ```javascript
   const ENV = {
     API_URL: 'http://localhost:5000/api', // Point to your backend URL
   };
   ```
2. Serve the `frontend/` directory using a local web server (e.g., Live Server in VS Code, or python simple server):
   ```bash
   python -m http.server 5500
   ```

---

## Database Seeding
To initialize the MongoDB database with default courses, faculty, mock results, and default settings from the original `SiteConfig`:
```bash
cd backend
npm run seed
```
This inserts:
- 1 Admin user (`admin@bsa.com` with password `bsa@admin2024`)
- Default courses & subjects
- Default faculty profiles
- Mock results & testimonials
- Dynamic FAQs & notices

---

## Running in Development
1. Run the backend API server with auto-reload:
   ```bash
   cd backend
   npm run dev
   ```
2. Serve the `frontend/` directory via your local server (e.g. `http://localhost:5500`).

---

## Production Deployment

### Backend (Render / Railway / Heroku / VPS)
1. Commit the `backend/` codebase to GitHub.
2. Link the repository to your host provider (e.g., Render Web Service).
3. Set the build command to `npm install` and start command to `npm start`.
4. Configure all environment variables in the host dashboard.
5. Secure MongoDB access by whitelisting the deployment server IP in MongoDB Atlas.

### Frontend (Vercel / Netlify / GitHub Pages)
1. Set the correct `API_URL` pointing to your deployed backend domain in `frontend/js/env.js`.
2. Deploy the `frontend/` directory as a static site.
3. Configure the backend CORS settings (`CLIENT_URL`) to allow requests from the deployed frontend domain.

---

## REST API Documentation

### Public Routes
- `GET /api/settings` - Retrieve all institute settings (Hero, SEO, Theme, Info, etc.)
- `GET /api/settings/:group` - Retrieve settings group (e.g., `institute`, `social`, `theme`, `seo`)
- `GET /api/courses` - Fetch course offerings
- `GET /api/faculty` - Fetch faculty profile cards
- `GET /api/results` - Retrieve student results
- `GET /api/results/query` - Paginate/search student results
- `GET /api/gallery` - Fetch campus photos
- `GET /api/testimonials` - Fetch testimonials
- `GET /api/faqs` - Fetch FAQ listing
- `GET /api/notices` - Fetch notices marquee list
- `POST /api/auth/login` - Authenticate admin credentials (email & password)

### Protected Routes (Requires Header: `Authorization: Bearer <JWT_TOKEN>`)
- `GET /api/auth/me` - Retrieve authenticated admin profile
- `PUT /api/auth/password` - Update admin password
- `PUT /api/settings/:group` - Modify configuration settings
- `POST /api/courses` \| `PUT /api/courses/:id` \| `DELETE /api/courses/:id` - Manage courses
- `POST /api/faculty` \| `PUT /api/faculty/:id` \| `DELETE /api/faculty/:id` - Manage faculty profiles
- `POST /api/results` \| `PUT /api/results/:id` \| `DELETE /api/results/:id` - Manage student topper records
- `POST /api/gallery` \| `DELETE /api/gallery/:id` - Upload or delete campus gallery images
- `POST /api/testimonials` \| `PUT /api/testimonials/:id` \| `DELETE /api/testimonials/:id` - Manage testimonials
- `POST /api/faqs` \| `PUT /api/faqs/:id` \| `DELETE /api/faqs/:id` - Manage FAQs
- `POST /api/notices` \| `PUT /api/notices/:id` \| `DELETE /api/notices/:id` - Manage notice board alerts
- `GET /api/backup/export` - Export entire DB as a JSON package
- `POST /api/backup/import` - Overwrite current database with JSON import
- `POST /api/backup/reset` - Wipe database and restore defaults

---

## Security & Performance Implementation
- **Helmet**: Secures response HTTP headers.
- **CORS**: Enforces origin validation.
- **Rate Limiting**: Defends from brute force attacks (auth routes locked to 10 requests / 15 mins).
- **express-mongo-sanitize**: Excludes query input operators (`$`) to prevent Mongo Injection attacks.
- **xss-clean**: Sanitizes user inputs of HTML and malicious scripts.
- **JWT Middleware**: Validates incoming server tokens dynamically.
- **compression**: Deflates transfer payload sizes for fast page loads.
- **validate.js**: Express-validator enforces format restrictions on requests.
