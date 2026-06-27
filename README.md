# TaskFlow

A full-stack task and project management application with Kanban boards, JWT authentication, and AI-powered effort estimation. Users manage boards and tasks through a React SPA; all data is persisted server-side and scoped per authenticated user.

---

## Screenshots

> **Add your images here.** Place PNG or JPG files in [`docs/screenshots/`](./docs/screenshots/) using the filenames below (or update the paths in this section to match your files).

<table>
  <tr>
    <td align="center" width="50%">
      <strong>Dashboard</strong><br/>
      <img src="./docs/screenshots/dashboard.png" alt="TaskFlow dashboard — board list and workspace overview" width="100%"/>
      <br/><sub><code>docs/screenshots/dashboard.png</code></sub>
    </td>
    <td align="center" width="50%">
      <strong>Kanban Board</strong><br/>
      <img src="./docs/screenshots/kanban-board.png" alt="TaskFlow Kanban board with drag-and-drop columns" width="100%"/>
      <br/><sub><code>docs/screenshots/kanban-board.png</code></sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <strong>Task Modal & AI Estimate</strong><br/>
      <img src="./docs/screenshots/task-modal.png" alt="Task creation modal with AI effort suggestion" width="100%"/>
      <br/><sub><code>docs/screenshots/task-modal.png</code></sub>
    </td>
    <td align="center" width="50%">
      <strong>Authentication</strong><br/>
      <img src="./docs/screenshots/auth.png" alt="TaskFlow login and registration screens" width="100%"/>
      <br/><sub><code>docs/screenshots/auth.png</code></sub>
    </td>
  </tr>
</table>

<!-- Optional: add a demo GIF
![Demo](./docs/screenshots/demo.gif)
-->

---

## Table of Contents

