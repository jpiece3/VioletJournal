import { useRoute, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { ArrowLeft } from "lucide-react";

async function fetchEntry(id: string) {
  const res = await fetch(`/api/entries/${id}`);
  if (!res.ok) throw new Error("Failed to fetch entry");
  return res.json();
}

export default function EntryDetail() {
  const [, params] = useRoute("/entry/:id");
  const entryId = params?.id || "";

  const { data: entry, isLoading, isError } = useQuery({
    queryKey: ["entry", entryId],
    queryFn: () => fetchEntry(entryId),
    enabled: !!entryId,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#FDFBF7] via-[#F8F6F3] to-[#FDFBF7] flex items-center justify-center">
        <div className="text-muted-foreground font-serif text-lg">Loading...</div>
      </div>
    );
  }

  if (isError || !entry) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#FDFBF7] via-[#F8F6F3] to-[#FDFBF7] flex items-center justify-center">
        <div className="text-center">
          <div className="text-muted-foreground font-serif text-lg mb-4">Entry not found</div>
          <Link href="/" data-testid="link-home">
            <a className="text-primary hover:underline font-sans text-sm">Return home</a>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FDFBF7] via-[#F8F6F3] to-[#FDFBF7]">
      {/* Background watercolor border - fixed positioning */}
      <div 
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'100%25\' height=\'100%25\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cdefs%3E%3Cfilter id=\'watercolor\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.02\' numOctaves=\'5\' seed=\'2\'/%3E%3CfeColorMatrix type=\'matrix\' values=\'0 0 0 0 0.58 0 0 0 0 0.44 0 0 0 0 0.86 0 0 0 0.15 0\'/%3E%3C/filter%3E%3C/defs%3E%3Crect width=\'100%25\' height=\'15%25\' filter=\'url(%23watercolor)\' opacity=\'0.4\'/%3E%3Crect y=\'85%25\' width=\'100%25\' height=\'15%25\' filter=\'url(%23watercolor)\' opacity=\'0.4\'/%3E%3Crect width=\'15%25\' height=\'100%25\' filter=\'url(%23watercolor)\' opacity=\'0.3\'/%3E%3Crect x=\'85%25\' width=\'15%25\' height=\'100%25\' filter=\'url(%23watercolor)\' opacity=\'0.3\'/%3E%3C/svg%3E")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      {/* Content */}
      <div className="relative z-10 max-w-4xl mx-auto px-6 sm:px-8 py-12">
        {/* Back button */}
        <Link href="/" data-testid="link-back">
          <motion.a
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8 group cursor-pointer inline-flex"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            <span className="text-sm font-sans tracking-wide">Back to all entries</span>
          </motion.a>
        </Link>

        {/* Entry content */}
        <motion.article
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.2, 0.65, 0.3, 0.9] }}
          className="bg-white backdrop-blur-sm rounded-xl p-8 sm:p-12 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.02)] border-2 border-[#DED7BC]"
        >
          {/* Date */}
          <div className="flex items-center gap-2 text-xs font-medium tracking-[0.2em] text-muted-foreground/80 uppercase font-sans mb-6">
            <span data-testid="text-date">{(() => {
              const [year, month, day] = entry.date.split('-').map(Number);
              const localDate = new Date(year, month - 1, day);
              return format(localDate, "MMMM d, yyyy");
            })()}</span>
            <span className="w-8 h-[1px] bg-border/60" />
          </div>

          {/* Title */}
          <h1 
            data-testid="text-title"
            className="text-3xl sm:text-4xl md:text-5xl font-serif text-primary font-medium leading-tight mb-8"
          >
            {entry.title}
          </h1>

          {/* Image */}
          {entry.imageUrl && (
            <div className="relative w-full overflow-hidden rounded-lg aspect-[16/10] mb-10">
              <img
                data-testid="img-entry"
                src={entry.imageUrl}
                alt={entry.title}
                className="object-cover w-full h-full"
                loading="lazy"
              />
            </div>
          )}

          {/* Tags */}
          {entry.tags && entry.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-8">
              {entry.tags.map((tag: string) => (
                <span
                  key={tag}
                  data-testid={`tag-${tag.toLowerCase()}`}
                  className="px-3 py-1 text-[11px] tracking-wider uppercase text-secondary-foreground/70 bg-secondary/50 rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Body content */}
          <div 
            data-testid="text-content"
            className="prose prose-lg max-w-none font-sans text-foreground/80 leading-relaxed whitespace-pre-wrap"
          >
            {entry.content}
          </div>
        </motion.article>
      </div>
    </div>
  );
}
