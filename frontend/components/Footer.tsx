"use client";

export function Footer() {
  return (
    <footer className="fixed bottom-0 left-0 right-0 z-40 border-t border-neutral-200 bg-white/95 backdrop-blur-lg shadow-soft">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-center px-6">
        <p className="flex items-center gap-2 text-sm text-neutral-600">
          Made with lots of
          <span className="inline-block animate-wiggle">❤️</span>
          and
          <span className="inline-block animate-wiggle-delay">☕</span>
        </p>
      </div>
    </footer>
  );
}
