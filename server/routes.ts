import type { Express } from "express";
import { createServer, type Server } from "http";
import { fetchJournalEntries, fetchJournalEntryById } from "./notion-service";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all journal entries from Notion
  app.get("/api/entries", async (req, res) => {
    try {
      const entries = await fetchJournalEntries();
      res.json(entries);
    } catch (error) {
      console.error("Error fetching entries:", error);
      res.status(500).json({ error: "Failed to fetch journal entries" });
    }
  });

  // Get a single journal entry by ID
  app.get("/api/entries/:id", async (req, res) => {
    try {
      const entry = await fetchJournalEntryById(req.params.id);
      if (!entry) {
        res.status(404).json({ error: "Entry not found" });
        return;
      }
      res.json(entry);
    } catch (error) {
      console.error("Error fetching entry:", error);
      res.status(500).json({ error: "Failed to fetch journal entry" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
