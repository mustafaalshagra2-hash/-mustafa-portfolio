# Events Management System

A full-stack web application for browsing and managing events. Built as a student project for **MIS 457 — Week 9 (Authentication and Web Security)**.

## Features

- Public event listing and event detail pages.
- User registration and login.
- Password hashing with bcryptjs.
- JWT authentication; tokens expire after two hours.
- Authenticated users can create events.
- Event organizers can update or delete their own events.
- Backend ownership checks enforce authorization independently of frontend controls.
- Input validation, basic error handling, and a privacy notice.

## Technology stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, React Router, React Context API, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | PostgreSQL, Prisma ORM |
| Authentication | JSON Web Token (JWT), bcryptjs |

## Application structure

- `backend/prisma/schema.prisma` — PostgreSQL data model for users and events.
- `backend/src/controllers/` — registration, login, and event request handlers.
- `backend/src/middleware/` — JWT authentication and centralized error handling.
- `backend/src/routes/` — authentication and event API routes.
- `frontend/src/components/` — navigation, event cards, and protected routes.
- `frontend/src/context/AuthContext.jsx` — frontend authentication state.
- `frontend/src/pages/` — event listing, details, registration, login, create, and edit pages.
- `frontend/src/services/api.js` — centralized API requests.

## API routes

### Authentication

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |

### Events

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/events` | Public |
| GET | `/api/events/:id` | Public |
| POST | `/api/events` | JWT required |
| PUT | `/api/events/:id` | JWT required; organizer only |
| DELETE | `/api/events/:id` | JWT required; organizer only |

Protected endpoints expect an `Authorization: Bearer <token>` header.

## Run locally

Requirements: Node.js 20.6 or newer, npm, and a running PostgreSQL instance.

1. Create a PostgreSQL database named `events_db`.
2. In `backend/`, install dependencies with `npm install`.
3. Copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL`, `JWT_SECRET`, and optionally `PORT`.
4. Run `npx prisma migrate dev --name init` from `backend/`, then start the API with `npm run dev`.
5. In a second terminal, go to `frontend/` and run `npm install`.
6. Copy `frontend/.env.example` to `frontend/.env`; set `VITE_API_URL=http://localhost:3000/api`.
7. Start the frontend with `npm run dev`.

The backend defaults to `http://localhost:3000`; Vite typically serves the frontend at `http://localhost:5173`.

## Security notes and limitations

- Passwords are stored as bcryptjs hashes, not plain text.
- JWT verification and organizer ownership checks happen on the backend.
- Real environment files must not be committed. Use the provided `.env.example` files.
- The project stores its JWT in browser `localStorage` to match the coursework guide. The original project documentation notes that secure HttpOnly cookies are generally preferable for production.
- This is an educational project; it does not include password reset, email verification, or an administrator role.
