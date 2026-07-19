# CricketMind AI - Conversational Fantasy Cricket Squad Strategist

CricketMind AI is a state-of-the-art conversational strategist and optimized team selector designed for the **STATIFY 2.0 Hackathon**. It empowers users to construct optimal 11-player squads under strict credit, team representation, and role criteria. The platform integrates real-time conditions (weather, pitch dampness/type, injury updates) and vector database (RAG) match historical data.

![CricketMind AI Dashboard](docs/dashboard_mockup.png)

---

## Key Hackathon Features

1. **Backtracking Constraint Solver**: An exact backtracking algorithm that sweeps the entire 22-player pool to find the squad yielding maximum projected fantasy points, satisfying strict role limitations (WK: 1-4, BAT: 3-6, AR: 1-4, BOWL: 3-6), budget caps (default 100.0 credits), and team representation quotas (max 7 per team).
2. **Stateful RAG Match Intelligence**: Indexes venue guidelines, boundary dimensions, dew factor records, and team historic weaknesses inside a local ChromaDB instance to ground the AI strategist in hard venue facts.
3. **Conversational LLM Agent**: A LangChain-driven tool-calling agent using Gemini 1.5 Flash. It orchestrates tools (fetching weather, query RAG, checking injury, calculating projections) dynamically to answer tactical prompts.
4. **Interactive Dashboard Control**: A glowing glassmorphic dark-mode dashboard allowing users to select match venues, choose strategy profiles (Balanced, Aggressive, Conservative), lock must-play players, exclude injured players, and watch the solver recalculate live.
5. **Robust System Resiliency**: Implements lazy-loaded API validation (so core optimization tools boot up fine without active API keys) and a graceful sentence-transformers mock embedding fallback.

---

## Repository Structure

```
CricketMind AI/
│
├── backend/
│   ├── Agent
│   ├── Tools
│   ├── RAG
│   ├── FastAPI
│   └── Optimizer
│
├── frontend/
│   ├── Landing Page
│   ├── Chat UI
│   ├── Fantasy Team Panel
│   ├── Insights Panel
│   ├── AI Reasoning
│   ├── Sidebar
│   └── Settings
│
├── README.md
├── .env.example
└── docker-compose.yml
```

---

## Installation & Local Setup

### Prerequisites
- Python 3.10+
- Node.js 18+
- npm 9+

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment (optional but recommended):
   ```bash
   python -m venv venv
   source venv/bin/activate
   ```
3. Install required packages:
   ```bash
   pip install -r requirements.txt
   ```
4. Setup environment variables by copying `.env.example` in the root into `backend/.env`:
   ```bash
   cp ../.env.example .env
   ```
5. Run the FastAPI development server:
   ```bash
   python -m uvicorn app:app --reload --host 0.0.0.0 --port 8000
   ```
The backend API is now running at `http://localhost:8000`.

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install Node dependencies:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
The frontend is now running at `http://localhost:5173`. Open it in your browser.

---

## Docker Deployment (Compose Setup)

Run the entire application in a single step using Docker Compose.

1. Ensure your `backend/.env` has been created or set.
2. Build and launch the containers:
   ```bash
   docker-compose up --build
   ```
- **Backend API**: `http://localhost:8000`
- **Frontend Dashboard**: `http://localhost:3000` (Served via high-performance NGINX)

---

## API Documentation

### 1. Health Status
- **Endpoint**: `GET /api/health`
- **Description**: Returns server state, default model, and verifies if the Gemini API key is configured.
- **Response**:
  ```json
  {
    "status": "healthy",
    "model": "gemini-3.5-flash",
    "api_key_configured": true
  }
  ```

### 2. Conversational Chat (Blocking)
- **Endpoint**: `POST /api/chat`
- **Description**: Process a user message synchronously through the Google Antigravity SDK agent. Returns the full text reply and session ID.
- **Request Body**:
  ```json
  {
    "message": "Suggest a balanced fantasy squad for Wankhede Stadium",
    "conversation_id": "optional-uuid"
  }
  ```
- **Response**:
  ```json
  {
    "message": "Here is the optimized squad for Wankhede Stadium...",
    "conversation_id": "8d9ffcbe7269b68d613c62cfe1bb9af5"
  }
  ```

### 3. Stream Chat Dialogue (Recommended)
- **Endpoint**: `POST /api/chat/stream`
- **Description**: Conversational streaming endpoint using Server-Sent Events (SSE). Streams incremental thoughts/reasoning and final response tokens.
- **Request Body**:
  ```json
  {
    "message": "Replace Rohit Sharma with someone cheaper",
    "conversation_id": "8d9ffcbe7269b68d613c62cfe1bb9af5"
  }
  ```
