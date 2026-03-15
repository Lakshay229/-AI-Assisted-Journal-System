import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import journalRoutes from "./routes/journal.js";

connectDB();

const app = express();

app.use(cors());
app.use(express.json());


app.get("/", (req, res) => {
  res.json({ message: "Backend is running." });
});

app.use("/api/journal", journalRoutes);


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
