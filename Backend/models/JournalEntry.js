import mongoose from "mongoose";

const journalEntrySchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    ambience: {
      type: String,
      enum: ["forest", "ocean", "mountain"],
      required: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
    },
    
    emotion: {
      type: String,
      default: null,
    },
    keywords: {
      type: [String],
      default: [],
    },
    summary: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

const JournalEntry = mongoose.model("JournalEntry", journalEntrySchema);

export default JournalEntry;
