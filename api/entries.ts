import { listEntries } from "../lib/notion.js";
import { failure, json } from "../lib/http.js";

// GET /api/entries: every entry, newest first, without page bodies.
export default {
  async fetch() {
    try {
      return json(await listEntries());
    } catch (error) {
      return failure(error);
    }
  },
};
