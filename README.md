# QueryDesk Frontend

React + Redux based frontend for the QueryDesk multi-team customer support platform.

Provides:

- Role-based dashboards
- Ticket management
- Real-time notifications
- Team workflows
- Internal notes
- Escalation handling

---

# Features

## Authentication

- JWT Login
- Protected Routes
- Role-Based UI Rendering
- Persistent Authentication

## Ticket Management

- Create Tickets
- View Ticket Details
- Search & Filter Tickets
- Escalate Tickets
- Assign Tickets
- Ticket Status Management

## Comments & Internal Notes

- Public comments for customers
- Internal notes for support teams
- Role-based visibility

## Notifications

- Real-time notifications using SSE
- Unread notification count
- Live ticket updates

## Team Management

- Team listing
- Team assignment
- Member management

## Dashboard

- Ticket statistics
- Role-based dashboard data
- Pagination & filtering

---

# Tech Stack

- React
- TypeScript
- Redux Toolkit
- RTK Query
- React Router
- Axios
- SSE (Server-Sent Events)
- Tailwind CSS / Material UI

---

# Frontend Architecture

```text
src/
 ├── api/
 ├── components/
 ├── features/
 ├── hooks/
 ├── layouts/
 ├── pages/
 ├── routes/
 ├── store/
 ├── types/
 └── utils/
```

---

# Authentication Flow

```text
Login
   ↓
JWT Token Stored
   ↓
Protected Routes
   ↓
API Authorization
   ↓
SSE Real-Time Connection
```

---

# Real-Time Notifications

Implemented using Server-Sent Events (SSE).

Supports:

- Live notification updates
- Ticket refresh events
- Unread notification count
- Automatic reconnection handling

---

# State Management

Uses:

- Redux Toolkit
- RTK Query

For:

- API caching
- state management
- automatic cache invalidation
- real-time updates

---

# Role-Based UI

| Role     | Access             |
| -------- | ------------------ |
| CUSTOMER | Own tickets        |
| AGENT    | Assigned tickets   |
| MANAGER  | Team management    |
| ADMIN    | Full system access |

---

# Environment Variables

Create `.env`:

```env
VITE_API_BASE_URL=http://localhost:8080
```

---

# Run Locally

## Install Dependencies

```bash
npm install
```

## Start Development Server

```bash
npm run dev
```

---

# Frontend URL

```text
http://localhost:5173
```

---

# Docker Deployment

## Build Frontend Docker Image

```bash
sudo docker build -t querydesk-frontend .
```

---

## Run Frontend Container

```bash
sudo docker run -p 80:80 querydesk-frontend
```

---

# Environment Configuration

Create a `.env` file:

```env
VITE_API_BASE_URL=http://3.110.110.100:8080
```

---

# Production Frontend URL

```text
http://3.110.110.100
```

---

# Docker Notes

- Frontend served using Nginx
- Runs on port `80`
- Connects to Spring Boot backend
- Uses SSE for live notifications
- RTK Query used for API caching and invalidation

# Important Features Implemented

- JWT Authentication
- RBAC
- Protected Routes
- Ticket Escalation
- Internal Notes
- Team Workflows
- SSE Notifications
- RTK Query Caching
- Dashboard Analytics

---

# Future Improvements

- Dark Mode
- File Attachments
- Chat Support
- Advanced Analytics
- PWA Support
- Docker Deployment

---

# Author

Developed as a modern enterprise-style support ticketing frontend using React, Redux Toolkit, and TypeScript.
