import { useState, useEffect, useRef, useCallback } from "react";
import { JournalEntry } from "./journal-entry";
import { JournalEntry as JournalEntryType } from "@/lib/mock-data";
import { fetchEntries } from "@/lib/api";
import { Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

const ENTRIES_PER_PAGE = 10;

export function Feed() {
  const [displayedEntries, setDisplayedEntries] = useState<JournalEntryType[]>([]);
  const [page, setPage] = useState(1);
  
  const observerTarget = useRef(null);

  // Fetch all entries from Notion
  const { data: allEntries = [], isLoading: isInitialLoading, error } = useQuery({
    queryKey: ['journal-entries'],
    queryFn: fetchEntries,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // Initial load - show first page
  useEffect(() => {
    if (allEntries.length > 0) {
      setDisplayedEntries(allEntries.slice(0, ENTRIES_PER_PAGE));
      setPage(1);
    }
  }, [allEntries]);

  // Load more entries for infinite scroll
  const loadMoreEntries = useCallback(() => {
    const nextPage = page + 1;
    const startIdx = 0;
    const endIdx = nextPage * ENTRIES_PER_PAGE;
    const moreEntries = allEntries.slice(startIdx, endIdx);
    
    if (moreEntries.length > displayedEntries.length) {
      setDisplayedEntries(moreEntries);
      setPage(nextPage);
    }
  }, [page, allEntries, displayedEntries.length]);

  const hasMore = displayedEntries.length < allEntries.length;

  // Infinite scroll observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isInitialLoading) {
          loadMoreEntries();
        }
      },
      { threshold: 0.1, rootMargin: "100px" }
    );

    if (observerTarget.current) {
      observer.observe(observerTarget.current);
    }

    return () => observer.disconnect();
  }, [loadMoreEntries, hasMore, isInitialLoading]);

  if (error) {
    return (
      <div className="w-full max-w-2xl mx-auto px-6 sm:px-8 py-20">
        <div className="text-center text-muted-foreground">
          <p className="font-serif italic text-lg">Unable to load journal entries.</p>
          <p className="text-sm mt-2">Please try again later.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto px-6 sm:px-8">
      {/* Initial Loading */}
      {isInitialLoading && (
        <div className="py-20 flex flex-col items-center justify-center text-muted-foreground/50 gap-3">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span className="text-sm font-serif italic tracking-widest">gathering memories...</span>
        </div>
      )}

      {/* Entries List */}
      {!isInitialLoading && (
        <>
          <div className="space-y-8">
            {displayedEntries.map((entry, index) => (
              <JournalEntry key={entry.id} entry={entry} index={index} />
            ))}
          </div>

          {/* Loading Sentinel for infinite scroll */}
          {hasMore && (
            <div 
              ref={observerTarget} 
              className="py-20 flex flex-col items-center justify-center text-muted-foreground/50 gap-3"
            >
              <Loader2 className="w-6 h-6 animate-spin" />
              <span className="text-sm font-serif italic tracking-widest">loading more...</span>
            </div>
          )}
          
          {/* End of Feed */}
          {!hasMore && displayedEntries.length > 0 && (
            <div className="py-20 text-center text-muted-foreground font-serif italic">
              You've reached the beginning.
            </div>
          )}

          {/* Empty State */}
          {!hasMore && displayedEntries.length === 0 && (
            <div className="py-20 text-center text-muted-foreground/50">
              <div className="w-16 h-16 mb-4 rounded-full bg-primary/5 flex items-center justify-center mx-auto">
                <span className="text-2xl">🍃</span>
              </div>
              <p className="font-serif italic text-lg">No entries yet.</p>
              <p className="text-xs mt-2 uppercase tracking-widest opacity-60">Start writing your memories.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
