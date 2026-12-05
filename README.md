# DevSwipe 👩‍💻 — Tinder for Developers

A full-stack web app where developers discover and connect with each other by
swiping through profiles, then chat in real time. Think Tinder, but for finding
hackathon teammates, open-source collaborators, and pair-programming buddies.

🔗 **Live demo:** https://devtinder-web-opqj.onrender.com
(First load may take ~50s while the free backend wakes up.)

👤 **Try it instantly:** log in with
`aarav@demo.devswipe.app` / `DemoPass@123` — the account comes pre-loaded with
connections, incoming requests, and chat history.

> This repo is the **frontend**. The backend API lives here:
> https://github.com/shubhammittal92/devtinder

---

## Screenshots

| | |
|:--:|:--:|
| **Swipe feed** | **Real-time chat** |
| ![Swipe feed](screenshots/feed.png) | ![Real-time chat](screenshots/chat.png) |
| **Connection requests** | **Connections** |
| ![Connection requests](screenshots/requests.png) | ![Connections](screenshots/connections.png) |

## Features

- **Swipe to connect** — draggable Tinder-style cards with LIKE/NOPE overlays,
  built with Framer Motion. Swipe or tap the ♥ / ✕ buttons.
- **Real-time chat** over Socket.IO with:
  - typing indicators
  - online / last-seen presence
  - real read receipts (Seen / Sent)
  - message timestamps
- **Connection requests** — send interest, review incoming requests, accept/reject.
- **Connections list** with search by name and by skill.
- **Profile editor** with a live card preview and a skill tag editor.
- **JWT auth** with secure http-only cookies.

## Tech stack

| Layer | Tech |
|------|------|
| UI | React 19, Vite 6 |
| State | Redux Toolkit |
| Styling | Tailwind CSS + daisyUI |
| Animation | Framer Motion |
| Realtime | socket.io-client |
| Routing | React Router 7 |
| HTTP | Axios |

Backend: Node.js, Express, MongoDB (Mongoose), Socket.IO, JWT — see the
[devtinder](https://github.com/shubhammittal92/devtinder) repo.

## Run locally

```bash
# 1. Start the backend first (see the devtinder repo README)
# 2. Then this frontend:
npm install
echo "VITE_BASE_URL=http://localhost:3000" > .env   # point at your local backend
npm run dev
```

The app runs at http://localhost:5173.

## Architecture

```
React (Vite)  ──HTTP (Axios)──►  Express REST API  ──►  MongoDB
      │                                  │
      └────────── Socket.IO ─────────────┘   (chat, typing, presence, read receipts)
```

## Roadmap

- [ ] Intent-based matching (hackathon teammate / OSS collaborator / mentor)
- [ ] GitHub-verified profiles (real repos, languages, contribution graph)
- [ ] AI match scoring + "why you matched" + AI icebreakers
- [ ] Project / collaboration board

---

Built by [Shubham Mittal](https://github.com/shubhammittal92).