- [Screenshots](#screenshots)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [API Reference](#api-reference)
- [Data Model](#data-model)
- [Security](#security)
- [Production Notes](#production-notes)
- [Troubleshooting](#troubleshooting)
- [License](#license)

---

## Features

- **User authentication** — Register, login, and session restore via JWT
- **Board management** — Create, read, update, and delete project boards
- **Kanban task workflow** — Drag-and-drop tasks across `todo`, `in_progress`, and `done` columns
- **Task metadata** — Priority, due dates, effort estimates, and descriptions
- **Search & filtering** — Filter by priority and sort by due date or priority on the board view
- **AI effort suggestions** — Gemini-powered estimates with a local heuristic fallback when no API key is configured
- **Dark / light theme** — UI preference stored in `localStorage` (not task data)
- **Ownership isolation** — Users can only access boards and tasks they own

---

## Tech Stack

| Layer    | Technology |
|----------|------------|
| Frontend | React 19, Vite 8, React Router 7, Axios, Lucide React |
| Backend  | Node.js, Express 4, Prisma ORM |
| Database | SQLite (via Prisma) |
| Auth     | bcryptjs, JSON Web Tokens (JWT) |
| AI       | Google Gemini API (`@google/generative-ai`) |

---

## Architecture

```
┌─────────────────┐       REST / JSON        ┌─────────────────┐
│  React Client   │  ◄──────────────────────►│  Express API    │
│  (port 5173)    │   Authorization: Bearer  │  (port 5000)    │
└─────────────────┘                          └────────┬────────┘
                                                        │
                                                        ▼
                                               ┌─────────────────┐
                                               │  SQLite (Prisma)│
                                               └─────────────────┘
```

The client stores **only the JWT token and UI theme** in `localStorage`. Boards, tasks, and user profile data always come from the API.

**Backend layout** follows a layered structure:

```
Routes → Controllers → Models → Prisma → Database
              ↑
         Middleware (JWT auth, validation)
```

---

## Project Structure

```
TaskFlow/
├── client/                    # React frontend (Vite)
│   ├── src/
│   │   ├── api.js             # Axios instance + JWT interceptor
│   │   ├── components/        # Navbar, TaskModal, etc.
│   │   ├── contexts/          # AuthContext, ThemeContext
│   │   └── pages/             # Login, Register, Dashboard, BoardView
│   └── package.json
├── server/                    # Express REST API
│   ├── prisma/
│   │   ├── schema.prisma      # Database schema
│   │   └── migrations/        # Prisma migration history
│   ├── src/
│   │   ├── controllers/       # Request handlers
│   │   ├── middleware/        # JWT authentication
│   │   ├── models/            # Data access layer
│   │   ├── routes/            # Route definitions
│   │   ├── utils/             # Validation, env checks
│   │   ├── db.js              # Prisma client singleton
│   │   └── index.js           # App entry point
│   ├── .env.example
│   └── package.json
├── package.json               # Root scripts (run both apps)
└── README.md
```

---

## Prerequisites

- **Node.js** 18 or later
- **npm** 9 or later

Optional:

- A [Google AI Studio](https://aistudio.google.com/) API key for live AI estimates (the app works without one using built-in heuristics)

---

## Getting Started

### 1. Clone the repository

```bash
git clone <repository-url>
cd TaskFlow
```

### 2. Install dependencies

From the project root:

```bash
npm run install:all
```

This installs dependencies for the root workspace, server, and client.

### 3. Configure environment variables

```bash
cp server/.env.example server/.env
```

Edit `server/.env` and set at minimum:

- `JWT_SECRET` — a long, random string (required)
- `DATABASE_URL` — defaults to SQLite at `file:./dev.db`
- `GEMINI_API_KEY` — optional; enables live AI suggestions

### 4. Run database migrations

```bash
npm run prisma:migrate
```

This creates the SQLite database and applies the schema.

### 5. Start development servers

```bash
npm run dev
```

| Service  | URL |
|----------|-----|
| Frontend | http://localhost:5173 |
| Backend  | http://localhost:5000 |
| Health   | http://localhost:5000/health |

Open the frontend URL, register an account, and create your first board.

---

## Environment Variables

All server secrets live in `server/.env`. Never commit this file.

| Variable         | Required | Default              | Description |
|------------------|----------|----------------------|-------------|
| `PORT`           | No       | `5000`               | HTTP port for the API |
| `DATABASE_URL`   | Yes      | —                    | Prisma connection string (SQLite: `file:./dev.db`) |
| `JWT_SECRET`     | Yes      | —                    | Secret used to sign and verify JWTs |
| `GEMINI_API_KEY` | No       | —                    | Google Gemini API key for AI estimates |
| `NODE_ENV`       | No       | —                    | Set to `development` to expose error details in 500 responses |

Example `server/.env`:

```env
PORT=5000
DATABASE_URL="file:./dev.db"
JWT_SECRET="replace-with-a-long-random-secret"
GEMINI_API_KEY="your_gemini_api_key_here"
```

---

## Available Scripts

Run from the **project root**:

| Script | Description |
|--------|-------------|
| `npm run install:all` | Install all dependencies (root, server, client) |
| `npm run dev` | Start backend and frontend concurrently |
| `npm run dev:server` | Start backend only (nodemon) |
| `npm run dev:client` | Start frontend only (Vite HMR) |
| `npm run prisma:generate` | Regenerate Prisma client after schema changes |
| `npm run prisma:migrate` | Apply database migrations |
| `npm run build:client` | Production build of the React app |
| `npm start:server` | Start backend in production mode |

**Server-only** (`cd server`):

| Script | Description |
|--------|-------------|
| `npm run dev` | Start with nodemon |
| `npm start` | Start with Node |

**Client-only** (`cd client`):

| Script | Description |
|--------|-------------|
| `npm run dev` | Vite dev server |
| `npm run build` | Production build to `client/dist` |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run Oxlint |

---

## API Reference

Base URL: `http://localhost:5000/api`

Protected routes require:

```
Authorization: Bearer <jwt_token>
```

### Authentication

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/auth/register` | No | Create account; returns JWT |
| `POST` | `/auth/login` | No | Authenticate; returns JWT |
| `GET`  | `/auth/me` | Yes | Get current user profile |

**Register / Login request body:**

```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "secret123"
}
```

**Success response (201 register / 200 login):**

```json
{
  "token": "<jwt>",
  "user": {
    "id": "uuid",
    "name": "Jane Doe",
    "email": "jane@example.com"
  }
}
```

### Boards

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET`    | `/boards`     | List all boards for the authenticated user |
| `GET`    | `/boards/:id` | Get a single board |
| `POST`   | `/boards`     | Create a board |
| `PUT`    | `/boards/:id` | Update a board |
| `DELETE` | `/boards/:id` | Delete a board and its tasks |

**Create board request body:**

```json
{
  "title": "Sprint 1",
  "description": "Q2 planning board"
}
```

### Tasks

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET`    | `/boards/:boardId/tasks` | List tasks on a board |
| `POST`   | `/boards/:boardId/tasks` | Create a task |
| `GET`    | `/tasks/:id`             | Get a single task |
| `PUT`    | `/tasks/:id`             | Update a task |
| `DELETE` | `/tasks/:id`             | Delete a task |

**Create / update task fields:**

| Field             | Type   | Required | Values / Notes |
|-------------------|--------|----------|----------------|
| `title`           | string | Yes (create) | Non-empty |
| `description`     | string | No       | |
| `status`          | string | No       | `todo`, `in_progress`, `done` |
| `priority`        | string | No       | `low`, `medium`, `high` |
| `dueDate`         | string | No       | ISO 8601 date string |
| `estimatedEffort` | string | No       | e.g. `"S"`, `"M"`, `"L"`, `"3h"` |
| `aiReasoning`     | string | No       | Stored AI suggestion rationale |

### AI

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/ai/suggest-estimate` | Suggest effort and due date for a task |

**Request body:**

```json
{
  "title": "Implement user authentication",
  "description": "JWT login and registration endpoints"
}
```

**Response:**

```json
{
  "estimatedEffort": "M",
  "suggestedDays": 4,
  "reasoning": "Database/backend tasks require schema adjustments...",
  "isFallback": false
}
```

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Server health status (no auth) |

### Error responses

All errors return JSON in a consistent shape:

```json
{
  "error": "Human-readable error message"
}
```

| Status | Meaning |
|--------|---------|
| `400` | Validation error (missing or invalid fields) |
| `401` | Missing, expired, or invalid JWT |
| `403` | Authenticated but not authorized (wrong owner) |
| `404` | Resource not found |
| `409` | Conflict (e.g. email already registered) |
| `500` | Internal server error |

---

## Data Model

```
User
├── id            (UUID, PK)
├── name
├── email         (unique)
├── passwordHash
├── createdAt
└── updatedAt

Board
├── id            (UUID, PK)
├── title
├── description
├── ownerId       → User
├── createdAt
└── updatedAt

Task
├── id              (UUID, PK)
├── title
├── description
├── status          (todo | in_progress | done)
├── priority        (low | medium | high)
├── dueDate
├── estimatedEffort
├── aiReasoning
├── boardId         → Board  (CASCADE delete)
├── ownerId         → User   (CASCADE delete)
├── createdAt
└── updatedAt
```

Deleting a board cascades to its tasks. Deleting a user cascades to their boards and tasks.

---

## Security

- Passwords are hashed with **bcrypt** (10 salt rounds) before storage; plain-text passwords are never persisted.
- **JWTs** expire after 7 days and are validated on every protected route.
- **Ownership checks** ensure users can only read or modify their own boards and tasks.
- **Input validation** runs server-side for required fields, email format, enums, and date values.
- Secrets (`JWT_SECRET`, `GEMINI_API_KEY`, `DATABASE_URL`) are loaded from environment variables, not hardcoded in source (except a dev fallback removed at startup if env is missing).

---

## Production Notes

1. **Use a production database** — Replace SQLite with PostgreSQL or MySQL by updating `provider` and `DATABASE_URL` in `server/prisma/schema.prisma`, then run a new migration.
2. **Set strong secrets** — Generate a cryptographically random `JWT_SECRET`.
3. **Restrict CORS** — Update the `cors` origin in `server/src/index.js` from `*` to your frontend domain.
4. **Build the client** — Run `npm run build:client` and serve `client/dist` via a static host or reverse proxy.
5. **Run the server** — Use a process manager (PM2, systemd, Docker) with `npm start:server`.
6. **HTTPS** — Terminate TLS at a reverse proxy (nginx, Caddy, cloud load balancer).

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Server exits on start with env error | Copy `server/.env.example` to `server/.env` and set `JWT_SECRET` and `DATABASE_URL` |
| `PrismaClientInitializationError` | Run `npm run prisma:migrate` from the project root |
| Frontend cannot reach API | Confirm the backend is on port 5000 and `client/src/api.js` `baseURL` matches |
| AI suggestions always show fallback | Set a valid `GEMINI_API_KEY` in `server/.env` |
| Port already in use | Change `PORT` in `server/.env` or stop the conflicting process |

**Reset the local database:**

```bash
cd server
rm prisma/dev.db
npm run prisma:migrate
```

---

## License

This project is provided as-is for educational and portfolio use. Add your preferred license here if distributing publicly.
