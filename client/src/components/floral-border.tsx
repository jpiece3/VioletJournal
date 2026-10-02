/** The watercolor violet frame behind every page. */
export function FloralBorder() {
  return (
    <div aria-hidden className="fixed inset-0 pointer-events-none z-0 select-none flex items-center justify-center">
      <img src="/floral-border.webp" alt="" className="w-full h-full object-fill opacity-60 mix-blend-multiply max-w-[1600px] mx-auto" />
    </div>
  );
}
