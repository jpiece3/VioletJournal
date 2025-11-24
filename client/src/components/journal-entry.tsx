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
        delay: index % 3 * 0.1,
        ease: [0.2, 0.65, 0.3, 0.9],
      }}
      className="group relative flex flex-col gap-4 p-6 sm:p-8 transition-all duration-500 rounded-xl mb-12 sm:mb-16 border border-transparent hover:border-primary/10 hover:bg-white/40"
    >
      {/* Date - More subtle now */}
      <div className="flex items-center gap-3 text-xs font-medium tracking-[0.15em] text-muted-foreground/80 uppercase font-sans">
        <span>{format(new Date(entry.date), "MMMM d, yyyy")}</span>
      </div>

      {/* Image - gentler blending */}
      {entry.imageUrl && (
        <div className="relative w-full overflow-hidden rounded-sm aspect-[16/10] mt-1 mb-3 opacity-90 group-hover:opacity-100 transition-opacity duration-700">
          <motion.img
            src={entry.imageUrl}
            alt={entry.title}
            className="object-cover w-full h-full grayscale-[10%] group-hover:grayscale-0 transition-all duration-1000 ease-out"
            loading="lazy"
          />
        </div>
      )}

      {/* Content */}
      <div className="space-y-3">
        <h2 className="text-2xl sm:text-3xl font-serif text-foreground/80 font-medium leading-tight group-hover:text-primary/80 transition-colors duration-300">
          {entry.title}
        </h2>
        <p className="text-muted-foreground/90 leading-relaxed font-sans text-base sm:text-lg font-light">
          {entry.excerpt}
        </p>
      </div>

      {/* Tags - minimal, no background until hover */}
      <div className="flex flex-wrap gap-x-4 gap-y-2 mt-2">
        {entry.tags.map((tag) => (
          <span
            key={tag}
            className="text-[10px] tracking-widest uppercase text-muted-foreground/60 group-hover:text-primary/60 transition-colors duration-300"
          >
            #{tag}
          </span>
        ))}
      </div>
    </motion.article>
  );
}
