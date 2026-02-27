# Fixly

Fixly is a full-stack service marketplace project with a Node.js/Express backend and a React + Vite frontend.

## Project Structure

```text
Fixly/
├── backend/    # API server, auth, admin/customer/technician routes
├── frontend/   # React + Vite client app
├── .gitignore
└── README.md
```

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS
- **Backend:** Node.js, Express, Sequelize, PostgreSQL

## Getting Started

### 1) Backend

```bash
cd backend
npm install
npm start
```

Backend runs on `http://localhost:5000`.

### 2) Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.

## Notes

- Keep all environment variables in `.env` files (ignored by git).
- This repository is cleaned to use only `backend/` and `frontend/` as active codebases.
