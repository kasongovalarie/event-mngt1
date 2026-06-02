# UniEvents — University Event Management System

A full-stack web application for managing campus events, built with React.js, Express.js, and PostgreSQL.

---

## Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React.js, React Router, Axios, Vite |
| Backend    | Node.js, Express.js                 |
| Database   | PostgreSQL                          |
| Auth       | JWT + bcryptjs                      |
| File Upload| Multer                              |

---

## Project Structure

```
event-management/
├── backend/
│   ├── middleware/
│   │   ├── auth.js         # JWT authentication middleware
│   │   └── upload.js       # Multer file upload middleware
│   ├── routes/
│   │   ├── auth.js         # POST /api/auth/register, /login
│   │   ├── events.js       # CRUD /api/events
│   │   ├── registrations.js# /api/registrations
│   │   └── users.js        # /api/users, /categories
│   ├── uploads/            # Uploaded event poster images
│   ├── db.js               # PostgreSQL connection + schema
│   ├── server.js           # Express app entry point
│   └── .env.example
│
└── frontend/
    └── src/
        ├── api/axios.js        # Axios instance with JWT interceptor
        ├── context/AuthContext # Global auth state
        ├── components/
        │   ├── Navbar.jsx
        │   ├── EventCard.jsx
        │   └── ProtectedRoute.jsx
        └── pages/
            ├── EventsPage.jsx      # Browse & filter all events
            ├── EventDetailPage.jsx # View event + register/cancel
            ├── LoginPage.jsx
            ├── RegisterPage.jsx
            ├── MyEventsPage.jsx    # Student's registered events
            ├── AdminDashboard.jsx  # Admin overview + stats
            └── AdminEventForm.jsx  # Create / edit events
```

---

## Local Setup

### 1. PostgreSQL Database

Create a local database:

```bash
psql -U postgres
CREATE DATABASE eventdb;
\q
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env`:
```
PORT=5000
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/eventdb
JWT_SECRET=change_this_to_a_long_random_string
```

Start the backend (tables are created automatically on first run):
```bash
npm run dev
```

Backend runs on **http://localhost:5000**

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on **http://localhost:5173**

---

## API Endpoints

### Auth
| Method | Endpoint              | Description         | Auth |
|--------|-----------------------|---------------------|------|
| POST   | /api/auth/register    | Register new user   | No   |
| POST   | /api/auth/login       | Login               | No   |

### Events
| Method | Endpoint              | Description              | Auth        |
|--------|-----------------------|--------------------------|-------------|
| GET    | /api/events           | List all events          | No          |
| GET    | /api/events/:id       | Get single event         | No          |
| POST   | /api/events           | Create event + poster    | Admin only  |
| PUT    | /api/events/:id       | Update event             | Admin only  |
| DELETE | /api/events/:id       | Delete event             | Admin only  |

### Registrations
| Method | Endpoint                       | Description                   | Auth     |
|--------|--------------------------------|-------------------------------|----------|
| POST   | /api/registrations/:eventId    | Register for event            | Student  |
| DELETE | /api/registrations/:eventId    | Cancel registration           | Student  |
| GET    | /api/registrations/my/events   | My registered events          | Student  |
| GET    | /api/registrations/event/:id   | Attendees list for event      | Admin    |

### Users
| Method | Endpoint                    | Description         | Auth   |
|--------|-----------------------------|---------------------|--------|
| GET    | /api/users/profile          | Current user info   | Any    |
| GET    | /api/users                  | All users           | Admin  |
| GET    | /api/users/categories/all   | All categories      | No     |

---

## Features Demonstrated

- ✅ **User Authentication** — JWT login/register with bcrypt password hashing, role-based access (student/admin)
- ✅ **CRUD Operations** — Full create, read, update, delete for events
- ✅ **PostgreSQL Integration** — 4 relational tables with foreign keys
- ✅ **Express.js API** — 4 routers with middleware
- ✅ **File Upload** — Multer handles event poster images (up to 5MB)
- ✅ **Responsive Frontend** — React + CSS Grid, mobile-friendly layout

---

## Default Categories (auto-seeded)

| Category | Color   |
|----------|---------|
| Academic | Indigo  |
| Sports   | Green   |
| Cultural | Amber   |
| Career   | Blue    |
| Social   | Pink    |

---

## Deployment (Render + Vercel)

### Backend → Render
1. Push code to GitHub
2. Create a new **Web Service** on Render
3. Set root directory to `backend`
4. Build command: `npm install`
5. Start command: `node server.js`
6. Add environment variables: `DATABASE_URL`, `JWT_SECRET`, `NODE_ENV=production`
7. Add a **PostgreSQL** database on Render and copy the connection string to `DATABASE_URL`

### Frontend → Vercel
1. Create a new project on Vercel
2. Set root directory to `frontend`
3. Add environment variable: `VITE_API_URL=https://your-backend.onrender.com`
4. Update `frontend/src/api/axios.js` baseURL to use `import.meta.env.VITE_API_URL`

---

*Built for the Full-Stack Web Development Final Course Project — Zambia University College of Technology, 2026*
