import { useEffect, useMemo, useState } from "react";
import { DayPicker } from "react-day-picker";
import { format, isSameDay, startOfMonth } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { useEntries } from "@/lib/api";
import { ageOn, toDay } from "@/lib/dates";
import { JournalEntry } from "./journal-entry";

export function CalendarView() {
  const { data: entries = [] } = useEntries();
  const days = useMemo(() => entries.map((e) => toDay(e.date)), [entries]);
  const latest = days[0];

  // Open on the most recent entry, not on today (which usually has none yet).
  const [selected, setSelected] = useState<Date | undefined>(latest);
  const [month, setMonth] = useState<Date>(latest ?? new Date());
  useEffect(() => {
    if (!selected && latest) {
      setSelected(latest);
      setMonth(latest);
    }
  }, [latest, selected]);

  const onDay = selected ? entries.filter((e) => isSameDay(toDay(e.date), selected)) : [];

  return (
    <div className="w-full max-w-4xl mx-auto px-6 flex flex-col md:flex-row gap-12 items-start justify-center min-h-[60vh]">
      <div className="flex-shrink-0 mx-auto md:mx-0 md:sticky md:top-32">
        <div className="p-4 sm:p-6 bg-white/50 backdrop-blur-sm rounded-2xl border border-primary/10 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
          <DayPicker
            mode="single"
            selected={selected}
            onSelect={(d) => d && setSelected(d)}
            month={month}
            onMonthChange={setMonth}
            startMonth={days.length ? startOfMonth(days[days.length - 1]) : undefined}
            endMonth={latest && latest > new Date() ? latest : new Date()}
            showOutsideDays
            modifiers={{ hasEntry: days }}
            modifiersClassNames={{ hasEntry: "has-entry" }}
            className="violet-calendar"
          />
        </div>

        <div className="mt-6 text-center text-sm text-muted-foreground/80 italic font-serif">
          {selected ? `${format(selected, "MMMM d, yyyy")} · ${ageOn(format(selected, "yyyy-MM-dd"))}` : "Select a date"}
        </div>
      </div>

      <div className="flex-grow w-full max-w-md">
        <AnimatePresence mode="wait">
          {onDay.length > 0 ? (
            <motion.div
              key={selected?.toISOString()}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.4 }}
              className="space-y-8"
            >
              {onDay.map((entry, index) => (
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
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
