import { useState } from "react";
import { Feed } from "@/components/feed";
import { CalendarView } from "@/components/calendar-view";
import floralBorder from "@assets/generated_images/soft_watercolor_violet_flowers_border.png";
import { LayoutList, CalendarDays } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  const [view, setView] = useState<"feed" | "calendar">("feed");

  return (
    <div className="min-h-screen bg-background selection:bg-primary/20 selection:text-primary-foreground relative isolate overflow-x-hidden">
      {/* Floral Border Fixed Background */}
      <div className="fixed inset-0 pointer-events-none z-0 select-none flex items-center justify-center">
        <img 
          src={floralBorder} 
          alt="" 
          className="w-full h-full object-fill opacity-60 mix-blend-multiply max-w-[1600px] mx-auto"
        />
      </div>

      <main className="relative z-10 pt-[100px] sm:pt-[120px]">
        {/* Header - Minimal & Compact */}
        <header className="fixed top-0 left-0 right-0 z-40 py-4 text-center bg-background/80 backdrop-blur-sm border-b border-primary/5 transition-all duration-300 space-y-1">
          <h1 className="text-2xl sm:text-3xl font-serif text-foreground tracking-tight">
            Violet
          </h1>
          <p className="text-muted-foreground italic font-serif text-sm">
            A collection of small moments
          </p>
        </header>

        {/* Floating View Toggle - Glass-like at bottom right */}
        <div className="fixed bottom-6 right-6 z-50">
          <div className="bg-white/40 backdrop-blur-md border border-white/50 p-2 rounded-full flex items-center gap-1 shadow-[0_8px_30px_rgba(0,0,0,0.04)] hover:bg-white/60 transition-all duration-300 group">
            <button
              data-testid="button-feed-view"
              onClick={() => setView("feed")}
              className={`p-3.5 sm:p-3 rounded-full transition-all duration-500 touch-manipulation ${
                view === "feed" 
                  ? "bg-white shadow-sm text-primary scale-100" 
                  : "text-muted-foreground/60 hover:text-primary/80 scale-90 hover:scale-100"
              }`}
              aria-label="Feed View"
            >
              <LayoutList size={22} strokeWidth={1.5} className="sm:w-5 sm:h-5" />
            </button>
            <button
              data-testid="button-calendar-view"
              onClick={() => setView("calendar")}
              className={`p-3.5 sm:p-3 rounded-full transition-all duration-500 touch-manipulation ${
                view === "calendar" 
                  ? "bg-white shadow-sm text-primary scale-100" 
                  : "text-muted-foreground/60 hover:text-primary/80 scale-90 hover:scale-100"
              }`}
              aria-label="Calendar View"
            >
              <CalendarDays size={22} strokeWidth={1.5} className="sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>

        {/* Content Area with Transition */}
        <div className="min-h-[500px]">
          <AnimatePresence mode="wait">
            {view === "feed" ? (
              <motion.div
                key="feed"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <Feed />
              </motion.div>
            ) : (
              <motion.div
                key="calendar"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <CalendarView />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
      
      <footer className="relative z-10 py-12 text-center text-sm text-muted-foreground/60 font-sans">
        <p>&copy; {new Date().getFullYear()} Violet Journal</p>
      </footer>
    </div>
  );
}
