// Small helpers for reading admin forms and turning database errors into Bulgarian messages.

export type FormState = { error: string | null; ok?: string | null };

export const str = (fd: FormData, key: string): string => String(fd.get(key) ?? "").trim();

export const optStr = (fd: FormData, key: string): string | null => str(fd, key) || null;

/** Accepts "12,50" and "12.50". Empty → null. Invalid → NaN (caller reports it). */
export function optPrice(fd: FormData, key: string): number | null {
  const raw = str(fd, key).replace(/\s/g, "").replace(",", ".");
  if (!raw) return null;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : Number.NaN;
}

export const bool = (fd: FormData, key: string): boolean => fd.get(key) === "on" || fd.get(key) === "true";

export function dbErrorMessage(error: { code?: string; message: string; details?: string | null }): string {
  if (error.code === "23505") {
    if (/sku/.test(error.message + error.details)) return "Вече има продукт с този артикулен номер.";
    return "Вече има запис с този адрес (slug). Сменете го.";
  }
  if (error.code === "23503") return "Записът се използва от други данни и не може да се изтрие.";
  if (error.code === "23514") return "Някое поле е с невалидна стойност (проверете цени, slug и мерна единица).";
  if (error.message.includes("category_cycle")) {
    return "Категорията не може да е подкатегория на себе си или на своя подкатегория.";
  }
  return `Грешка в базата: ${error.message}`;
}
