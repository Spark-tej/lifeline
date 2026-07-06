# LifeLink

A simple MERN blood donation request platform. Patients (or their families) post
a request with blood group, hospital, and contact number. Donors browse open
requests and call directly.

## Tech stack

- **Client:** React (Vite), Tailwind CSS, Redux Toolkit, React Router, Axios
- **Server:** Node.js, Express, MongoDB (Mongoose), JWT auth, Nodemailer

## Project structure

```
LifeLink/
├── client/     # React frontend
├── server/     # Express + MongoDB backend
└── README.md
```

## Getting started

### 1. Server

```bash
cd server
npm install
# .env is already filled with dummy values — edit MONGO_URI, JWT_SECRET,
# and the EMAIL_* values with your real details before running for real
npm run dev
```

Server runs on `http://localhost:5000`.

### 2. Client

```bash
cd client
npm install
npm run dev
```

Client runs on `http://localhost:5173`.

## Environment variables

**server/.env**
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/lifelink
JWT_SECRET=lifelink_super_secret_key_change_this
JWT_EXPIRES_IN=7d
EMAIL_SERVICE=gmail
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
EMAIL_FROM=LifeLink <your_email@gmail.com>
CLIENT_URL=http://localhost:5173
```

> For Gmail, turn on 2-Step Verification then generate an **App Password** —
> don't put your real Gmail password in `EMAIL_PASS`.

**client/.env**
```
VITE_API_URL=http://localhost:5000/api
```

## Phase 1 features

- Register / Login (JWT-based auth)
- Dashboard (view your own requests)
- Create a blood request
- View all blood requests (filter by blood group)
- Profile page

## API overview

| Method | Route                | Description                |
|--------|-----------------------|----------------------------|
| POST   | /api/auth/register    | Create account              |
| POST   | /api/auth/login        | Login, returns JWT          |
| GET    | /api/auth/profile      | Get logged-in user (auth)   |
| GET    | /api/requests           | List all requests           |
| GET    | /api/requests/mine     | List logged-in user's requests (auth) |
| POST   | /api/requests           | Create a request (auth)     |
| PATCH  | /api/requests/:id       | Update status (auth)        |
| DELETE | /api/requests/:id       | Delete a request (auth)     |

## Notes for a first MERN project

- Everything is intentionally flat: no `middleware/`, `controllers/`, or
  `hooks/` folders — auth checks live directly in `routes/auth.js` and are
  reused from there.
- Redux only holds one slice (`auth`) — that's all Phase 1 needs.
- The welcome email on register is best-effort: if `EMAIL_USER`/`EMAIL_PASS`
  aren't real, it just logs an error instead of crashing the server.
