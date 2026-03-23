<<<<<<< HEAD
# Fixly – Full-Stack Technician App

**React + Tailwind CSS frontend · Node.js/Express backend · PostgreSQL (Sequelize) · Socket.io real-time chat**

---

## 🗂 Project Structure

```
fixly/
├── backend/
│   ├── server.js                   # Express + Socket.io entry point
│   ├── .env.example                # Copy to .env and fill in values
│   ├── config/db.js                # PostgreSQL connection + sync/seed
│   ├── models/
│   │   └── index.js                # Sequelize models (User/Job/Message/Notification)
│   ├── middleware/
│   │   ├── auth.js                 # JWT protect + requireRole guard
│   │   └── errorHandler.js
│   ├── controllers/
│   │   ├── authController.js       # register, login, profile, password
│   │   ├── jobController.js        # accept, decline, complete, earnings
│   │   ├── chatController.js       # messages, send, unread count
│   │   └── notificationController.js
│   ├── routes/
│   │   ├── auth.js, jobs.js, chat.js, notifications.js
│   └── socket/index.js             # Real-time: chat, typing, job events
│
└── frontend/
    ├── public/index.html
    ├── tailwind.config.js          # Custom gradients, animations
    ├── postcss.config.js
    └── src/
        ├── index.js                # Entry – wraps App in AuthProvider
        ├── index.css               # Tailwind + glass utilities
        ├── App.jsx                 # Root router + global state
        ├── context/
        │   └── AuthContext.jsx     # JWT auth state + socket connect
        ├── services/
        │   ├── api.js              # All Axios calls (auth/jobs/chat/notifs)
        │   └── socket.js           # Socket.io singleton + helpers
        ├── hooks/
        │   ├── useLocalStorage.js
        │   ├── useToast.js
        │   └── useApi.js
        ├── utils/helpers.js        # fmtNPR, openMaps, dialPhone, timeAgo
        ├── components/
        │   ├── Icons.jsx           # All SVG icons
        │   ├── Avatar.jsx
        │   ├── Button.jsx          # green/orange/outline/gray/ghost/danger
        │   ├── BottomNav.jsx       # 4-tab nav with chat unread badge
        │   ├── Header.jsx          # Bell badge + logout
        │   ├── MapBox.jsx
        │   ├── MonthCard.jsx
        │   ├── NotificationPanel.jsx
        │   ├── QRCode.jsx
        │   ├── Toast.jsx
        │   └── modals/
        │       ├── AcceptedModal.jsx
        │       ├── QRModal.jsx
        │       └── LogoutModal.jsx
        └── pages/
            ├── LoginPage.jsx       # Real API login, no demo
            ├── JobsPage.jsx        # Live job fetch, accept/decline/complete
            ├── ChatListPage.jsx    # All active job conversations
            ├── ChatPage.jsx        # Real-time chat (Socket.io + REST)
            ├── EarningsPage.jsx    # Live earnings from DB
            └── ProfilePage.jsx     # Profile edit + password change
```

---

## 🚀 Setup & Run

### 1. Backend

```bash
cd backend
cp .env.example .env
# Fill in DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD and JWT_SECRET in .env
npm install
npm run dev        # starts on http://localhost:5000
```

PostgreSQL quick setup (Windows + psql):

```bash
# From project root
psql -U postgres -f backend/sql/init_postgres.sql
```

