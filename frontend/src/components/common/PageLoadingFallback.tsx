import React from "react";

export default function PageLoadingFallback() {
  return (
    <div className="w-full space-y-4 animate-in fade-in duration-150">
      {/* Sleek Top Edge Progress Bar (YouTube/GitHub Style) */}
      <div className="fixed top-0 left-0 right-0 z-[9999] h-[2.5px] bg-transparent pointer-events-none overflow-hidden">
        <div className="h-full w-full bg-gradient-to-r from-meraki-teal via-teal-300 to-meraki-lavender animate-pulse" />
      </div>

      {/* Subtle Skeleton Cards (Prevents page from flashing completely blank) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 py-2">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="h-36 rounded-2xl bg-slate-100/70 dark:bg-zinc-800/40 animate-pulse"
          />
        ))}
      </div>
    </div>
  );
}
