# Realtime Chat App

A real-time chat application built with **React (Vite)** on the frontend and
**Node.js + Express + Socket.io + SQLite** on the backend.

## Live demo

- **Frontend (Vercel):** https://chat-app-rosy-seven-32.vercel.app
- **Backend (Render):** https://chat-app-qxqj.onrender.com
- **Backend health check:** https://chat-app-qxqj.onrender.com/api/health

> ⚠️ The backend is hosted on Render's free tier, which spins down after
> ~15 minutes of inactivity. If the app looks stuck on "Connecting…" on
> first load, give it 30–60 seconds to wake up and it will connect
> automatically — no refresh needed.

To try it: open the frontend link in two separate browser tabs (or two
devices), join with two different usernames, and send messages back and
forth to see real-time delivery, typing indicators, and online status.

> **Note on React Native:** the brief prefers React Native, but this
> submission uses React for web instead so the reviewer can run and test it
> directly with no emulator/APK build step. Every requirement (REST APIs,
> Socket.io, persistence, bonus features) is implemented the same way it
> would be in a React Native client — the `src/services` and `src/hooks`
> layers are UI-framework agnostic and would port to React Native with
> `AsyncStorage` in place of `sessionStorage` and native components in place
> of the `<div>`-based ones. See "Notes on APK / React Native" at the bottom.

## Features implemented

- Send / receive messages instantly via Socket.io
- Chat history persisted in SQLite and reloaded on refresh, via REST
- Message timestamps
- REST APIs: send message, fetch history, dummy login, online users
- Graceful handling of connect/disconnect, reconnection, and API/socket errors
- **Bonus:** username-based dummy login, typing indicator, online/offline
  presence, delivered message status, SQLite persistence

## Project structure

```
chat-app/
├── backend/
│   ├── src/
│   │   ├── db/              # SQLite connection + data access layer
│   │   ├── routes/          # REST endpoints (messages, users)
│   │   ├── socket/          # Socket.io event handlers + presence tracking
│   │   ├── middleware/      # Centralized error handling
│   │   └── server.js        # App entry point
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/      # Presentational React components
    │   ├── hooks/           # useChat: wires REST + Socket.io to state
    │   ├── services/        # api.js (REST client), socket.js (socket client)
    │   ├── styles/
    │   └── App.jsx
    ├── .env.example
    └── package.json
```

## Prerequisites

- Node.js 18+
- npm

## Backend setup

```bash
cd backend
cp .env.example .env
npm install
npm run dev      # nodemon, auto-restarts on changes
# or: npm start
```

The server starts on `http://localhost:5000` and creates a SQLite database
file at `backend/data/chat.db` automatically on first run (WAL mode).

### Backend environment variables (`backend/.env`)

| Variable        | Description                                       | Default                 |
|------------------|---------------------------------------------------|--------------------------|
| `PORT`           | Port the Express/Socket.io server listens on      | `5000`                  |
| `CLIENT_ORIGIN`  | Comma-separated allowed origins for CORS/Socket.io | `http://localhost:3000` |
| `DB_PATH`        | Path to the SQLite database file                   | `./data/chat.db`        |

## Frontend setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev       # starts Vite dev server on http://localhost:3000
```

Open `http://localhost:3000`, enter a display name, and start chatting.
Open a second tab (or browser) with a different name to see real-time
delivery, typing indicators, and online status.

### Frontend environment variables (`frontend/.env`)

| Variable       | Description                                  | Default                 |
|----------------|-----------------------------------------------|--------------------------|
| `VITE_API_URL` | Base URL of the backend REST + Socket.io server | `http://localhost:5000` |

### Production build

```bash
npm run build      # outputs static files to frontend/dist
npm run preview    # serve the production build locally
```

## REST API reference

| Method | Endpoint             | Description                              |
|--------|-----------------------|-------------------------------------------|
| GET    | `/api/health`         | Health check                              |
| POST   | `/api/users/login`    | Dummy login — registers a username        |
| GET    | `/api/users/online`   | List currently online usernames           |
| GET    | `/api/messages?limit=` | Fetch chat history (default limit 200)   |
| POST   | `/api/messages`       | Send a message (also broadcast via Socket.io) |

## Socket.io events

