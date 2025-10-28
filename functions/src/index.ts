import * as functions from "firebase-functions";
import express from "express";
import cors from "cors";
import { errorHandler } from "@/middleware/errorHandler";
import authRouter from "@/routes/auth";
import usersRouter from "@/routes/users";
import goalsRouter from "@/routes/goals";
import entriesRouter from "@/routes/entries";
import statsRouter from "@/routes/stats";
import remindersRouter from "@/routes/reminders";
import habitsRouter from "@/routes/habits";
import progressRouter from "@/routes/progress";
import socialRouter from "@/routes/social";
import reflectionsRouter from "@/routes/reflections";

// Create Express app
const app = express();

// Configure CORS
const corsOptions = {
  origin: process.env.CORS_ORIGINS?.split(",") || ["http://localhost:5173"],
  credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// API routes
app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);
app.use("/api/goals", goalsRouter);
app.use("/api/entries", entriesRouter);
app.use("/api/stats", statsRouter);
app.use("/api/reminders", remindersRouter);
app.use("/api/habits", habitsRouter);
app.use("/api/progress", progressRouter);
app.use("/api/social", socialRouter);
app.use("/api/reflections", reflectionsRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      message: "Route not found",
      code: "NOT_FOUND",
    },
  });
});

// Error handler (must be last)
app.use(errorHandler);

// Export the Express app as a Firebase Function
export const api = functions.https.onRequest(app);

// Firestore triggers

/**
 * Trigger when an entry is written to recompute goal status
 */
export const onEntryWrite = functions.firestore
  .document("entries/{entryId}")
  .onWrite(async (change, context) => {
    // This is handled in the service layer when entries are created/updated
    // We keep this trigger for future use or manual recomputation
    console.log("Entry written:", context.params.entryId);
  });

// Scheduled functions

/**
 * Nightly job to handle week rollover and snapshot computation
 * Runs every Monday at 1 AM UTC
 */
export const weeklyRollover = functions.pubsub
  .schedule("0 1 * * 1")
  .timeZone("UTC")
  .onRun(async (context) => {
    console.log("Weekly rollover job started");

    // TODO: Implement weekly rollover logic
    // 1. Get all active users
    // 2. For each user, compute snapshot for the previous week
    // 3. Send reminders if enabled

    console.log("Weekly rollover job completed");
  });