- **Response (SSE)**: Streams text chunks. The first chunk returned is always: `__CONVERSATION_ID__:<session_id>\n`.

### 4. Squad Optimization Solver
- **Endpoint**: `POST /api/optimize`
- **Description**: Picks the absolute best 11-player squad given venue reports, weather, injuries, locked, and excluded player names using our backtracking solver.
- **Request Body**:
  ```json
  {
    "players": [...],
    "weather": { ... },
    "pitch": { ... },
    "injuries": [],
    "max_credits": 100.0,
    "max_players_per_team": 7,
    "locked_players": ["Virat Kohli"],
    "excluded_players": ["Ishan Kishan"],
    "strategy": "balanced"
  }
  ```
- **Response**:
  ```json
  {
    "players": [
      { "player": { "name": "Virat Kohli", ... }, "multiplier": 2.0 },
      { "player": { "name": "Jasprit Bumrah", ... }, "multiplier": 1.5 },
      ...
    ],
    "total_credits": 97.5,
    "projected_points": 729.0,
    "tactical_justification": "..."
  }
  ```

### 5. Squad Lookup by Team
- **Endpoint**: `GET /api/squad/{team_name}`
- **Description**: Returns the list of players, standard credit values, roles, and statistics for the requested team.
- **Response**:
  ```json
  [
    {
      "name": "Virat Kohli",
      "team": "MC Queen",
      "role": "Batsman",
      "credits": 10.5,
      "fantasy_points_avg": 72.0,
      "recent_form": [80, 45, 95, 60, 80],
      "batting_average": 50.2,
      "bowling_average": 0.0,
      "opponent_record_points": 68.0,
      "risk_factor": 0.1,
      "is_available": true,
      "additional_stats": { "strike_rate": 139.8, "boundary_percentage": 14.5 }
    },
    ...
  ]
  ```

### 6. Weather Forecast Lookup
- **Endpoint**: `GET /api/weather/{venue}`
- **Description**: Retrieves temperature, humidity, rain probability, wind, and tactical weather analysis for a venue.
- **Response**:
  ```json
  {
    "venue": "Wankhede Stadium",
    "temperature_celsius": 29.0,
    "humidity_percentage": 80.0,
    "condition": "Humid",
    "chance_of_rain": 10.0,
    "wind_kph": 15.0,
    "impact_analysis": "..."
  }
  ```

### 7. Pitch Condition Lookup
- **Endpoint**: `GET /api/pitch/{venue}`
- **Description**: Retrieves pitch types, average first-innings score, spin/pace assists, and key recommendations.
- **Response**:
  ```json
  {
    "venue": "Wankhede Stadium",
    "pitch_type": "Flat",
    "avg_first_innings_score": 180,
    "spin_assist": false,
    "pace_assist": true,
    "batting_friendly": true,
    "bowling_friendly": false,
    "recommendations": [...]
  }
  ```

### 8. Injury Reports Lookup
- **Endpoint**: `GET /api/injuries/{team_name}`
- **Description**: Retrieves active injury reports, doubt statuses, news summaries, and suggested replacements for players on a team.
- **Response**:
  ```json
  [
    {
      "player_name": "Mohammed Siraj",
      "status": "Doubtful",
      "news_summary": "...",
      "alternative_pick": "Arshdeep Singh"
    }
  ]
  ```

---

## Running Verification Tests

To verify that all backend elements work correctly (both the domain services and the Antigravity integration):

1. **Unit Test Suite**:
   ```bash
   PYTHONPATH=. ./venv311/bin/python -m unittest backend/test_services.py
   ```
2. **Conversational Agent End-to-End Test**:
   ```bash
   PYTHONPATH=. ./venv311/bin/python backend/test_agent.py
   ```

---

## Production Deployment Guides

### Backend (Render)
1. Sign up on [Render](https://render.com/).
2. Click **New +** and select **Web Service**.
3. Connect your GitHub repository.
4. Set the following settings:
   - **Root Directory**: `backend`
   - **Runtime**: `Python`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `python -m uvicorn app:app --host 0.0.0.0 --port $PORT`
5. In **Environment Variables**, add:
   - `GEMINI_API_KEY`: Your Google Gemini API key.

### Frontend (Vercel)
1. Sign up on [Vercel](https://vercel.com/).
2. Click **Add New** and select **Project**.
3. Import your GitHub repository.
4. Set the following settings:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. In **Environment Variables**, add:
   - `VITE_API_URL`: Direct URL of your deployed backend service on Render.
