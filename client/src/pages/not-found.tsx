import { Link } from "wouter";
import { FloralBorder } from "@/components/floral-border";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background relative isolate flex items-center justify-center px-6">
      <FloralBorder />
      <div className="relative z-10 text-center">
        <h1 className="font-serif text-3xl text-foreground">Nothing on this page</h1>
        <p className="mt-3 font-serif italic text-muted-foreground">Maybe it was a different day.</p>
        <Link href="/" className="mt-8 inline-block text-primary hover:underline font-sans text-sm">
          Back to Violet's journal
        </Link>
      </div>
    </div>
  );
}
