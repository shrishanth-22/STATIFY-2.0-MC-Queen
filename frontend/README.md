# CricketMind AI - Frontend (React + TypeScript + Vite)

CricketMind AI is a state-of-the-art conversational fantasy cricket strategist. The frontend is built using **React**, **Vite**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, and **Axios**.

## 🚀 Key Features
1. **Interactive Strategy Chat**: ChatGPT-style conversational assistant powered by Google Antigravity SDK. Supports voice input (Speech to Text) and streaming responses.
2. **Backtrack Constraint Optimizer**: Dynamically computes optimal 11-player lineups under credit caps and team requirements.
3. **Live Match Insights**: Real-time dashboards displaying pitch characteristics, weather impact analysis, and win predictions.
4. **AI Decision Matrix**: Detailed breakdown explaining the recent form suitability, pitch matchup ratings, and leadership role selections for each player.
5. **Interactive Controls**: Toggle lock/exclude constraints directly on the player cards to live-recalculate solver squads.

---

## 🛠️ Getting Started

### 1. Prerequisites
- **Node.js**: v18+ or v20+ recommended.
- **FastAPI Backend**: The backend API server must be running at `http://localhost:8000`.

### 2. Installation
Navigate to the `frontend` folder and install dependencies:
```bash
cd frontend
npm install --legacy-peer-deps
```

### 3. Running Locally
Launch the Vite local development server:
```bash
npm run dev
```
The application will be accessible at [http://localhost:5173](http://localhost:5173).

### 4. Build for Production
Compile the optimized TypeScript production assets:
```bash
npm run build
```
Verify the build output:
```bash
npm run preview
```

---

## ⚙️ Environment Configuration
By default, the frontend connects to `http://localhost:8000`. To change the backend API server address, create a `.env` file in the `frontend` root:
```env
VITE_API_URL=http://your-production-backend-ip:8000
```
