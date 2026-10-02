import { getEntry } from "../lib/notion.js";
import { failure, json, notFound } from "../lib/http.js";

// GET /api/entry?id=…: one entry with its full body.
export default {
  async fetch(request: Request) {
    try {
      const entry = await getEntry(new URL(request.url).searchParams.get("id"));
      return entry ? json(entry) : notFound("Entry not found");
    } catch (error) {
      return failure(error);
    }
  },
};
