import { freshFileUrl, NotionError } from "../lib/notion.js";
import { failure, notFound } from "../lib/http.js";

// GET /api/file?block=… or ?page=…&i=…: redirects to a fresh link for a
// photo, video or file stored in Notion. Pages use it when a link they
// were given has expired.
export default {
  async fetch(request: Request) {
    try {
      const url = await freshFileUrl(new URL(request.url).searchParams);
      if (!url) return notFound();
      return new Response(null, {
        status: 302,
        headers: { Location: url, "Cache-Control": "private, max-age=1800" },
      });
    } catch (error) {
      if (error instanceof NotionError && (error.status === 404 || error.status === 400)) return notFound();
      return failure(error);
    }
  },
};
