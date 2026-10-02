import { Link } from "wouter";
import { cn } from "@/lib/utils";

/** A tag chip that shows every entry with that tag. */
export function TagLink({ tag, active }: { tag: string; active?: boolean }) {
  return (
    <Link
      href={active ? "/" : `/?tag=${encodeURIComponent(tag)}`}
      className={cn(
        "px-3 py-1 text-[11px] tracking-wider uppercase rounded-full transition-colors",
        active
          ? "bg-primary text-primary-foreground"
          : "text-secondary-foreground/70 bg-secondary/50 hover:bg-secondary hover:text-secondary-foreground",
      )}
    >
      {tag}
    </Link>
  );
}
