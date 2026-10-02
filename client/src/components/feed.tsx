import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useSearch } from "wouter";
import { Loader2 } from "lucide-react";
import { useEntries } from "@/lib/api";
import { JournalEntry } from "./journal-entry";
import { TagLink } from "./tag-link";

const PAGE = 10;

// Survives leaving the feed, so "back" lands where you were reading.
const memory = { tag: "", count: PAGE, scrollY: 0 };

export function Feed() {
  const tag = new URLSearchParams(useSearch()).get("tag") ?? "";
  const { data, isLoading, error } = useEntries();
  const [count, setCount] = useState(() => (memory.tag === tag ? memory.count : PAGE));
  const countRef = useRef(count);
  countRef.current = count;
  const sentinel = useRef<HTMLDivElement>(null);

  const entries = useMemo(() => (data ?? []).filter((e) => !tag || e.tags.includes(tag)), [data, tag]);
  const tags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const e of data ?? []) for (const t of e.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
    return [...counts].sort((a, b) => b[1] - a[1]).map(([name]) => name);
  }, [data]);
  const shown = entries.slice(0, count);
  const hasMore = shown.length < entries.length;

  useEffect(() => {
    if (memory.tag === tag) return;
    memory.tag = tag;
    memory.scrollY = 0;
    setCount(PAGE);
    window.scrollTo({ top: 0 });
  }, [tag]);

  useLayoutEffect(() => {
    if (data && memory.scrollY) window.scrollTo({ top: memory.scrollY });
  }, [!!data]);

  // Track the position while reading. Reading it on the way out is too late:
  // by then the next page is in place and the browser has clamped the scroll.
  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => (memory.scrollY = window.scrollY));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      memory.count = countRef.current;
    };
  }, []);

  useEffect(() => {
    if (!hasMore || !sentinel.current) return;
    const observer = new IntersectionObserver(
      ([hit]) => hit.isIntersecting && setCount((c) => c + PAGE),
      { rootMargin: "600px" },
    );
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [hasMore, shown.length]);

  if (error) {
    return (
      <div className="w-full max-w-2xl mx-auto px-6 sm:px-8 py-20 text-center text-muted-foreground">
        <p className="font-serif italic text-lg">Unable to load journal entries.</p>
        <p className="text-sm mt-2">{error.message}</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center text-muted-foreground/50 gap-3">
        <Loader2 className="w-6 h-6 animate-spin" />
        <span className="text-sm font-serif italic tracking-widest">gathering memories...</span>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto px-6 sm:px-8">
      {tags.length > 1 && (
        <nav aria-label="Tags" className="-mx-6 sm:mx-0 mb-10 sm:mb-14">
          <div className="flex gap-2 overflow-x-auto px-6 sm:px-0 pb-2 sm:flex-wrap sm:justify-center [scrollbar-width:none]">
            {tags.map((t) => (
              <span key={t} className="shrink-0">
                <TagLink tag={t} active={t === tag} />
              </span>
            ))}
          </div>
          {tag && (
            <p className="mt-3 text-center text-sm font-serif italic text-muted-foreground">
              {entries.length} {entries.length === 1 ? "entry" : "entries"} tagged {tag}
            </p>
          )}
        </nav>
      )}

      <div className="space-y-8">
        {shown.map((entry, index) => (
          <JournalEntry key={entry.id} entry={entry} index={index} />
        ))}
      </div>

      {hasMore && (
        <div ref={sentinel} className="py-20 flex flex-col items-center justify-center text-muted-foreground/50 gap-3">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span className="text-sm font-serif italic tracking-widest">loading more...</span>
        </div>
      )}

      {!hasMore && shown.length > 0 && (
        <div className="py-20 text-center text-muted-foreground font-serif italic">
          {tag ? `That's every entry tagged ${tag}.` : "You've reached the beginning."}
        </div>
      )}

      {shown.length === 0 && (
        <div className="py-20 text-center text-muted-foreground/50">
          <div className="w-16 h-16 mb-4 rounded-full bg-primary/5 flex items-center justify-center mx-auto">
            <span className="text-2xl">🍃</span>
          </div>
          <p className="font-serif italic text-lg">No entries yet.</p>
        </div>
      )}
    </div>
  );
}
