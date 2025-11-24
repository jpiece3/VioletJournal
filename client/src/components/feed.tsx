import { useState, useEffect, useRef, useCallback } from "react";
import { JournalEntry } from "./journal-entry";
import { MOCK_ENTRIES, JournalEntry as JournalEntryType } from "@/lib/mock-data";
import { Loader2 } from "lucide-react";

const ENTRIES_PER_PAGE = 3;

export function Feed() {
  const [entries, setEntries] = useState<JournalEntryType[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  
  const observerTarget = useRef(null);

  // Simulate fetching data
  const fetchMoreEntries = useCallback(async () => {
    if (loading || !hasMore) return;
    
    setLoading(true);
    
    // Simulate network delay for that "organic" feel
    await new Promise((resolve) => setTimeout(resolve, 1200));

    // Logic to loop mock entries to create "infinite" feel
    const newEntries = MOCK_ENTRIES.map(e => ({
      ...e,
      id: `${e.id}-${Date.now()}-${Math.random()}`, // Unique ID for key
    }));

    setEntries((prev) => [...prev, ...newEntries]);
    setPage((p) => p + 1);
    setLoading(false);
    
    // In a real app, we'd check if we reached the end. 
    // Here we just keep looping the mock data forever as requested.
  }, [loading, hasMore]);

  // Initial load
  useEffect(() => {
    setEntries(MOCK_ENTRIES);
  }, []);

  // Infinite scroll observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          fetchMoreEntries();
        }
      },
      { threshold: 0.1, rootMargin: "100px" }
    );

    if (observerTarget.current) {
      observer.observe(observerTarget.current);
    }

    return () => observer.disconnect();
  }, [fetchMoreEntries]);

  return (
    <div className="w-full max-w-2xl mx-auto px-6 sm:px-8">
      {/* Feed Header */}
      <header className="py-20 sm:py-32 text-center space-y-6">
        <h1 className="text-5xl sm:text-7xl font-serif text-foreground tracking-tight">
          Violet
        </h1>
        <p className="text-muted-foreground italic font-serif text-lg">
          A collection of small moments
        </p>
      </header>

      {/* Entries List */}
      <div className="space-y-8">
        {entries.map((entry, index) => (
          <JournalEntry key={entry.id} entry={entry} index={index} />
        ))}
      </div>

      {/* Loading Sentinel */}
      <div 
        ref={observerTarget} 
        className="py-20 flex flex-col items-center justify-center text-muted-foreground/50 gap-3"
      >
        {loading && (
          <>
            <Loader2 className="w-6 h-6 animate-spin" />
            <span className="text-sm font-serif italic tracking-widest">gathering memories...</span>
          </>
        )}
      </div>
      
      {/* End of Feed (not reachable in infinite loop, but good practice) */}
      {!hasMore && (
        <div className="py-20 text-center text-muted-foreground font-serif italic">
          You've reached the beginning.
        </div>
      )}
    </div>
  );
}
