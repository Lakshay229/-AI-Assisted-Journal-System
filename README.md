# 🌿 ArvyaX Journal

A full-stack nature journaling app with LLM-powered emotion analysis. Users log journal entries from immersive nature sessions (forest, ocean, mountain) and receive AI-driven emotional insights.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| LLM | Google Gemini-3-Flash-Preview |
| Frontend | React + Vite |

---

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB running locally (`mongod`) **or** MongoDB Atlas
- A free Gemini API key → https://aistudio.google.com/app/apikey

---

### 1. Backend

```bash
cd Backend
npm install
```

Create / update `.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/journal
GEMINI_API_KEY=your_key_here
```

Start the server:
```bash
npm run dev      # development (nodemon)
npm start        # production
```

Server runs at: `http://localhost:5000`

---

### 2. Frontend

```bash
cd Frontend
npm install
npm run dev
```

App runs at: `http://localhost:5173`

---

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/journal` | Create a journal entry |
| GET | `/api/journal/:email` | Get all entries for a user |
| POST | `/api/journal/analyze` | Analyze text with Gemini LLM |
| GET | `/api/journal/insights/:email` | Get aggregated insights |

### POST `/api/journal`
```json
{
  "email": "you@example.com",
  "ambience": "forest",
  "text": "I felt calm today after listening to the rain."
}
```

### POST `/api/journal/analyze`
```json
{ "text": "I felt calm after listening to rain.", "entryId": "<optional_mongo_id>" }
```
Returns:
```json
{
  "emotion": "calm",
  "keywords": ["rain", "nature", "peace"],
  "summary": "User experienced deep relaxation during the forest session."
}
```

### GET `/api/journal/insights/:email`
Returns:
```json
{
  "totalEntries": 8,
  "topEmotion": "calm",
  "mostUsedAmbience": "forest",
  "recentKeywords": ["focus", "nature", "rain"]
}
```

---

## Project Structure

```
journal/
├── Backend/
│   ├── config/db.js          # MongoDB connection
│   ├── models/JournalEntry.js # Mongoose schema
│   ├── routes/journal.js     # All 4 API routes
│   ├── server.js             # Express entry point
│   └── .env                  # Environment variables
├── Frontend/
│   └── src/
│       ├── App.jsx           # Single-page React app
│       └── App.css           # Styling
├── README.md
└── ARCHITECTURE.md
```
