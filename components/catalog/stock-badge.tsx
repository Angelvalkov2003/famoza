import { stockLabel } from "@/lib/format";
import type { StockStatus } from "@/lib/types";

const styles: Record<StockStatus, { dot: string; text: string }> = {
  in_stock: { dot: "bg-ok", text: "text-ok" },
  on_order: { dot: "bg-warn", text: "text-warn" },
  out_of_stock: { dot: "bg-bad", text: "text-bad" },
};

export function StockBadge({ status, leadTime }: { status: StockStatus; leadTime?: string | null }) {
  const s = styles[status];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${s.text}`}>
      <span className={`size-2 rounded-full ${s.dot}`} aria-hidden="true" />
      {stockLabel[status]}
      {status === "on_order" && leadTime ? <span className="font-medium text-ink-muted">· {leadTime}</span> : null}
    </span>
  );
}
