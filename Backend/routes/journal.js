import express from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";
import JournalEntry from "../models/JournalEntry.js";

const router = express.Router();
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);




router.post("/", async (req, res) => {
  try {
    const { email, ambience, text } = req.body;

    if (!email || !ambience || !text) {
      return res.status(400).json({ error: "email, ambience, and text are required." });
    }

    const entry = await JournalEntry.create({ email: email.toLowerCase(), ambience, text });
    res.status(201).json(entry);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});




router.get("/:email", async (req, res) => {
  try {
    const entries = await JournalEntry.find({ email: req.params.email.toLowerCase() }).sort(
      { createdAt: -1 }
    );
    res.json(entries);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});




router.post("/analyze", async (req, res) => {
  try {
    const { text, entryId } = req.body;

    if (!text) {
      return res.status(400).json({ error: "text is required." });
    }

    
    if (entryId) {
      const existing = await JournalEntry.findById(entryId);
      if (existing && existing.emotion) {
        return res.json({
          emotion: existing.emotion,
          keywords: existing.keywords,
          summary: existing.summary,
          cached: true,
        });
      }
    }

    
    const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

    const prompt = `Analyze the following journal entry and respond ONLY with a valid JSON object (no markdown, no code fences) with exactly these keys:
- "emotion": a single word describing the primary emotion (e.g., calm, anxious, joyful, sad, hopeful)
- "keywords": an array of 3-5 single-word keywords from the text
- "summary": one sentence summarizing the user's mental state

Journal entry: "${text}"`;

    const result = await model.generateContent(prompt);
    const raw = result.response.text().trim();

    
    const cleaned = raw.replace(/^```json\s*/i, "").replace(/```\s*$/, "").trim();
    const parsed = JSON.parse(cleaned);

    
    if (entryId) {
      await JournalEntry.findByIdAndUpdate(entryId, {
        emotion: parsed.emotion,
        keywords: parsed.keywords,
        summary: parsed.summary,
      });
    }

    res.json(parsed);
  } catch (err) {
    console.error("Analyze error:", err.message);
    res.status(500).json({ error: err.message });
  }
});




router.get("/insights/:email", async (req, res) => {
  try {
    const { email } = req.params;

    const entries = await JournalEntry.find({ email: email.toLowerCase() });

    if (entries.length === 0) {
      return res.json({
        totalEntries: 0,
        topEmotion: null,
        mostUsedAmbience: null,
        recentKeywords: [],
      });
    }

    const totalEntries = entries.length;

    
    const emotionCount = {};
    entries.forEach((e) => {
      if (e.emotion) emotionCount[e.emotion] = (emotionCount[e.emotion] || 0) + 1;
    });
    const topEmotion =
      Object.keys(emotionCount).sort((a, b) => emotionCount[b] - emotionCount[a])[0] ||
      null;

    
    const ambienceCount = {};
    entries.forEach((e) => {
      ambienceCount[e.ambience] = (ambienceCount[e.ambience] || 0) + 1;
    });
    const mostUsedAmbience = Object.keys(ambienceCount).sort(
      (a, b) => ambienceCount[b] - ambienceCount[a]
    )[0];

    
    const recent = entries
      .filter((e) => e.keywords && e.keywords.length > 0)
      .slice(0, 5);
    const recentKeywords = [...new Set(recent.flatMap((e) => e.keywords))].slice(0, 10);

    res.json({ totalEntries, topEmotion, mostUsedAmbience, recentKeywords });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
