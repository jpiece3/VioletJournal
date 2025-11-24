import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { format } from "date-fns";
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
        delay: index % 3 * 0.1, // Stagger effect based on index
        ease: [0.2, 0.65, 0.3, 0.9], // Soft ease
      }}
      className="group relative flex flex-col gap-4 p-6 sm:p-8 bg-card hover:bg-white transition-colors duration-500 rounded-xl mb-12 sm:mb-20"
      style={{
        boxShadow: "0 4px 20px -2px rgba(0, 0, 0, 0.02)", // Very subtle shadow
      }}
    >
      {/* Hover Lift Effect Helper */}
      <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] -z-10 pointer-events-none" />

      {/* Date */}
      <div className="flex items-center gap-2 text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase">
        <span>{format(new Date(entry.date), "MMMM d, yyyy")}</span>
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
          <div className="absolute inset-0 ring-1 ring-inset ring-black/5 rounded-lg pointer-events-none" />
        </div>
      )}

      {/* Content */}
      <div className="space-y-3">
        <h2 className="text-2xl sm:text-3xl font-serif text-foreground/90 font-normal leading-tight">
          {entry.title}
        </h2>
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
