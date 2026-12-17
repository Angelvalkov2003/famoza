import "server-only";
import { escapeHtml as e, sendEmail } from "./email";
import { formatPrice, unitLabel } from "./format";
import { customerTypeLabel, deliveryLabel, statusLabel, statusText, type Order } from "./order-status";
import { site } from "./site";
import type { Unit } from "./types";

const siteUrl = () => process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

function frame(title: string, body: string): string {
  return `<!doctype html><html lang="bg"><body style="margin:0;background:#f6f6f7;font-family:Arial,Helvetica,sans-serif;color:#2B2D42">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#fff;border:1px solid #DDD">
<tr><td style="background:#0B1930;color:#fff;padding:18px 24px;font-weight:bold;letter-spacing:.08em">ФАМОЗА <span style="color:#F09545">КАТАЛОГ</span></td></tr>
<tr><td style="padding:24px"><h1 style="margin:0 0 16px;font-size:20px">${e(title)}</h1>${body}</td></tr>
<tr><td style="padding:16px 24px;border-top:1px solid #EEE;font-size:12px;color:#5f6070">
${e(site.legalName)} · ${e(site.store.address)}<br>${e(site.store.phone)} · ${e(site.store.email)} · ${e(site.store.hours)}
</td></tr></table></td></tr></table></body></html>`;
}

function linesTable(o: Order): string {
  const td = 'style="padding:6px 8px;border-bottom:1px solid #EEE;font-size:14px"';
  const rows = o.items
    .map(
      (i) => `<tr><td ${td}>${e(i.name_snapshot)}<br><span style="color:#5f6070;font-size:12px">Арт. № ${e(i.sku_snapshot)}</span></td>
<td ${td} align="right">${i.qty} ${e(unitLabel[i.unit as Unit] ?? i.unit)}</td>
<td ${td} align="right">${i.unit_price === null ? "при запитване" : formatPrice(i.unit_price)}</td>
<td ${td} align="right"><b>${i.line_total === null ? "—" : formatPrice(i.line_total)}</b></td></tr>`,
    )
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:12px 0">
<tr style="text-align:left;font-size:12px;color:#5f6070"><th style="padding:6px 8px">Продукт</th><th style="padding:6px 8px" align="right">Кол.</th><th style="padding:6px 8px" align="right">Ед. цена</th><th style="padding:6px 8px" align="right">Сума</th></tr>
${rows}
<tr><td colspan="3" align="right" style="padding:8px;font-size:14px"><b>Ориентировъчна сума (с ДДС)</b></td><td align="right" style="padding:8px;font-size:16px"><b>${o.total_estimate === null ? "—" : formatPrice(o.total_estimate)}</b></td></tr>
</table>${o.has_on_request ? '<p style="font-size:12px;color:#5f6070">Някои артикули са с цена при запитване и не са включени в сумата.</p>' : ""}`;
}

function delivery(o: Order): string {
  return `<p style="font-size:14px"><b>${e(deliveryLabel[o.delivery_method])}</b>${o.delivery_address ? `: ${e(o.delivery_address)}` : ""}<br>${
    o.delivery_method === "pickup"
      ? `${e(site.store.address)} · ${e(site.store.hours)}`
      : "Цената на доставката се договаря с вас при потвърждение на поръчката."
  }</p>`;
}

/** New order: one e-mail to the shop, one to the customer. Failures are logged, never thrown. */
export async function sendNewOrderEmails(o: Order): Promise<void> {
  const contactEmail = process.env.CONTACT_EMAIL;
  const shop = frame(
    `Нова поръчка ${o.number}`,
    `<p style="font-size:14px"><b>${e(o.contact_name)}</b> (${e(customerTypeLabel[o.customer_type])})<br>
${e(o.contact_phone)} · <a href="mailto:${e(o.contact_email)}">${e(o.contact_email)}</a>
${o.company_name ? `<br>Фирма: ${e(o.company_name)}${o.eik ? `, ЕИК ${e(o.eik)}` : ""}` : ""}</p>
${delivery(o)}${linesTable(o)}
${o.note ? `<p style="font-size:14px;background:#f6f6f7;padding:12px"><b>Бележка:</b> ${e(o.note)}</p>` : ""}
<p><a href="${siteUrl()}/admin/poruchki/${o.id}" style="display:inline-block;background:#F09545;color:#0B1930;padding:10px 16px;font-weight:bold;text-decoration:none">Отвори в админа</a></p>`,
  );
  const customer = frame(
    `Получихме поръчката ви ${o.number}`,
    `<p style="font-size:14px">Здравейте, ${e(o.contact_name)}!</p>
<p style="font-size:14px">Благодарим ви за поръчката. Ще проверим наличността и ще се свържем с вас по телефона или имейла, за да потвърдим цената, получаването и плащането. Онлайн плащане няма.</p>
${delivery(o)}${linesTable(o)}
<p style="font-size:14px">Въпроси: <a href="tel:${e(site.store.phoneHref.replace("tel:", ""))}">${e(site.store.phone)}</a> или отговорете на този имейл.</p>`,
  );
  await Promise.all([
    contactEmail
      ? sendEmail({ to: contactEmail, subject: `Нова поръчка ${o.number} – ${o.contact_name}`, html: shop, replyTo: o.contact_email })
      : Promise.resolve(false),
    sendEmail({ to: o.contact_email, subject: `Поръчка ${o.number} е получена`, html: customer, replyTo: site.store.email }),
  ]);
}

export async function sendStatusEmail(o: Order): Promise<boolean> {
  const html = frame(
    `Поръчка ${o.number}: ${statusLabel[o.status]}`,
    `<p style="font-size:14px">Здравейте, ${e(o.contact_name)}!</p><p style="font-size:14px">${e(statusText[o.status])}</p>
${delivery(o)}${linesTable(o)}
<p style="font-size:14px">Въпроси: ${e(site.store.phone)} или отговорете на този имейл.</p>`,
  );
  return sendEmail({ to: o.contact_email, subject: `Поръчка ${o.number}: ${statusLabel[o.status]}`, html, replyTo: site.store.email });
}
