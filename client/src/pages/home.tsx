import { Feed } from "@/components/feed";
import floralBorder from "@assets/generated_images/soft_watercolor_violet_flowers_border.png";

export default function Home() {
  return (
    <div className="min-h-screen bg-background selection:bg-primary/20 selection:text-primary-foreground relative isolate overflow-x-hidden">
      {/* Floral Border Fixed Background */}
      <div className="fixed inset-0 pointer-events-none z-0 select-none flex items-center justify-center">
        <img 
          src={floralBorder} 
          alt="" 
          className="w-full h-full object-cover opacity-60 mix-blend-multiply max-w-[1600px] mx-auto"
        />
      </div>

      <main className="relative z-10">
        <Feed />
      </main>
      
      <footer className="relative z-10 py-12 text-center text-sm text-muted-foreground/60 font-sans">
        <p>&copy; {new Date().getFullYear()} Violet Journal</p>
      </footer>
    </div>
  );
}
