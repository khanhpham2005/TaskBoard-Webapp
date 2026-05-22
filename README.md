# TaskBoard

TaskBoard is a web application designed to help users organize and manage daily tasks through a clean and simple Kanban-style workspace.

## Tech Stack

- Frontend: React, Vite, TailwindCSS
- Backend: Node.js, Express.js
- Database: MySQL

## Features

- Register, login, and logout
- Private tasks per user
- Kanban board with To Do, In Progress, and Done columns
- Create, edit, delete, view, and move tasks
- Drag and drop tasks between Kanban columns
- Completion time tracking for Done tasks
- Search by title
- Filter by status, priority, and category
- Sidebar quick stats for total, completed, in progress, and overdue tasks
- Sidebar progress widget with completion percentage
- Upcoming deadlines list
- Responsive dashboard layout with sidebar and dark mode

## Default Test Account

- Email: `demo@gmail.com`
- Password: `123456`

## Local Setup

### 1. Create the MySQL database

Run the SQL files in order:

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

### 2. Start the backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

The backend runs at `http://localhost:5000`.

### 3. Start the frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`.

## Docker Setup

From the project root:

```bash
docker compose up --build
```

Then open:

- Frontend: `http://localhost:5173`
- Backend health check: `http://localhost:5000/api/health`
- Docker MySQL from your host machine: `localhost:3307`

Inside Docker, the backend still connects to MySQL with `DB_HOST=mysql` and `DB_PORT=3306`.

Docker automatically runs `database/schema.sql` and `database/seed.sql` the first time the MySQL volume is created.

To reset seeded data:

```bash
docker compose down -v
docker compose up --build
```

## API Routes

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`

### Tasks

All task routes require:

```http
Authorization: Bearer <token>
```

- `GET /api/tasks`
- `POST /api/tasks`
- `PUT /api/tasks/:id`
- `DELETE /api/tasks/:id`

`GET /api/tasks` supports query filters:

- `search`
- `status`
- `priority`
- `category`

Example:

```http
GET /api/tasks?search=plan&status=todo&priority=high
```

## Project Structure

```text
TaskManagement/
  backend/
    src/
      config/
      controllers/
      database/
      middleware/
      routes/
      server.js
  frontend/
    src/
      App.jsx
      api.js
      main.jsx
      styles.css
  database/
    schema.sql
    seed.sql
  docker-compose.yml
```
