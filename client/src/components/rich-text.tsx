import { Link } from "wouter";
import type { RichText as RichTextType } from "@shared/types";
import { cn } from "@/lib/utils";

export function plainText(text?: RichTextType) {
  return (text ?? []).map((t) => t.text).join("");
}

export function RichText({ text }: { text?: RichTextType }) {
  return (
    <>
      {(text ?? []).map((span, i) => {
        const className = cn(
          span.bold && "font-semibold",
          span.italic && "italic",
          span.strike && "line-through",
          span.underline && "underline underline-offset-4",
          span.code && "font-mono text-[0.9em] bg-secondary/60 rounded px-1 py-0.5",
        );
        if (!span.href) return className ? <span key={i} className={className}>{span.text}</span> : span.text;
        const linkClass = cn(className, "text-primary underline decoration-primary/30 underline-offset-4 hover:decoration-primary");
        return span.href.startsWith("/") ? (
          <Link key={i} href={span.href} className={linkClass}>{span.text}</Link>
        ) : (
          <a key={i} href={span.href} target="_blank" rel="noreferrer" className={linkClass}>{span.text}</a>
        );
      })}
    </>
  );
}
