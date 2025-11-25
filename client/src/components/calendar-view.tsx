import { useState, useMemo } from "react";
import { Calendar } from "@/components/ui/calendar";
import { JournalEntry as JournalEntryType } from "@/lib/mock-data";
import { fetchEntries } from "@/lib/api";
import { format, isSameDay, parseISO } from "date-fns";
import { JournalEntry } from "./journal-entry";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";

export function CalendarView() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  
  // Fetch all entries from Notion
  const { data: entries = [] } = useQuery({
    queryKey: ['journal-entries'],
    queryFn: fetchEntries,
    staleTime: 1000 * 60 * 5,
  });
  
  // Get days that have entries (parse as local date, not UTC)
  const daysWithEntries = useMemo(() => {
    return entries.map(entry => {
      const [year, month, day] = entry.date.split('-').map(Number);
      return new Date(year, month - 1, day);
    });
  }, [entries]);

  // Get entries for the selected date
  const selectedDayEntries = useMemo(() => {
    if (!date) return [];
    return entries.filter(entry => {
      const [year, month, day] = entry.date.split('-').map(Number);
      const entryDate = new Date(year, month - 1, day);
      return isSameDay(entryDate, date);
    });
  }, [date, entries]);

  return (
    <div className="w-full max-w-4xl mx-auto px-6 flex flex-col md:flex-row gap-12 items-start justify-center min-h-[60vh]">
      <div className="flex-shrink-0 mx-auto md:mx-0">
        <div className="p-6 bg-white/50 backdrop-blur-sm rounded-2xl border border-primary/10 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
          <Calendar
            mode="single"
            selected={date}
            onSelect={setDate}
            className="rounded-md"
            modifiers={{
              hasEntry: daysWithEntries
            }}
            modifiersClassNames={{
              hasEntry: "font-bold text-primary underline decoration-wavy decoration-primary/30 underline-offset-4"
            }}
          />
        </div>
        
        <div className="mt-6 text-center text-sm text-muted-foreground/80 italic font-serif">
          {date ? format(date, "MMMM d, yyyy") : "Select a date"}
        </div>
      </div>

      <div className="flex-grow w-full max-w-md">
        <AnimatePresence mode="wait">
          {selectedDayEntries.length > 0 ? (
            <motion.div
              key={date?.toISOString()}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.4 }}
              className="space-y-8"
            >
              {selectedDayEntries.map((entry, index) => (
                <JournalEntry key={entry.id} entry={entry} index={index} />
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full flex flex-col items-center justify-center text-center py-12 text-muted-foreground/50"
            >
              <div className="w-16 h-16 mb-4 rounded-full bg-primary/5 flex items-center justify-center">
                <span className="text-2xl">🍃</span>
              </div>
              <p className="font-serif italic text-lg">No entries for this day.</p>
              <p className="text-xs mt-2 uppercase tracking-widest opacity-60">Why not write one?</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
