"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

/* Devuelve [0, "…", 4, 5, 6, "…", 303] (índices 0-based) */
function getPages(current: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i);

  const pages: (number | "…")[] = [0];
  const start = Math.max(1, current - 1);
  const end = Math.min(total - 2, current + 1);

  if (start > 1) pages.push("…");
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < total - 2) pages.push("…");

  pages.push(total - 1);
  return pages;
}

interface Props {
  page: number; // 0-based
  totalPages: number;
  disabled?: boolean;
  onChange: (page: number) => void;
}

export default function Pagination({ page, totalPages, disabled, onChange }: Props) {
  if (totalPages <= 1) return null;

  const base =
    "flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-label-lg tabular-nums transition-colors duration-200 disabled:pointer-events-none";

  return (
    <nav aria-label="Pagination" className="mt-12 flex flex-wrap items-center justify-center gap-1.5">
      <button
        onClick={() => onChange(page - 1)}
        disabled={disabled || page === 0}
        aria-label="Previous page"
        className={`${base} hover:bg-hover disabled:text-muted`}
      >
        <ChevronLeft size={18} />
      </button>

      {getPages(page, totalPages).map((p, i) =>
        p === "…" ? (
          <span key={`gap-${i}`} className="px-1 text-muted" aria-hidden>
            …
          </span>
        ) : (
          <button
            key={p}
            onClick={() => onChange(p)}
            disabled={disabled}
            aria-current={p === page ? "page" : undefined}
            className={`${base} ${p === page ? "bg-ter text-primary" : "hover:bg-hover"}`}
          >
            {p + 1}
          </button>
        )
      )}

      <button
        onClick={() => onChange(page + 1)}
        disabled={disabled || page >= totalPages - 1}
        aria-label="Next page"
        className={`${base} hover:bg-hover disabled:text-muted`}
      >
        <ChevronRight size={18} />
      </button>
    </nav>
  );
}
