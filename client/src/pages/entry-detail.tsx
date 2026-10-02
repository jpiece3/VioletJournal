import { useEffect, useMemo, useState } from "react";
import { Link, useRoute } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import type { EntrySummary } from "@shared/types";
import { ApiError, useEntries, useEntry } from "@/lib/api";
import { ageOn, longDate } from "@/lib/dates";
import { lastList } from "@/lib/nav";
import { Blocks, Photos, photosIn } from "@/components/blocks";
import { Lightbox } from "@/components/lightbox";
import { Picture } from "@/components/media";
import { TagLink } from "@/components/tag-link";

const sameId = (a: string, b: string) => a.replace(/-/g, "") === b.replace(/-/g, "");

const WATERCOLOR =
  "url(\"data:image/svg+xml,%3Csvg width='100%25' height='100%25' xmlns='http://www.w3.org/2000/svg'%3E%3Cdefs%3E%3Cfilter id='watercolor'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.02' numOctaves='5' seed='2'/%3E%3CfeColorMatrix type='matrix' values='0 0 0 0 0.58 0 0 0 0 0.44 0 0 0 0 0.86 0 0 0 0.15 0'/%3E%3C/filter%3E%3C/defs%3E%3Crect width='100%25' height='15%25' filter='url(%23watercolor)' opacity='0.4'/%3E%3Crect y='85%25' width='100%25' height='15%25' filter='url(%23watercolor)' opacity='0.4'/%3E%3Crect width='15%25' height='100%25' filter='url(%23watercolor)' opacity='0.3'/%3E%3Crect x='85%25' width='15%25' height='100%25' filter='url(%23watercolor)' opacity='0.3'/%3E%3C/svg%3E\")";

export default function EntryDetail() {
  const [, params] = useRoute("/entry/:id");
  const id = params?.id ?? "";
  const { data: entry, error } = useEntry(id);
  const { data: entries } = useEntries();
  const [photoIndex, setPhotoIndex] = useState<number | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    setPhotoIndex(null);
  }, [id]);

  // Show what the list already knows while the body loads.
  const position = entries?.findIndex((e) => sameId(e.id, id)) ?? -1;
  const summary = entry ?? (position >= 0 ? entries![position] : undefined);
  const later = position > 0 ? entries![position - 1] : undefined;
  const earlier = position >= 0 ? entries![position + 1] : undefined;

  useEffect(() => {
    document.title = summary ? `${summary.title} · Violet` : "Violet";
    return () => void (document.title = "Violet");
  }, [summary?.title]);

  // Lightbox order follows the page: cover, photos in the text, then the rest.
  const photos = useMemo(() => {
    if (!summary) return [];
    return [...summary.photos.slice(0, 1), ...(entry ? photosIn(entry.blocks) : []), ...summary.photos.slice(1)];
  }, [summary, entry]);
  const openPhoto = (key: string) => setPhotoIndex(photos.findIndex((p) => p.key === key));

  const notFound = error instanceof ApiError && error.status === 404;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FDFBF7] via-[#F8F6F3] to-[#FDFBF7]">
      <div className="fixed inset-0 pointer-events-none z-0" style={{ backgroundImage: WATERCOLOR, backgroundSize: "cover", backgroundPosition: "center" }} />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-8 py-10 sm:py-12">
        <Link
          href={lastList.url}
          data-testid="link-back"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8 group"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          <span className="text-sm font-sans tracking-wide">Back to all entries</span>
        </Link>

        {!summary && !error && (
          <div className="py-32 flex flex-col items-center gap-3 text-muted-foreground/60">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span className="text-sm font-serif italic tracking-widest">opening the page...</span>
          </div>
        )}

        {!summary && error && (
          <div className="py-32 text-center">
            <p className="font-serif italic text-lg text-muted-foreground">
              {notFound ? "This entry isn't here anymore." : "Couldn't open this entry."}
            </p>
            {!notFound && <p className="text-sm mt-2 text-muted-foreground/80">{error.message}</p>}
            <Link href="/" className="mt-6 inline-block text-primary hover:underline font-sans text-sm">
              Return home
            </Link>
          </div>
        )}

        {summary && (
          <motion.article
            key={summary.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.2, 0.65, 0.3, 0.9] }}
            className="bg-white rounded-xl px-5 py-8 sm:p-12 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.02)] border-2 border-[#DED7BC]"
          >
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium tracking-[0.2em] text-muted-foreground/80 uppercase font-sans mb-6">
              <time dateTime={summary.date} data-testid="text-date">{longDate(summary.date)}</time>
              <span className="w-8 h-[1px] bg-border/60" />
              <span className="text-primary/80">{ageOn(summary.date)}</span>
            </div>

            <h1 data-testid="text-title" className="text-3xl sm:text-4xl md:text-5xl font-serif text-primary font-medium leading-tight mb-8">
              {summary.title}
            </h1>

            {summary.photos[0] && (
              <button
                type="button"
                onClick={() => openPhoto(summary.photos[0].key)}
                className="block mx-auto mb-10 overflow-hidden rounded-lg cursor-zoom-in outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              >
                <Picture
                  data-testid="img-entry"
                  media={summary.photos[0]}
                  alt={summary.title}
                  loading="eager"
                  className="block max-w-full max-h-[75vh] w-auto h-auto"
                />
              </button>
            )}

            {summary.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-8">
                {summary.tags.map((tag) => (
                  <TagLink key={tag} tag={tag} />
                ))}
              </div>
            )}

            <div data-testid="text-content" className="font-sans text-[1.05rem] sm:text-lg text-foreground/80 leading-[1.8] [&>*:first-child]:mt-0 break-words">
              {entry ? (
                <Blocks blocks={entry.blocks} onOpenPhoto={openPhoto} />
              ) : error ? (
                <p className="text-sm text-muted-foreground">{error.message}</p>
              ) : (
                <div className="flex items-center gap-3 py-6 text-muted-foreground/60">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm font-serif italic">{summary.excerpt || "loading..."}</span>
                </div>
              )}
              {entry && entry.blocks.length === 0 && entry.excerpt && <p>{entry.excerpt}</p>}
            </div>

            {summary.photos.length > 1 && (
              <div className="mt-10">
                <Photos photos={summary.photos.slice(1)} onOpen={openPhoto} />
              </div>
            )}
          </motion.article>
        )}

        {summary && (earlier || later) && (
          <nav aria-label="More entries" className="mt-10 grid gap-4 sm:grid-cols-2">
            {earlier ? <Neighbor entry={earlier} direction="earlier" /> : <span className="hidden sm:block" />}
            {later && <Neighbor entry={later} direction="later" />}
          </nav>
        )}
      </div>

      <Lightbox photos={photos} index={photoIndex} onChange={setPhotoIndex} />
    </div>
  );
}

function Neighbor({ entry, direction }: { entry: EntrySummary; direction: "earlier" | "later" }) {
  const later = direction === "later";
  return (
    <Link
      href={`/entry/${entry.id}`}
      className={`group flex flex-col gap-1 rounded-xl bg-white/80 backdrop-blur-sm px-5 py-4 border border-primary/10 hover:border-primary/30 hover:bg-white transition-colors ${later ? "sm:text-right sm:items-end" : ""}`}
    >
      <span className="flex items-center gap-1.5 text-[11px] tracking-[0.2em] uppercase text-muted-foreground/80 font-sans">
        {!later && <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />}
        {later ? "Later" : "Earlier"} · {longDate(entry.date)}
        {later && <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />}
      </span>
      <span className="font-serif text-lg text-primary leading-snug">{entry.title}</span>
    </Link>
  );
}
