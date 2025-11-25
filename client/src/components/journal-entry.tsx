import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { format } from "date-fns";
import { Link } from "wouter";
import { JournalEntry as JournalEntryType } from "@/lib/mock-data";

interface JournalEntryProps {
  entry: JournalEntryType;
  index: number;
}

export function JournalEntry({ entry, index }: JournalEntryProps) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  return (
    <motion.article
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
      transition={{
        duration: 0.8,
        delay: index % 3 * 0.1,
        ease: [0.2, 0.65, 0.3, 0.9],
      }}
      className="group relative flex flex-col gap-4 p-6 sm:p-8 bg-white/90 backdrop-blur-sm rounded-xl mb-12 sm:mb-20 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_30px_-4px_rgba(0,0,0,0.06)] hover:translate-y-[-2px] transition-all duration-500"
    >
      {/* Date */}
      <div className="flex items-center gap-2 text-xs font-medium tracking-[0.2em] text-muted-foreground/80 uppercase font-sans">
        <span>{(() => {
          const [year, month, day] = entry.date.split('-').map(Number);
          const localDate = new Date(year, month - 1, day);
          return format(localDate, "MMMM d, yyyy");
        })()}</span>
        <span className="w-8 h-[1px] bg-border/60" />
      </div>

      {/* Image */}
      {entry.imageUrl && (
        <div className="relative w-full overflow-hidden rounded-lg aspect-[16/10] mt-2 mb-2">
          <motion.img
            src={entry.imageUrl}
            alt={entry.title}
            className="object-cover w-full h-full transform transition-transform duration-1000 ease-out group-hover:scale-105"
            loading="lazy"
          />
        </div>
      )}

      {/* Content */}
      <div className="space-y-3">
        <Link href={`/entry/${entry.id}`} data-testid={`link-entry-${entry.id}`}>
          <h2 
            className="text-2xl sm:text-3xl font-serif text-primary font-medium leading-tight cursor-pointer relative inline-block watercolor-underline"
          >
            {entry.title}
          </h2>
        </Link>
        <p className="text-muted-foreground leading-relaxed font-sans text-base sm:text-lg font-light">
          {entry.excerpt}
        </p>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-2 mt-4">
        {entry.tags.map((tag) => (
          <span
            key={tag}
            className="px-3 py-1 text-[11px] tracking-wider uppercase text-secondary-foreground/70 bg-secondary/50 rounded-full transition-colors hover:bg-secondary hover:text-secondary-foreground"
          >
            {tag}
          </span>
        ))}
      </div>
    </motion.article>
  );
}
