import Link from "next/link";

/** Text logo until the client provides the SVG files (PLAN.md, question К5). */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`group inline-flex items-center gap-2.5 ${className}`} aria-label="Фамоза – каталог, начало">
      <svg viewBox="0 0 40 24" className="h-6 w-10 shrink-0" aria-hidden="true">
        <path d="M2 22 L20 4 L38 22" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="miter" />
        <path d="M26 10 V5 H30 V14" fill="none" stroke="#f09545" strokeWidth="3" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="text-lg font-bold tracking-[0.12em]">ФАМОЗА</span>
        <span className="mt-1 text-[10px] font-semibold tracking-[0.3em] text-accent">КАТАЛОГ</span>
      </span>
    </Link>
  );
}