Suggested backend .env values for this setup:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=fixly
DB_USER=fixly_user
DB_PASSWORD=fixly_password
```

### 2. Frontend
=======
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
>>>>>>> origin/main

```bash
cd frontend
npm install
<<<<<<< HEAD
npm run dev        # starts on http://localhost:3000
```

### 3. Both at once (root)

```bash
npm install        # installs concurrently
npm run install:all
npm run dev        # runs both backend + frontend
```

---

## 🔌 API Reference

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register technician |
| POST | `/api/auth/login` | Login → returns JWT |
| GET  | `/api/auth/me` | Get current user |
| PUT  | `/api/auth/update-profile` | Update name/phone/address/avatar |
| PUT  | `/api/auth/change-password` | Change password |

### Jobs
| Method | Endpoint | Description |
|---|---|---|
| GET  | `/api/jobs/available` | Pending jobs (new requests) |
| GET  | `/api/jobs/my` | Accepted/in-progress jobs |
| GET  | `/api/jobs/completed` | Completed job history |
| GET  | `/api/jobs/earnings` | Monthly earnings summary |
| POST | `/api/jobs/:id/accept` | Accept a job |
| POST | `/api/jobs/:id/decline` | Decline a job |
| POST | `/api/jobs/:id/complete` | Mark job as completed |

### Chat
| Method | Endpoint | Description |
|---|---|---|
| GET  | `/api/chat/:jobId/messages` | Load chat history |
| POST | `/api/chat/:jobId/messages` | Send a message |
| GET  | `/api/chat/unread-count` | Unread message count |

### Notifications
| Method | Endpoint | Description |
|---|---|---|
| GET    | `/api/notifications` | All notifications |
| PUT    | `/api/notifications/read-all` | Mark all read |
| PUT    | `/api/notifications/:id/read` | Mark one read |
| DELETE | `/api/notifications/:id` | Delete notification |

---

## ⚡ Socket.io Events

| Direction | Event | Payload |
|---|---|---|
| client → server | `chat:join` | `{ jobId }` |
| client → server | `chat:send` | `{ jobId, text }` |
| client → server | `chat:typing` | `{ jobId }` |
| client → server | `chat:stop_typing` | `{ jobId }` |
| server → client | `chat:message` | Full message object |
| server → client | `chat:typing` | `{ name, userId }` |
| server → client | `chat:stop_typing` | `{ userId }` |
| server → client | `job:accepted` | `{ jobId, technicianName }` |
| server → client | `job:completed` | `{ jobId }` |
| server → client | `notification:new` | Full notification object |

---

## ✅ Features

| Feature | Status |
|---|---|
| JWT authentication (login/register) | ✅ Real API |
| New job requests feed (live poll) | ✅ Real API |
| Accept / decline jobs | ✅ Real API |
| Active jobs with customer details | ✅ Real API |
| Call customer (native dialer) | ✅ |
| Google Maps navigation | ✅ |
| Mark job as completed | ✅ Real API |
| Real-time chat with customer | ✅ Socket.io |
| Typing indicators | ✅ Socket.io |
| Message read receipts | ✅ |
| Chat conversation list | ✅ Real API |
| Monthly earnings from DB | ✅ Real API |
| Profile edit + avatar upload | ✅ Real API |
| Password change | ✅ Real API |
| Notifications panel | ✅ Real API |
| Real-time notification push | ✅ Socket.io |
| Auto-logout on 401 | ✅ |
| Company QR code | ✅ |
| Mobile PWA ready | ✅ |
=======
npm run dev
```

Frontend runs on `http://localhost:5173`.

## Notes

- Keep all environment variables in `.env` files (ignored by git).
- Active code lives in `backend/` and `frontend/`.

## Current Routing Behavior

- `/` shows the public marketing landing page for visitors.
- Logged-in users are redirected by role:
	- `customer` -> `/home`
	- `admin` -> `/admin/dashboard`
	- `technician` -> `/technician/dashboard`
- Customer pages (`/home`, `/services`, `/contact`) use the customer navbar/footer layout.
- Admin pages are under `/admin/*` and use the admin dashboard layout.

## Booking and Admin Flow

- Customers can create bookings from services, view them in `My Bookings`, and cancel eligible bookings.
- `My Bookings` includes categorized sections (active/completed/canceled), search/date filtering, and rebook support.
- Admin `All Jobs` loads bookings from `GET /api/admin/bookings` and supports assign/reassign actions.
- Assigning a technician via `PUT /api/admin/bookings/:id`:
	- assigns/reassigns technician
	- auto-updates `pending` bookings to `accepted`
	- sends notifications to customer, assigned technician, and previous technician (if reassigned)

## API Health Check

- Backend health endpoint: `GET http://localhost:5000/api/health`
- If frontend shows auth/role issues, clear local session data (`token`, `user`) and log in again.
>>>>>>> origin/main
