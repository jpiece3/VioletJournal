import type { Block, Entry, EntrySummary, Photo, RichText } from "../shared/types.js";

// The "Violet" database in Notion. With API version 2025-09-03 a database
// holds one or more data sources and rows are queried through the source.
const DATABASE_ID = "a87ca04e1ea8479ab94a0b79b8966b1b";
const DATA_SOURCE_ID = "82a88b19-0c12-48eb-94f1-58ae7a785c1a";
const NOTION_VERSION = "2025-09-03";

// Entries are written in Pennsylvania. Notion stores creation times in UTC,
// so an entry written at 9pm would otherwise land on the next day.
const easternDay = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/New_York",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

// Entries posted from Slack carry a relay header as their first line.
const RELAY_LINE = /^message from .+\(thread id [^)]*\):?$/i;

export class NotionError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function notion(path: string, body?: unknown): Promise<any> {
  const token = process.env.NOTION_TOKEN;
  if (!token) throw new NotionError(500, "NOTION_TOKEN is not set");

  for (let attempt = 0; ; attempt++) {
    const res = await fetch(`https://api.notion.com/v1${path}`, {
      method: body ? "POST" : "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Notion-Version": NOTION_VERSION,
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if ((res.status === 429 || res.status >= 500) && attempt < 3) {
      const wait = Number(res.headers.get("retry-after")) * 1000 || 400 * 2 ** attempt;
      await new Promise((r) => setTimeout(r, Math.min(wait, 3000)));
      continue;
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new NotionError(res.status, data.message ?? res.statusText);
    return data;
  }
}

async function eachLimited<T>(items: T[], limit: number, fn: (item: T) => Promise<void>) {
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) await fn(items[next++]);
  });
  await Promise.all(workers);
}

