// The shapes the API returns and the site renders. Notion's own block
// format is reduced to these on the server, so the client never sees it.

export interface TextSpan {
  text: string;
  href?: string;
  bold?: boolean;
  italic?: boolean;
  strike?: boolean;
  underline?: boolean;
  code?: boolean;
}

export type RichText = TextSpan[];

// A Notion-hosted file's URL expires about an hour after the API hands it
// out. `fallback` is our own /api/file link, which fetches a fresh one, so
// a page left open past the hour still loads its photos.
export interface Media {
  src: string;
  fallback?: string;
}

export interface Photo extends Media {
  key: string;
  caption?: RichText;
}

export type Block =
  | { id: string; type: "paragraph" | "heading_1" | "heading_2" | "heading_3" | "quote"; text: RichText; children?: Block[] }
  | { id: string; type: "callout"; text: RichText; icon?: string; children?: Block[] }
  | { id: string; type: "bulleted_list_item" | "numbered_list_item"; text: RichText; children?: Block[] }
  | { id: string; type: "to_do"; text: RichText; checked: boolean; children?: Block[] }
  | { id: string; type: "toggle"; text: RichText; children?: Block[] }
  | { id: string; type: "divider" }
  | ({ id: string; type: "image" } & Photo)
  | { id: string; type: "video"; media: Media; embed?: string; caption?: RichText }
  | { id: string; type: "audio"; media: Media; caption?: RichText }
  | { id: string; type: "link"; url: string; label: string }
  | { id: string; type: "columns"; columns: Block[][] };

export interface EntrySummary {
  id: string;
  title: string;
  /** Calendar day in Eastern time, YYYY-MM-DD. */
  date: string;
  excerpt: string;
  tags: string[];
  /** Photos from the entry's Image property. The first is the cover. */
  photos: Photo[];
}

export interface Entry extends EntrySummary {
  blocks: Block[];
}
