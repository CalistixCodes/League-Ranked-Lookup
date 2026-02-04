# League Ranked Solo Lookup

Full-stack app: React (Vite) frontend + NestJS backend that fetches League of Legends ranked solo queue data via the Riot Games API.

## Setup

### 1. Clone and install

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
cd YOUR_REPO_NAME
cd backend && npm install && cd ..
cd frontend && npm install && cd ..
```

### 2. Riot API key (backend)

- Get a development API key from [developer.riotgames.com](https://developer.riotgames.com/) (key expires in 24 hours).
- In `backend/`, create a `.env` file:

```env
RIOT_API_KEY=your_key_here
PORT=3000
```

- Do **not** commit `.env` or share your key in the repo.

### 3. Run

**Terminal 1 – backend**

```bash
cd backend
npm run start:dev
```

**Terminal 2 – frontend**

```bash
cd frontend
npm run dev
```

Open the URL Vite prints (e.g. `http://localhost:5173`). Enter a summoner name and region, then click **Search ranked solo**.

## Structure

- `backend/` – NestJS API, Riot API integration, `GET /riot/solo-rank/:region/:summonerName`
- `frontend/` – React + Vite UI for the lookup (and a Pong game in `PongGame.jsx`)

## Troubleshooting

- **403 / "API key expired"** – Generate a new key at developer.riotgames.com, update `backend/.env`, restart the backend.
- **Port in use** – Backend: `npm run start:dev:free` (kills process on 3000). Frontend will try the next port (e.g. 5174) if 5173 is taken.
