# NexChat

> A full-stack real-time private messaging application built with the MERN stack and Socket.IO. Supports cross-device access on a local network out of the box.

---

## Features

- **Secure Authentication** — JWT in httpOnly cookies (XSS-proof), bcrypt password hashing with 12 salt rounds
- **Real-Time Messaging** — Instant 1-to-1 chat via Socket.IO WebSockets with optimistic UI
- **Online Presence** — Live online/offline indicators broadcast to all connected clients
- **Typing Indicators** — Real-time "typing…" feedback with automatic stale-state cleanup
- **Unread Badges** — Per-conversation unread message count, cleared on open
- **Image Sharing** — Send images inline within conversations
- **Invite by Link** — Generate a shareable invite link; the recipient lands directly in your conversation after signing up
- **Cross-Device LAN Access** — Works from any phone or laptop on the same Wi-Fi using Vite's dev proxy
- **Connection Status Banner** — Non-intrusive banner when the WebSocket connection is disrupted
- **Session Persistence** — httpOnly cookie keeps users logged in across page refreshes

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend framework | React 19 |
| Build tool | Vite 8 |
| Styling | Tailwind CSS 3 |
| State management | Zustand 5 |
| Routing | React Router DOM 7 |
| HTTP client | Axios |
| Real-time (client) | Socket.IO Client 4 |
| Backend runtime | Node.js with ES Modules |
| Backend framework | Express 5 |
| Real-time (server) | Socket.IO 4 |
| Database | MongoDB + Mongoose 9 |
| Authentication | JWT in httpOnly cookies |
| Password hashing | bcryptjs |

---

## Project Structure

```
nexchat/
├── client/                  # React + Vite frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── chat/        # ChatHeader, MessageBubble, MessageInput, MessageList, Sidebar
│   │   │   ├── layout/      # ProtectedRoute
│   │   │   └── ui/          # Button, Input
│   │   ├── context/         # AuthContext, SocketContext, socketContextDef
│   │   ├── hooks/           # useSocket
│   │   ├── pages/           # LoginPage, RegisterPage, ChatPage, InvitePage, NotFoundPage
│   │   ├── services/        # api.js, auth.service.js, invite.service.js
│   │   ├── store/           # useChatStore (Zustand)
│   │   └── utils/           # formatDate
│   ├── .env                 # See environment variables section
│   ├── vite.config.js
│   └── package.json
│
└── server/                  # Node.js + Express backend
    ├── src/
    │   ├── config/          # db.js — MongoDB connection
    │   ├── controllers/     # auth, message, user, invite controllers
    │   ├── middleware/       # protect (JWT guard), errorHandler
    │   ├── models/          # User, InviteToken (with TTL index)
    │   ├── routes/          # auth, message, user, invite routers
    │   ├── socket/          # socketHandler — presence & typing events
    │   └── utils/           # ApiError, ApiResponse, generateToken
    ├── server.js
    └── package.json
```

---

## Getting Started

### Prerequisites

- Node.js v18+
- MongoDB running locally (`mongod`) **or** a MongoDB Atlas connection string

### 1 — Clone the repository

```bash
git clone https://github.com/MostafaMaraie/nexchat.git
cd nexchat
```

### 2 — Configure environment variables

**`server/.env`**

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/nexchat
JWT_SECRET=replace_with_a_long_random_string
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

**`client/.env`**

```env
# Relative path — Vite proxies /api to the backend server-side.
# Works from any device on the network without changing this value.
VITE_API_URL=/api

# Empty = Socket.IO connects to page origin (proxied via Vite).
VITE_SOCKET_URL=
```

### 3 — Install dependencies

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 4 — Start the app

Open two terminals:

```bash
# Terminal 1 — backend
cd server
node server.js

# Terminal 2 — frontend
cd client
npx vite
```

The app is now running at:

| URL | Description |
|---|---|
| `http://localhost:5173` | Frontend (this machine) |
| `http://localhost:5000/api/health` | Backend health check |
| `http://<your-lan-ip>:5173` | Frontend from any device on the same Wi-Fi |

---

## Cross-Device LAN Access

The frontend uses a **relative API URL** (`/api`) and an **empty Socket.IO URL**. All traffic goes through Vite's dev server proxy, which forwards requests to `localhost:5000` on the host machine server-side. This means:

- Phones and laptops on the same Wi-Fi open `http://<host-lan-ip>:5173`
- They never need to know the backend IP
- No CORS changes, no tunnels, no extra config

Find your LAN IP:

```bash
# Windows
ipconfig

# macOS / Linux
ip a
```

---

## API Reference

| Method | Route | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | No | Create account, returns user + sets cookie |
| `POST` | `/api/auth/login` | No | Authenticate, sets JWT cookie |
| `POST` | `/api/auth/logout` | Yes | Clears auth cookie |
| `GET` | `/api/auth/me` | Yes | Rehydrate session from cookie |
| `GET` | `/api/users` | Yes | List all users except self |
| `GET` | `/api/messages/:userId` | Yes | Fetch conversation history |
| `POST` | `/api/messages/:userId` | Yes | Send a message (text or image) |
| `POST` | `/api/invite` | Yes | Generate a shareable invite link |
| `GET` | `/api/invite/:token` | No | Validate invite token, return inviter info |
| `GET` | `/api/health` | No | Server health check |

---

## Socket.IO Events

| Event | Direction | Payload | Description |
|---|---|---|---|
| `join` | Client → Server | `userId` | Register user as online |
| `onlineUsers` | Server → Client | `string[]` | Broadcast current online user IDs |
| `newMessage` | Server → Client | `message` | Deliver incoming message to recipient |
| `typing` | Bidirectional | `{ to / from }` | Typing started |
| `stopTyping` | Bidirectional | `{ to / from }` | Typing stopped |

---

## Security

| Concern | Implementation |
|---|---|
| XSS | JWT in `httpOnly` cookie — inaccessible to JavaScript |
| CSRF | `sameSite: strict` on auth cookie |
| Password storage | bcrypt with 12 salt rounds |
| User enumeration | Identical error message for wrong email or wrong password |
| CORS | Permissive in development, locked to `CLIENT_URL` in production |
| Route protection | `protect` middleware verifies JWT on every protected route |
| Invite token entropy | `crypto.randomBytes(16)` — 128 bits |
| Token expiry | JWT: 7 days, Invite: 7 days with MongoDB TTL auto-purge |

---

## License

MIT
