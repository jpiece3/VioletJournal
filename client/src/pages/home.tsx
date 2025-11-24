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

      <main className="relative z-10 pt-[180px] sm:pt-[220px]">
        {/* Header with View Toggle - Frozen at top */}
        <header className="fixed top-0 left-0 right-0 z-50 py-4 sm:py-6 text-center space-y-3 bg-background/90 backdrop-blur-md border-b border-primary/5 transition-all duration-300 shadow-sm">
          <div className="space-y-1">
            <h1 className="text-3xl sm:text-5xl font-serif text-foreground tracking-tight">
              Violet
            </h1>
            <p className="text-muted-foreground italic font-serif text-sm sm:text-base">
              A collection of small moments
            </p>
          </div>

          {/* Subtle View Toggle */}
          <div className="flex justify-center items-center gap-2">
            <div className="bg-white/60 backdrop-blur-sm border border-primary/10 p-1 rounded-full flex items-center shadow-sm scale-90">
              <button
                onClick={() => setView("feed")}
                className={`p-2 rounded-full transition-all duration-300 ${
                  view === "feed" 
                    ? "bg-primary/10 text-primary shadow-sm" 
                    : "text-muted-foreground/60 hover:text-primary/60"
                }`}
                aria-label="Feed View"
              >
                <LayoutList size={18} strokeWidth={1.5} />
              </button>
              <button
                onClick={() => setView("calendar")}
                className={`p-2 rounded-full transition-all duration-300 ${
                  view === "calendar" 
                    ? "bg-primary/10 text-primary shadow-sm" 
                    : "text-muted-foreground/60 hover:text-primary/60"
                }`}
                aria-label="Calendar View"
              >
                <CalendarDays size={18} strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </header>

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
