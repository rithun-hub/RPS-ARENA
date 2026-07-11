# RPS ARENA ⚡

RPS ARENA is a AAA-quality, premium, futuristic Rock-Paper-Scissors multiplayer web game built with a **Cyberpunk + Glassmorphism + Neon** theme. It provides immersive graphics, responsive layouts, 3D particle backgrounds, real-time multiplayer lobbies, and an adaptive AI system.

## 🚀 Live Demo & Visuals

* **Frontend**: React + Vite + Tailwind CSS + Framer Motion + GSAP + Three.js
* **Backend**: Node.js + Express.js + Socket.IO

---

## 🔥 Key Features

1. **Cinematic Intro**: Zooming particles, large metallic glowing title, and energy pulse transition sequence.
2. **Dynamic 3D Background**: Continuously animated particle space field and energy lines created with Three.js (runs on canvas).
3. **Futuristic Cursor Trail**: Energy particle mouse trails with custom magnetic and glow hover states.
4. **Adaptive AI Bot (Impossible Mode)**: Markov chain predictions that study user pattern history to counter choices.
5. **Real-time Multiplayer**: Code-based custom lobbies with dynamic scanning radar animation, auto-matchmaking, and reconnect support.
6. **Immersive Battle Screen**: Double hand shake animations, countdown explosions, selection glows, motion blur, and screen-shake impact effects.
7. **Premium Progression System**: Profile dashboard featuring Levels, XP trackers, achievements unlock animations, badges, and detailed player stats.
8. **Audio Engine**: Synthesized sound effects (for clicks, hovers, counts, and game states) without heavy static asset dependencies.

---

## 🛠️ Tech Stack

### Frontend
* **React 18** (Vite + TypeScript)
* **Tailwind CSS** (Utility styles & Glassmorphic variables)
* **Framer Motion & GSAP** (60 FPS transitions and timeline animations)
* **Three.js** (GPU-accelerated canvas background)
* **React Icons** (SVG icons)

### Backend
* **Node.js + Express**
* **Socket.IO** (Real-time duplex client-server connection)

---

## 💻 Installation & Local Run

### Prerequisites
* [Node.js](https://nodejs.org/) (v16+ recommended)
* npm or yarn

### Setup Instructions

1. Clone or access the workspace directory:
   ```bash
   cd RPS
   ```

2. Install all dependencies for both frontend and backend:
   ```bash
   npm run install-all
   ```

3. Launch both frontend and backend in developer mode:
   ```bash
   npm run dev
   ```
   * Frontend will run at `http://localhost:5173`
   * Backend server will run at `http://localhost:5000`

---

## 🌐 Environment Variables

### Frontend (`/client/.env`)
```env
VITE_SERVER_URL=http://localhost:5000
```

### Backend (`/server/.env`)
```env
PORT=5000
CLIENT_URL=http://localhost:5173
```

---

## 📦 Deployment Guide

### Frontend (Vercel)
1. Install Vercel CLI: `npm i -g vercel`
2. Run `vercel` in `/client`.
3. Set `VITE_SERVER_URL` to your production backend URL.

### Backend (Render)
1. Deploy `/server` folder.
2. Set Environment Variable: `CLIENT_URL` to your production Vercel URL.
