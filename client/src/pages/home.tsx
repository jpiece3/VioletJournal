import { Link, useLocation, useSearch } from "wouter";
import { LayoutList, CalendarDays } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Feed } from "@/components/feed";
import { CalendarView } from "@/components/calendar-view";
import { FloralBorder } from "@/components/floral-border";
import { lastList } from "@/lib/nav";

export default function Home() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const [, navigate] = useLocation();
  lastList.url = search ? `/?${search}` : "/";
  const view = params.get("view") === "calendar" ? "calendar" : "feed";

  const show = (next: "feed" | "calendar") => {
    const query = new URLSearchParams(params);
    if (next === "calendar") query.set("view", "calendar");
    else query.delete("view");
    const qs = query.toString();
    navigate(qs ? `/?${qs}` : "/", { replace: true });
  };

  const toggleClass = (active: boolean) =>
    `p-3.5 sm:p-3 rounded-full transition-all duration-500 touch-manipulation ${
      active ? "bg-white shadow-sm text-primary scale-100" : "text-muted-foreground/60 hover:text-primary/80 scale-90 hover:scale-100"
    }`;

  return (
    <div className="min-h-screen bg-background selection:bg-primary/20 selection:text-primary-foreground relative isolate overflow-x-hidden">
      <FloralBorder />

      <main className="relative z-10 pt-[100px] sm:pt-[120px] pb-24">
        <header className="fixed top-0 left-0 right-0 z-40 py-4 text-center bg-background/80 backdrop-blur-sm border-b border-primary/5 space-y-1">
          <h1 className="text-2xl sm:text-3xl font-serif text-foreground tracking-tight">
            <Link href="/">Violet</Link>
          </h1>
          <p className="text-muted-foreground italic font-serif text-sm">A collection of small moments</p>
        </header>

        <div className="fixed bottom-6 right-6 z-50">
          <div className="bg-white/40 backdrop-blur-md border border-white/50 p-2 rounded-full flex items-center gap-1 shadow-[0_8px_30px_rgba(0,0,0,0.04)] hover:bg-white/60 transition-all duration-300">
            <button data-testid="button-feed-view" onClick={() => show("feed")} className={toggleClass(view === "feed")} aria-label="Feed view" aria-pressed={view === "feed"}>
              <LayoutList size={22} strokeWidth={1.5} className="sm:w-5 sm:h-5" />
            </button>
            <button data-testid="button-calendar-view" onClick={() => show("calendar")} className={toggleClass(view === "calendar")} aria-label="Calendar view" aria-pressed={view === "calendar"}>
              <CalendarDays size={22} strokeWidth={1.5} className="sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="min-h-[500px]"
          >
            {view === "feed" ? <Feed /> : <CalendarView />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
