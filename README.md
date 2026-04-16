# AmalGus – Smart Glass Product Discovery

AI-powered B2B/B2C marketplace prototype for the glass and allied products industry.

---

## Table of Contents

- [Problem Statement](#problem-statement)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [How Intelligent Matching Works](#how-intelligent-matching-works)
- [Project Structure](#project-structure)
- [Local Setup](#local-setup)

---

## Problem Statement

The glass industry is highly fragmented — buyers struggle to find the right products from complex catalogs spanning float glass, tempered glass, laminated glass, insulated glass units, mirrors, and hardware. AmalGus solves this with natural language AI-driven product discovery.

---

## Features

- **Natural Language Query** — Type requirements like a human, not a search robot
- **AI Matching Engine** — Gemini 2.0 Flash understands glass specs, applications, and safety needs
- **Match Score (0–100%)** — Every result ranked with an explainability-first score
- **Smart Explanations** — Each card shows exactly why it matched your query
- **Highlighted Specs** — Matching attributes visually emphasized on product cards
- **Quick Filters** — Category, max price, and thickness range filters
- **Suggestion Chips** — One-click pre-built queries for common glass needs
- **Graceful Fallback** — Keyword-based matching if Gemini API is unavailable
- **Responsive UI** — Works on desktop and mobile

---

## Tech Stack

| Layer | Technology | Reason |
|-------|------------|--------|
| Frontend | React + Vite | Fast HMR, component-based, modern |
| Styling | Vanilla CSS | Full control, zero bloat, glassmorphic theme |
| Backend | Node.js + Express | Lightweight API server |
| AI Matching | Google Gemini 2.0 Flash | Free tier, excellent reasoning, fast |
| Fallback Matching | Custom keyword scoring | Works without API key |
| Environment | dotenv | Secure config management |

---

## How Intelligent Matching Works

### Primary: Embeddings + Cosine Similarity (Semantic Matching)

1. **At server startup**, each product is converted to a rich natural-language string:
   ```
   "Product: Laminated Safety Glass. Category: Laminated Glass. Thickness: 8.38mm.
    Color: Clear. Coating: UV Block. Edge finish: Seamed. Applications: balcony,
    railing, safety, UV protection, wind. Description: ..."
   ```

2. Each product string is passed to **Google `text-embedding-004`** to generate a 768-dimensional semantic vector. All 15 product embeddings are **cached in memory**.

3. When a buyer submits a query (e.g. *"laminated glass for balcony railing, UV, high wind"*), it is also embedded using the same model.

4. **Cosine similarity** is computed between the query vector and every product vector:
   ```
   similarity = (A · B) / (|A| × |B|)
   ```

5. Results are sorted by similarity and converted to a 0–100% match score (calibrated range: 0.50–0.88 similarity maps to 0–97%).

6. **Gemini 2.0 Flash** then generates a concise, specific explanation for each of the top 5 matched products — explaining why it matches the buyer's exact query in glass-industry terms.

**Why embeddings beat keyword matching:**
- Understands synonyms: "high wind areas" equals "structural glazing" equals "storm resistance"
- Handles domain jargon: "5+12+5 IGU" maps to Insulated Glass Unit products semantically
- No brittle rule writing — the model learns semantic relationships from training data
- Scales: adding 1000+ products only requires computing their embeddings once

### Fallback: Weighted Keyword Scoring

Used automatically when no Gemini API key is provided:

- Category match (25 pts), thickness proximity (20 pts), tag overlap (up to 25 pts), attribute bonuses for UV/wind/energy/polish (up to 15 pts), description keyword density (up to 15 pts)
- Score capped at 97% to avoid overconfidence

---

## Project Structure

```
AmalGus/
├── backend/
│   ├── data/
│   │   └── products.js      # 15 realistic glass products
│   ├── routes/
│   │   └── match.js         # AI matching engine + fallback
│   ├── index.js             # Express server entry
│   ├── .env                 # Environment variables (not committed)
│   ├── .env.example         # Environment variable template
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.jsx
│   │   │   ├── HeroSection.jsx
│   │   │   ├── SearchPanel.jsx
│   │   │   ├── ResultsGrid.jsx
│   │   │   └── ProductCard.jsx
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   ├── public/
│   │   └── favicon.svg
│   ├── index.html
│   ├── vercel.json
│   ├── .env                 # Environment variables (not committed)
│   ├── .env.example         # Environment variable template
│   └── package.json
│
├── render.yaml              # Render deployment blueprint
└── README.md
```

---

## Local Setup

### Prerequisites

- Node.js v18+
- A free [Google Gemini API key](https://aistudio.google.com/app/apikey)

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/AmalGus.git
cd AmalGus
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create `backend/.env`:
```env
PORT=5000
GEMINI_API_KEY=your_gemini_api_key_here
FRONTEND_URL=http://localhost:5173
```

Start the backend:
```bash
npm run dev
# Server runs on http://localhost:5000
```

### 3. Frontend Setup

Open a new terminal:
```bash
cd frontend
npm install
```

Create `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:
```bash
npm run dev
# App runs on http://localhost:5173
```

### 4. Open the App

Visit **http://localhost:5173** in your browser.

> If you don't add a Gemini API key, the app will still work using the smart keyword fallback matcher.
