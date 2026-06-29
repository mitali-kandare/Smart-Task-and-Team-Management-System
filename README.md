# Team Management System

A full-stack web portal for task and team management, built using React, Node.js (Express), and MySQL.

---

## Architecture
The application uses a 3-tier architecture:
1. **Frontend**: React Single Page Application (SPA) built with Vite, managing authentication state via React Context.
2. **Backend**: RESTful API built on Node.js and Express, implementing JWT stateless authentication and password hashing (bcrypt).
3. **Database**: MySQL database storing users, projects, and tasks with relational constraints.

---

## Database Design
The relational schema consists of three tables:
- **users**: Registered accounts (`id`, `name`, `email`, `password_hash`, `created_at`).
- **projects**: Project workspaces (`id`, `user_id`, `name`, `description`, `status`, `created_at`).
- **tasks**: Individual action items (`id`, `user_id`, `project_id`, `title`, `description`, `assigned_to`, `status`, `priority`, `due_date`, `created_at`).

### Relationships
- **User to Projects/Tasks**: A user owns their projects and tasks. If a user is deleted, all their projects and tasks are removed (`ON DELETE CASCADE`).
- **Project to Tasks**: A task belongs to a single project. Deleting a project removes all its tasks (`ON DELETE CASCADE`).
- **User to Assigned Tasks**: A task can be assigned to a user. If the assigned user is deleted, the task's assignment is set to null (`ON DELETE SET NULL`).

---

## Database Script

```sql
CREATE DATABASE task_portal;
USE task_portal;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS projects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  status VARCHAR(50) DEFAULT 'Active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  project_id INT NOT NULL,
  title VARCHAR(150) NOT NULL,
  description TEXT,
  assigned_to INT,
  status VARCHAR(50) DEFAULT 'Todo',
  priority VARCHAR(50) DEFAULT 'Medium',
  due_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

---

## API List
All endpoints are prefixed with `/api`. Protected routes require the header `Authorization: Bearer <token>`.

### Authentication
- `POST /api/auth/register` - Create user account (`name`, `email`, `password`).
- `POST /api/auth/login` - Authenticate credentials (`email`, `password`).
- `GET /api/auth/profile` - (Protected) Get profile details of the current logged-in user.
- `GET /api/auth/users` - (Protected) Get a list of all registered users.

### Projects (Protected)
- `GET /api/projects?search=<term>` - List all projects owned by the user.
- `POST /api/projects` - Create a new project (`name`, `description`, `status`).
- `GET /api/projects/:id` - Get details of a single project.
- `PUT /api/projects/:id` - Update project details (`name`, `description`, `status`).
- `DELETE /api/projects/:id` - Delete a project and its tasks.

### Tasks (Protected)
- `GET /api/tasks?projectId=<id>` - Get tasks, optionally filtered by project ID.
- `POST /api/tasks` - Create a task (`title`, `description`, `projectId`, `assignedTo`, `status`, `priority`, `dueDate`).
- `PUT /api/tasks/:id` - Update a task (`title`, `description`, `assignedTo`, `status`, `priority`, `dueDate`).
- `DELETE /api/tasks/:id` - Delete a task.

---

## Installation Steps

### Prerequisites
- Node.js 
- MySQL Server

### 1. Database Setup
Create a database named `task_portal` and run the script in the **Database Script** section above.

### 2. Backend Setup
1. Open the backend folder:
   ```bash
   cd backend
   ```
2. Copy the configuration file:
   ```bash
   cp .env.example .env
   ```
3. Update `.env` with your local database password and port details.
4. Install dependencies and run in development mode:
   ```bash
   npm install
   npm run dev
   ```

### 3. Frontend Setup
1. Open the frontend folder:
   ```bash
   cd frontend
   ```
2. Install dependencies and start the app:
   ```bash
   npm install
   npm run dev
   ```
3. Open `http://localhost:5173` in your browser.

---

## Assumptions
- **Access Control**: Users can only see, create, and manage projects/tasks they created.
- **Task Assignment**: Any registered user in the system database can be assigned to a task.
- **Client Storage**: User credentials and login states are stored as a JWT token in `localStorage`.

---

## Presentation (PPT)
- Project presentation slides: [Smart-Task & Team Management.pptx](./Smart-Task%20%26%20Team%20Management.pptx)

### Slide Outlines (Copy-paste into Canva):
* **Slide 1: Project Scope & Objectives**
  * The Smart Task & Team Management Portal is a secure full-stack application built to coordinate team tasks and monitor workspace projects. It replaces scattered spreadsheets and emails with a single interface. Users can create distinct projects, assign tasks to other registered members, set priority levels, and view completion rates directly on their dashboards. The entire application is built on React for the UI, Node.js/Express for the REST API, and MySQL for relational storage.
* **Slide 2: Technical Architecture**
  * The system follows a classic three-tier architecture. The frontend React client communicates with the backend via stateless HTTP requests, securing all data transactions by passing a JSON Web Token (JWT) inside the Authorization header. On the backend, an Express server verifies the token through custom middleware before processing database reads or writes. Database queries are made asynchronously using connection pools via the mysql2 driver, ensuring resource efficiency.
* **Slide 3: Database Schema & Logic**
  * The MySQL schema uses three primary tables: Users, Projects, and Tasks. Relational integrity is managed directly at the database level to ensure consistency. When a project is deleted, all related tasks are automatically deleted (ON DELETE CASCADE). If a user profile is deleted, any tasks assigned to them remain in the database but have their assignee field set to null (ON DELETE SET NULL) to maintain project histories.
* **Slide 4: API & Core Operations**
  * All resource routes are fully protected under JWT verification. The application exposes public authentication endpoints (/api/auth/register and /api/auth/login) along with secure resource controllers (/api/projects and /api/tasks) that cover full creation, reading, updating, and deletion operations. User passwords are protected using bcrypt encryption before insertion.

---

## Demo Video (Optional)
- Project video demonstration: [demo_video.mp4](./demo_video.mp4)
