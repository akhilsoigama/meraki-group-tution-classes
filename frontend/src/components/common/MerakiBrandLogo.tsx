import React from "react";

interface MerakiBrandLogoProps {
  size?: "sm" | "md" | "lg";
  collapsed?: boolean;
  subtitle?: string;
  className?: string;
}

export default function MerakiBrandLogo({
  size = "md",
  collapsed = false,
  subtitle,
  className = "",
}: MerakiBrandLogoProps) {
  const emblemDim = collapsed
    ? "w-11 h-11"
    : size === "sm"
    ? "w-9 h-9 sm:w-10 sm:h-10"
    : size === "lg"
    ? "w-16 h-16"
    : "w-12 h-12 sm:w-[50px] sm:h-[50px]";

  const logoPx = collapsed ? 44 : size === "sm" ? 40 : size === "lg" ? 64 : 50;

  const Emblem = ({ className: extraClass = "" }: { className?: string }) => (
    <img
      src="/meraki-emblem-transparent.png"
      alt="Meraki Emblem"
      width={logoPx}
      height={logoPx}
      loading="eager"
      className={`${emblemDim} object-contain shrink-0 transition-transform ${extraClass}`}
    />
  );

  if (collapsed) {
    return (
      <div
        className={`flex items-center justify-center shrink-0 p-1 rounded-xl hover:scale-105 transition-transform cursor-pointer ${className}`}
        title="Meraki Group Tuition Classes — Learn • Practice • Excel"
      >
        <Emblem />
      </div>
    );
  }
  const titleSize =
    size === "sm"
      ? "text-lg"
      : size === "lg"
      ? "text-3xl"
      : "text-xl sm:text-[22px]";

  const subSize =
    size === "sm" ? "text-[9.5px]" : "text-[10.5px] sm:text-[11.5px]";

  return (
    <div className={`flex flex-col items-start select-none w-full ${className}`}>
      <div className="flex items-center gap-3 w-full">
        <div className="shrink-0 transition-transform hover:scale-105">
          <Emblem />
        </div>
        <div className="h-10 w-[1.5px] bg-slate-200 dark:bg-zinc-700/80 shrink-0" />

        <div className="min-w-0 flex-1 flex flex-col justify-center space-y-0 leading-none font-brand">
          <div className="flex items-center leading-none">
            <span
              className={`${titleSize} font-black italic tracking-tight text-meraki-deep-teal dark:text-white leading-none`}
            >
              Meraki
            </span>
          </div>

          <div
            className={`${subSize} font-bold italic tracking-tight flex items-center gap-[0.5px] leading-none -mt-1 sm:-mt-1.5`}
          >
            <span className="text-slate-700 text-[10px] dark:text-zinc-200">Group</span>
            <span className="text-meraki-lavender font-extrabold text-[10px]">Tuition</span>
            <span className="text-slate-700 dark:text-zinc-200 text-[10px]">Classes</span>
          </div>

          <div className="text-[8px] sm:text-[8px] text-meraki-muted dark:text-zinc-400 font-semibold italic tracking-wider flex items-center gap-1 leading-none whitespace-nowrap mt-0.5">
            <span className="w-2 h-[1px] bg-slate-300 dark:bg-zinc-600 inline-block shrink-0" />
            <span>Learn • Practice • Excel</span>
            <span className="w-2 h-[1px] bg-slate-300 dark:bg-zinc-600 inline-block shrink-0" />
          </div>
        </div>
      </div>

      {subtitle && (
        <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-meraki-soft-lavender dark:bg-purple-950/60 border border-purple-200/70 dark:border-purple-800/60 text-[10px] font-bold text-meraki-lavender dark:text-purple-300 shadow-2xs font-brand">
          <span className="w-1.5 h-1.5 rounded-full bg-meraki-teal" />
          <span>{subtitle}</span>
        </div>
      )}
    </div>
  );
}