/** Accepts a Notion id with or without dashes; returns the dashed form. */
export function normalizeId(id: string | null | undefined): string | null {
  const hex = (id ?? "").replace(/-/g, "").toLowerCase();
  if (!/^[0-9a-f]{32}$/.test(hex)) return null;
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function sameId(a?: string, b?: string) {
  return !!a && !!b && a.replace(/-/g, "") === b.replace(/-/g, "");
}

function isJournalPage(page: any) {
  const parent = page?.parent ?? {};
  const inJournal = sameId(parent.data_source_id, DATA_SOURCE_ID) || sameId(parent.database_id, DATABASE_ID);
  return inJournal && !page.in_trash && !page.archived;
}

function plain(items: any[] | undefined) {
  return (items ?? []).map((t) => t.plain_text ?? "").join("").trim();
}

function rich(items: any[] | undefined): RichText {
  return (items ?? [])
    .map((t) => {
      const a = t.annotations ?? {};
      let href: string | undefined = t.href ?? undefined;
      if (t.type === "mention" && t.mention?.type === "page") {
        href = `/entry/${t.mention.page.id}`;
      } else if (href) {
        // A link to another Notion page becomes a link to that entry here.
        const notionPage = href.match(/^(?:https:\/\/(?:www\.|app\.)?notion\.(?:so|com))?\/(?:[^?#]*[/-])?([0-9a-f]{32})(?:[?#].*)?$/i);
        if (notionPage) href = `/entry/${normalizeId(notionPage[1])}`;
      }
      return {
        text: t.plain_text ?? "",
        href,
        bold: a.bold || undefined,
        italic: a.italic || undefined,
        strike: a.strikethrough || undefined,
        underline: a.underline || undefined,
        code: a.code || undefined,
      };
    })
    .filter((span) => span.text);
}

function fileUrl(file: any): string | undefined {
  if (file?.type === "file") return file.file?.url;
  if (file?.type === "external") return file.external?.url;
  return undefined;
}

function toDay(iso: string | undefined): string {
  if (!iso) return easternDay.format(new Date());
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  return easternDay.format(new Date(iso));
}

function truncate(text: string, max = 180) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:.\-]+$/, "") + "…";
}

function toSummary(page: any): EntrySummary {
  const props = page.properties ?? {};
  const dateProp = props["Date Added"];
  const iso =
    dateProp?.type === "date" ? dateProp.date?.start
    : dateProp?.type === "created_time" ? dateProp.created_time
    : page.created_time;

  const photos: Photo[] = [];
  (props["Image"]?.files ?? []).forEach((file: any, i: number) => {
    const src = fileUrl(file);
    if (!src) return;
    photos.push({
      key: `${page.id}-${i}`,
      src,
      fallback: file.type === "file" ? `/api/file?page=${page.id}&i=${i}` : undefined,
    });
  });
  const cover = fileUrl(page.cover);
  if (!photos.length && cover) {
    photos.push({
      key: `${page.id}-cover`,
      src: cover,
      fallback: page.cover.type === "file" ? `/api/file?page=${page.id}&i=cover` : undefined,
    });
  }

  return {
    id: page.id,
    title: plain(props["Entry Title"]?.title) || "Untitled",
    date: toDay(iso),
    excerpt: plain(props["Excerpt"]?.rich_text),
    tags: (props["Tags"]?.multi_select ?? []).map((t: any) => t.name),
    photos,
  };
}

async function childrenOf(id: string, depth = 0): Promise<any[]> {
  const blocks: any[] = [];
  let cursor: string | undefined;
  do {
    const page = await notion(`/blocks/${id}/children?page_size=100${cursor ? `&start_cursor=${cursor}` : ""}`);
    blocks.push(...page.results);
    cursor = page.has_more ? page.next_cursor : undefined;
  } while (cursor);

  if (depth < 3) {
    const nested = blocks.filter((b) => b.has_children && b.type !== "child_page" && b.type !== "child_database");
    await eachLimited(nested, 3, async (b) => {
      b.children = await childrenOf(b.id, depth + 1);
    });
  }
  return blocks;
}

function excerptFrom(raw: any[]): string {
  const text = raw
    .map((b) => plain(b[b.type]?.rich_text))
    .filter((t) => t && !RELAY_LINE.test(t))
    .join(" ");
  return truncate(text);
}

const VIDEO_EMBEDS: [RegExp, (id: string) => string][] = [
  [/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/, (id) => `https://www.youtube-nocookie.com/embed/${id}`],
  [/vimeo\.com\/(?:video\/)?(\d+)/, (id) => `https://player.vimeo.com/video/${id}`],
];

function toBlocks(raw: any[] = []): Block[] {
  return raw.flatMap(toBlock);
}

function toBlock(b: any): Block[] {
  const id: string = b.id;
  const data = b[b.type] ?? {};
  const children = b.children?.length ? toBlocks(b.children) : undefined;

  switch (b.type) {
    case "paragraph": {
      const text = rich(data.rich_text);
      const words = text.map((t) => t.text).join("").trim();
      if (!words && !children) return [];
      if (RELAY_LINE.test(words)) return children ?? [];
      return [{ id, type: "paragraph", text, children }];
    }
    case "heading_1":
    case "heading_2":
    case "heading_3":
    case "quote":
    case "bulleted_list_item":
    case "numbered_list_item":
    case "toggle":
      return [{ id, type: b.type, text: rich(data.rich_text), children }];
    case "callout":
      return [{ id, type: "callout", text: rich(data.rich_text), icon: data.icon?.emoji, children }];
    case "to_do":
      return [{ id, type: "to_do", text: rich(data.rich_text), checked: !!data.checked, children }];
    case "divider":
      return [{ id, type: "divider" }];
    case "image": {
      const src = fileUrl(data);
      if (!src) return [];
      return [{
        id,
        type: "image",
        key: id,
        src,
        fallback: data.type === "file" ? `/api/file?block=${id}` : undefined,
        caption: rich(data.caption),
      }];
    }
    case "video": {
      const src = fileUrl(data);
      if (!src) return [];
      const match = data.type === "external" ? VIDEO_EMBEDS.find(([re]) => re.test(src)) : undefined;
      const embed = match ? match[1](src.match(match[0])![1]) : undefined;
      return [{
        id,
        type: "video",
        media: { src, fallback: data.type === "file" ? `/api/file?block=${id}` : undefined },
        embed,
        caption: rich(data.caption),
      }];
    }
    case "audio": {
      const src = fileUrl(data);
      if (!src) return [];
      return [{
        id,
        type: "audio",
        media: { src, fallback: data.type === "file" ? `/api/file?block=${id}` : undefined },
        caption: rich(data.caption),
      }];
    }
    case "file":
    case "pdf": {
      const src = fileUrl(data);
      if (!src) return [];
      const label = plain(data.caption) || data.name || "Attachment";
      return [{ id, type: "link", url: data.type === "file" ? `/api/file?block=${id}` : src, label }];
    }
    case "bookmark":
    case "embed":
    case "link_preview":
      if (!data.url) return [];
      return [{ id, type: "link", url: data.url, label: plain(data.caption) || data.url }];
    case "column_list":
      return [{ id, type: "columns", columns: (b.children ?? []).map((col: any) => toBlocks(col.children)) }];
    case "synced_block":
    case "column":
      return children ?? [];
    default:
      return [];
  }
}

export async function listEntries(): Promise<EntrySummary[]> {
  const pages: any[] = [];
  let cursor: string | undefined;
  do {
    const result = await notion(`/data_sources/${DATA_SOURCE_ID}/query`, {
      page_size: 100,
      sorts: [{ property: "Date Added", direction: "descending" }],
      ...(cursor ? { start_cursor: cursor } : {}),
    });
    pages.push(...result.results);
    cursor = result.has_more ? result.next_cursor : undefined;
  } while (cursor);

  const entries = pages.filter(isJournalPage).map(toSummary);

  // Entries without an Excerpt borrow the opening lines of their body.
  const bare = entries.filter((e) => !e.excerpt);
  await eachLimited(bare, 3, async (entry) => {
    const first = await notion(`/blocks/${entry.id}/children?page_size=15`);
    entry.excerpt = excerptFrom(first.results);
  });

  return entries.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export async function getEntry(rawId: string | null): Promise<Entry | null> {
  const id = normalizeId(rawId);
  if (!id) return null;

  let page: any;
  try {
    page = await notion(`/pages/${id}`);
  } catch (e) {
    if (e instanceof NotionError && (e.status === 404 || e.status === 400)) return null;
    throw e;
  }
  if (!isJournalPage(page)) return null;

  const raw = await childrenOf(id);
  const entry = toSummary(page);
  if (!entry.excerpt) entry.excerpt = excerptFrom(raw);
  return { ...entry, blocks: toBlocks(raw) };
}

/** A fresh URL for a Notion-hosted file, found by the block or page it lives on. */
export async function freshFileUrl(params: URLSearchParams): Promise<string | null> {
  const blockId = normalizeId(params.get("block"));
  if (blockId) {
    const block = await notion(`/blocks/${blockId}`);
    return fileUrl(block[block.type]) ?? null;
  }

  const pageId = normalizeId(params.get("page"));
  if (!pageId) return null;
  const page = await notion(`/pages/${pageId}`);
  if (!isJournalPage(page)) return null;
  const which = params.get("i");
  if (which === "cover") return fileUrl(page.cover) ?? null;
  return fileUrl(page.properties?.["Image"]?.files?.[Number(which) || 0]) ?? null;
}
