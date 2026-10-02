import { NotionError } from "./notion.js";

// Journal data is the same for every signed-in visitor, so Vercel's CDN may
// hold it briefly (middleware checks the password before the cache). Six
// minutes at most stays well inside the hour Notion's file links last.
export function json(data: unknown) {
  return Response.json(data, {
    headers: { "Cache-Control": "s-maxage=60, stale-while-revalidate=300" },
  });
}

export function notFound(message = "Not found") {
  return Response.json({ error: message }, { status: 404, headers: { "Cache-Control": "no-store" } });
}

export function failure(error: unknown) {
  console.error(error);
  let message = "Something went wrong reaching Notion.";
  if (error instanceof NotionError) {
    if (error.message === "NOTION_TOKEN is not set") message = "The site isn't connected to Notion yet (NOTION_TOKEN).";
    else if (error.status === 401) message = "Notion didn't accept the token. Check NOTION_TOKEN.";
    else if (error.status === 404) message = "Notion can't find the Violet database. Share it with the integration (••• → Connections).";
    else if (error.status === 429) message = "Notion is busy. Try again in a moment.";
  }
  return Response.json({ error: message }, { status: 502, headers: { "Cache-Control": "no-store" } });
}
