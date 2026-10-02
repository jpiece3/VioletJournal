import type { CSSProperties, ReactNode } from "react";
import { Check, ExternalLink } from "lucide-react";
import type { Block, Photo } from "@shared/types";
import { cn } from "@/lib/utils";
import { Audio, Picture, Video } from "./media";
import { plainText, RichText } from "./rich-text";

type ImageBlock = Extract<Block, { type: "image" }>;
type ListItem = Extract<Block, { type: "bulleted_list_item" | "numbered_list_item" }>;

// Runs of list items become one list, and two or more photos in a row
// become a grid, the way they read in Notion.
type Group =
  | { kind: "block"; block: Block }
  | { kind: "list"; ordered: boolean; items: ListItem[] }
  | { kind: "photos"; photos: ImageBlock[] };

function group(blocks: Block[]): Group[] {
  const groups: Group[] = [];
  for (const block of blocks) {
    const last = groups[groups.length - 1];
    if (block.type === "bulleted_list_item" || block.type === "numbered_list_item") {
      const ordered = block.type === "numbered_list_item";
      if (last?.kind === "list" && last.ordered === ordered) last.items.push(block);
      else groups.push({ kind: "list", ordered, items: [block] });
    } else if (block.type === "image") {
      if (last?.kind === "photos") last.photos.push(block);
      else groups.push({ kind: "photos", photos: [block] });
    } else {
      groups.push({ kind: "block", block });
    }
  }
  return groups;
}

/** Every photo in reading order, for the lightbox. */
export function photosIn(blocks: Block[]): Photo[] {
  return blocks.flatMap((b): Photo[] => {
    if (b.type === "image") return [b];
    if (b.type === "columns") return b.columns.flatMap(photosIn);
    if ("children" in b && b.children) return photosIn(b.children);
    return [];
  });
}

interface BlocksProps {
  blocks: Block[];
  onOpenPhoto: (key: string) => void;
}

export function Blocks({ blocks, onOpenPhoto }: BlocksProps) {
  return (
    <>
      {group(blocks).map((g) => {
        if (g.kind === "list") {
          const List = g.ordered ? "ol" : "ul";
          return (
            <List
              key={g.items[0].id}
              className={cn("my-5 space-y-2 pl-6 marker:text-primary/60", g.ordered ? "list-decimal" : "list-disc")}
            >
              {g.items.map((item) => (
                <li key={item.id} className="pl-1">
                  <RichText text={item.text} />
                  {item.children && <Blocks blocks={item.children} onOpenPhoto={onOpenPhoto} />}
                </li>
              ))}
            </List>
          );
        }
        if (g.kind === "photos") return <Photos key={g.photos[0].key} photos={g.photos} onOpen={onOpenPhoto} />;
        return <BlockView key={g.block.id} block={g.block} onOpenPhoto={onOpenPhoto} />;
      })}
    </>
  );
}

export function Photos({ photos, onOpen }: { photos: Photo[]; onOpen: (key: string) => void }) {
  if (photos.length === 1) {
    const [photo] = photos;
    return (
      <figure className="my-8">
        <button
          type="button"
          onClick={() => onOpen(photo.key)}
          className="block mx-auto cursor-zoom-in rounded-xl overflow-hidden focus-visible:ring-2 focus-visible:ring-primary/50 outline-none"
        >
          <Picture
            media={photo}
            alt={plainText(photo.caption) || "Photo"}
            className="block max-w-full max-h-[78vh] w-auto h-auto"
          />
        </button>
        {photo.caption?.length ? (
          <figcaption className="mt-3 text-center text-sm font-serif italic text-muted-foreground">
            <RichText text={photo.caption} />
          </figcaption>
        ) : null}
      </figure>
    );
  }

  return (
    <div
      className={cn(
        "my-8 grid gap-2 sm:gap-3",
        photos.length === 3 ? "grid-cols-3" : photos.length % 2 === 0 && photos.length < 6 ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-3",
      )}
    >
      {photos.map((photo) => (
        <button
          key={photo.key}
          type="button"
          onClick={() => onOpen(photo.key)}
          className="relative aspect-[4/5] overflow-hidden rounded-lg cursor-zoom-in bg-secondary/40 focus-visible:ring-2 focus-visible:ring-primary/50 outline-none group/photo"
        >
          <Picture
            media={photo}
            alt={plainText(photo.caption) || "Photo"}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover/photo:scale-[1.03]"
          />
        </button>
      ))}
    </div>
  );
}

