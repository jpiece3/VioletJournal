import { Feed } from "@/components/feed";

export default function Home() {
  return (
    <div className="min-h-screen bg-background selection:bg-primary/20 selection:text-primary-foreground">
      <main className="relative">
        {/* Subtle background elements could go here if needed, 
            but we're keeping it clean as per "minimalist" request */}
        <Feed />
      </main>
      
      <footer className="py-12 text-center text-sm text-muted-foreground/60 font-sans">
        <p>&copy; {new Date().getFullYear()} Violet Journal</p>
      </footer>
    </div>
  );
}