| Event              | Direction        | Payload                                  |
|---------------------|------------------|--------------------------------------------|
| `join`              | client → server  | `username`, ack callback                  |
| `message:send`      | client → server  | `{ text }`, ack callback                  |
| `message:new`       | server → clients | `{ id, username, text, createdAt, status }` |
| `typing:start` / `typing:stop` | client → server | —                              |
| `typing:update`     | server → clients | `{ username, isTyping }`                  |
| `presence:list`     | server → client  | array of online usernames (sent on join)  |
| `presence:update`   | server → clients | `{ username, status: 'online'|'offline' }` |

## Design decisions

- **Vite over Create React App**: faster dev server and build, no extra
  config needed, still plain React.
- **better-sqlite3**: synchronous, zero-config, file-based — perfect for a
  small chat history table without standing up a separate database service.
  Swapping to MongoDB/Postgres later only touches `backend/src/db/`.
- **Socket.io acknowledgements (`ack` callbacks)**: every `join` and
  `message:send` emit uses an ack so the client knows definitively whether
  the server accepted it, instead of assuming success — this is how the app
  surfaces validation errors (e.g. empty text, not joined yet) back to the UI.
- **REST + Socket.io both broadcast**: `POST /api/messages` persists *and*
  emits `message:new` over the existing `io` instance, so a message sent via
  plain REST still reaches every connected client in real time — the REST
  API isn't just a write path that requires a page refresh to see.
- **Single source of truth for rendering**: the client does not locally
  append its own message optimistically; it renders whatever the server
  echoes back over `message:new`. This avoids duplicate/out-of-order
  messages and keeps timestamp/status authoritative on the server.
- **In-memory presence tracker**: online/offline status doesn't need to
  survive a server restart, so it's kept as a simple `Map` in
  `socket/presence.js` rather than in SQLite, keeping the hot path fast.
- **Dummy auth**: per the brief, there's no password — `POST /api/users/login`
  just registers the username. `sessionStorage` on the frontend keeps you
  logged in across a refresh within the same tab.

## Assumptions

- This is a single global chat room (no separate channels/DMs), matching the
  brief's scope.
- "Message read/delivered status" is implemented as a simple `delivered`
  status stamped on every message once the server persists and broadcasts
  it (no per-recipient read receipts, since the brief describes a single
  shared room rather than 1:1 conversations).
- Usernames are not unique/reserved — two people can pick the same name,
  same as many lightweight chat demos with dummy auth.
- Chat history is capped at the last 200 messages by default on load
  (configurable via `?limit=`) to keep initial load fast; all messages are
  still stored in SQLite.

## Error handling

- Backend: a centralized Express error-handling middleware
  (`middleware/errorHandler.js`) catches thrown/`next(err)` errors and
  returns consistent `{ ok: false, error }` JSON; Socket.io handlers wrap
  their logic in `try/catch` and always reply through the ack callback on
  failure instead of throwing.
- Frontend: `services/api.js` normalizes REST failures into JS `Error`s;
  `useChat` surfaces both REST and socket errors through a single `error`
  string shown in a dismissible banner, and the message input restores
  unsent text if a send fails.

## Deployment

The live demo above is deployed as two separate services:

- **Backend → Render** (Web Service, root directory `backend`, build
  command `npm install`, start command `node src/server.js`). Environment
  variables set on Render: `CLIENT_ORIGIN` (the Vercel frontend URL),
  `DB_PATH`. `PORT` is provided automatically by Render.
- **Frontend → Vercel** (root directory `frontend`, framework preset Vite,
  build command `npm run build`, output directory `dist`). Environment
  variable set on Vercel: `VITE_API_URL` (the Render backend URL).

A `backend/.node-version` file pins the Node runtime to `22.11.0`. This was
required because `better-sqlite3` ships prebuilt native binaries for common
Node versions only — without pinning, Render defaulted to a newer Node
version with no matching prebuild, which forced a from-source compile that
failed on Render's build image (missing build tools). Pinning to a version
with an available prebuilt binary fixed the deploy.

If you redeploy this yourself, remember the two services must know about
each other: `CLIENT_ORIGIN` on the backend must exactly match the live
frontend URL (for CORS + Socket.io), and `VITE_API_URL` on the frontend
must exactly match the live backend URL. Since Vite bakes env vars in at
build time, changing `VITE_API_URL` on Vercel requires a redeploy to take
effect — updating the dashboard value alone does not update an already-built
site.