function Nested({ block, onOpenPhoto }: { block: Block; onOpenPhoto: BlocksProps["onOpenPhoto"] }) {
  if (!("children" in block) || !block.children) return null;
  return (
    <div className="pl-5">
      <Blocks blocks={block.children} onOpenPhoto={onOpenPhoto} />
    </div>
  );
}

function BlockView({ block, onOpenPhoto }: { block: Block; onOpenPhoto: BlocksProps["onOpenPhoto"] }): ReactNode {
  switch (block.type) {
    case "paragraph":
      return (
        <>
          <p className="my-5">
            <RichText text={block.text} />
          </p>
          <Nested block={block} onOpenPhoto={onOpenPhoto} />
        </>
      );
    case "heading_1":
      return <h2 className="mt-12 mb-4 font-serif text-3xl text-primary font-medium leading-snug"><RichText text={block.text} /></h2>;
    case "heading_2":
      return <h3 className="mt-10 mb-3 font-serif text-2xl text-foreground font-medium leading-snug"><RichText text={block.text} /></h3>;
    case "heading_3":
      return <h4 className="mt-8 mb-2 font-serif text-xl text-foreground font-medium"><RichText text={block.text} /></h4>;
    case "quote":
      return (
        <blockquote className="my-7 border-l-2 border-primary/40 pl-5 font-serif italic text-[1.15em] text-foreground/75">
          <RichText text={block.text} />
          <Nested block={block} onOpenPhoto={onOpenPhoto} />
        </blockquote>
      );
    case "callout":
      return (
        <div className="my-7 flex gap-3 rounded-xl bg-secondary/40 px-5 py-4">
          {block.icon && <span className="text-xl leading-7">{block.icon}</span>}
          <div className="min-w-0">
            <RichText text={block.text} />
            {block.children && <Blocks blocks={block.children} onOpenPhoto={onOpenPhoto} />}
          </div>
        </div>
      );
    case "to_do":
      return (
        <div className="my-2 flex items-start gap-3">
          <span
            className={cn(
              "mt-1.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border",
              block.checked ? "bg-primary border-primary text-white" : "border-primary/40",
            )}
          >
            {block.checked && <Check size={12} strokeWidth={3} />}
          </span>
          <span className={cn(block.checked && "text-muted-foreground line-through")}>
            <RichText text={block.text} />
          </span>
        </div>
      );
    case "toggle":
      return (
        <details className="my-5 group/toggle">
          <summary className="cursor-pointer select-none marker:text-primary/60">
            <RichText text={block.text} />
          </summary>
          <Nested block={block} onOpenPhoto={onOpenPhoto} />
        </details>
      );
    case "divider":
      return (
        <div aria-hidden className="my-10 flex justify-center gap-3 text-primary/40">
          <span>•</span><span>•</span><span>•</span>
        </div>
      );
    case "video":
      return (
        <figure className="my-8">
          {block.embed ? (
            <iframe
              src={block.embed}
              title={plainText(block.caption) || "Video"}
              allow="fullscreen; picture-in-picture"
              className="w-full aspect-video rounded-xl"
            />
          ) : (
            <Video media={block.media} className="mx-auto block max-w-full max-h-[78vh] rounded-xl bg-black/5" />
          )}
          {block.caption?.length ? (
            <figcaption className="mt-3 text-center text-sm font-serif italic text-muted-foreground">
              <RichText text={block.caption} />
            </figcaption>
          ) : null}
        </figure>
      );
    case "audio":
      return (
        <figure className="my-7 rounded-xl bg-secondary/40 p-4">
          <Audio media={block.media} />
          {block.caption?.length ? (
            <figcaption className="mt-2 text-sm font-serif italic text-muted-foreground">
              <RichText text={block.caption} />
            </figcaption>
          ) : null}
        </figure>
      );
    case "link":
      return (
        <a
          href={block.url}
          target="_blank"
          rel="noreferrer"
          className="my-5 flex items-center gap-3 rounded-xl border border-primary/15 px-4 py-3 text-sm text-foreground/80 hover:border-primary/40 hover:text-primary transition-colors"
        >
          <ExternalLink size={16} className="shrink-0 text-primary/60" />
          <span className="truncate">{block.label}</span>
        </a>
      );
    case "columns":
      return (
        <div
          className="my-6 grid gap-6 sm:[grid-template-columns:repeat(var(--cols),minmax(0,1fr))]"
          style={{ "--cols": block.columns.length } as CSSProperties}
        >
          {block.columns.map((column, i) => (
            <div key={i} className="min-w-0">
              <Blocks blocks={column} onOpenPhoto={onOpenPhoto} />
            </div>
          ))}
        </div>
      );
    default:
      return null;
  }
}
