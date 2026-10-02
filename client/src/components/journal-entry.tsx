import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Link } from "wouter";
import type { EntrySummary } from "@shared/types";
import { ageOn, longDate } from "@/lib/dates";
import { Picture } from "./media";
import { TagLink } from "./tag-link";

interface JournalEntryProps {
  entry: EntrySummary;
  index: number;
}

export function JournalEntry({ entry, index }: JournalEntryProps) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });
  const href = `/entry/${entry.id}`;
  const cover = entry.photos[0];

  return (
    <motion.article
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
      transition={{ duration: 0.8, delay: (index % 3) * 0.1, ease: [0.2, 0.65, 0.3, 0.9] }}
      className="group relative flex flex-col gap-4 p-6 sm:p-8 bg-white/90 backdrop-blur-sm rounded-xl mb-12 sm:mb-20 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_30px_-4px_rgba(0,0,0,0.06)] hover:translate-y-[-2px] transition-all duration-500"
    >
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium tracking-[0.2em] text-muted-foreground/80 uppercase font-sans">
        <time dateTime={entry.date}>{longDate(entry.date)}</time>
        <span className="w-8 h-[1px] bg-border/60" />
        <span className="text-primary/80">{ageOn(entry.date)}</span>
      </div>

      {cover && (
        <Link href={href} tabIndex={-1} aria-hidden className="relative block w-full overflow-hidden rounded-lg aspect-[4/3] mt-2 mb-2 bg-secondary/30">
          <Picture
            media={cover}
            alt=""
            className="absolute inset-0 object-cover object-[50%_35%] w-full h-full transform transition-transform duration-1000 ease-out group-hover:scale-105"
          />
          {entry.photos.length > 1 && (
            <span className="absolute bottom-3 right-3 rounded-full bg-white/85 px-2.5 py-1 text-[11px] font-sans tracking-wider text-foreground/70 backdrop-blur-sm">
              +{entry.photos.length - 1}
            </span>
          )}
        </Link>
      )}

      <div className="space-y-3">
        <Link href={href} data-testid={`link-entry-${entry.id}`} className="block">
          <h2 className="text-2xl sm:text-3xl font-serif text-primary font-medium leading-tight relative inline-block watercolor-underline">
            {entry.title}
          </h2>
        </Link>
        {entry.excerpt && (
          <p className="text-muted-foreground leading-relaxed font-sans text-base sm:text-lg font-light">{entry.excerpt}</p>
        )}
      </div>

      {entry.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-4">
          {entry.tags.map((tag) => (
            <TagLink key={tag} tag={tag} />
          ))}
        </div>
      )}
    </motion.article>
  );
}
