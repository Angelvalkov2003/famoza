import { formatPrice, unitLabel } from "@/lib/format";
import type { Order } from "@/lib/order-status";
import type { Unit } from "@/lib/types";

/** Read-only table of order lines, used on the profile page and in the admin. */
export function OrderLines({ order, showKind = false }: { order: Order; showKind?: boolean }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[32rem] text-sm">
        <thead>
          <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-ink-muted">
            <th className="py-2 pr-3 font-semibold">Продукт</th>
            <th className="py-2 pr-3 text-right font-semibold">Количество</th>
            <th className="py-2 pr-3 text-right font-semibold">Ед. цена</th>
            <th className="py-2 text-right font-semibold">Сума</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line-soft">
          {order.items.map((i) => (
            <tr key={i.id}>
              <td className="py-2 pr-3">
                <span className="font-medium">{i.name_snapshot}</span>
                <span className="block text-xs text-ink-muted">
                  Арт. № {i.sku_snapshot}
                  {showKind && i.price_kind === "wholesale" ? " · цена на едро" : ""}
                </span>
              </td>
              <td className="py-2 pr-3 text-right whitespace-nowrap">
                {i.qty} {unitLabel[i.unit as Unit] ?? i.unit}
              </td>
              <td className="py-2 pr-3 text-right whitespace-nowrap">
                {i.unit_price === null ? <span className="text-accent-ink">при запитване</span> : formatPrice(i.unit_price)}
              </td>
              <td className="py-2 text-right font-semibold whitespace-nowrap">
                {i.line_total === null ? "—" : formatPrice(i.line_total)}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t border-line">
            <td colSpan={3} className="py-2 pr-3 text-right font-semibold">
              Ориентировъчна сума (с ДДС)
            </td>
            <td className="py-2 text-right text-base font-bold whitespace-nowrap">
              {order.total_estimate === null ? "—" : formatPrice(order.total_estimate)}
            </td>
          </tr>
        </tfoot>
      </table>
      {order.has_on_request && (
        <p className="mt-2 text-xs text-ink-muted">Някои артикули са с цена при запитване и не са включени в сумата.</p>
      )}
    </div>
  );
}

export function StatusPill({ className, children }: { className: string; children: React.ReactNode }) {
  return <span className={`inline-flex items-center px-2 py-0.5 text-xs font-bold ${className}`}>{children}</span>;
}
