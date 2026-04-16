const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ── CORS ─────────────────────────────────────────────────────────────────────
// In production, FRONTEND_URL should be set to your Vercel deployment URL.
// Multiple origins can be comma-separated: https://amal.vercel.app,https://www.amal.vercel.app
const allowedOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(',').map((u) => u.trim())
  : true; // allow all origins in local dev

app.use(
  cors({
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
  })
);

app.use(express.json());

// Routes
const matchRouter = require('./routes/match');
app.use('/api/match', matchRouter);

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'AmalGus Backend Running', version: '1.0.0' });
});

app.listen(PORT, () => {
  console.log(`✅ AmalGus server running on http://localhost:${PORT}`);
});
