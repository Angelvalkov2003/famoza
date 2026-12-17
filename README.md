# Famoza – онлайн каталог

Каталог с поръчки за Фамоза-7 ЕООД. Next.js 16 + Supabase + Cloudinary, хостинг във Vercel.
Цялото задание е в [PLAN.md](PLAN.md).

## Пускане локално

```bash
npm install
cp .env.example .env.local   # попълнете стойностите
npm run dev                  # http://localhost:3000, админ: http://localhost:3000/admin
```

Без ключове за Supabase сайтът показва примерните данни от `lib/mock/`, а админът показва какво да се настрои.

## Supabase

Базата е описана в **един файл**: `supabase/schema.sql`. Няма миграции.
Файлът първо **изтрива** всички таблици на проекта и после ги създава наново. ⚠ Пускането му изтрива каталога и поръчките. Акаунтите за вход остават, а профилите им се възстановяват.

1. Нов проект в [supabase.com](https://supabase.com) (безплатен план, регион Frankfurt).
2. **SQL Editor** → пуснете `supabase/schema.sql`.
3. По желание: пуснете и `supabase/seed.sql` (примерни категории, марки и продукти). Генерира се от `lib/mock` с `node scripts/generate-seed.mts`.
4. **Project Settings → API**: копирайте `Project URL`, `publishable`/`anon` ключа и `service_role` ключа в `.env.local` (и във Vercel → Environment Variables).
5. **Authentication → Sign In / Providers → Email**: изключете **Confirm email** (клиентите влизат веднага след регистрация).
6. **Authentication → URL Configuration**:
   - Site URL: адресът на сайта (локално `http://localhost:3000`);
   - Redirect URLs: `http://localhost:3000/auth/callback` и `https://<вашият-сайт>/auth/callback`.

При промяна на схемата се променя само `schema.sql` и се пуска наново.

`service_role` ключът дава пълен достъп до базата: само на сървъра, никога с префикс `NEXT_PUBLIC_`.

## Имейли (Resend)

- Поръчките пращат имейл до `CONTACT_EMAIL` и до клиента.
- Докато в Resend няма потвърден домейн, Resend доставя само до имейла на собственика на акаунта. Имейлите до клиентите тогава не тръгват, но поръчката се записва.
- След потвърждаване на домейна задайте `EMAIL_FROM`, например `Фамоза <poruchki@famoza-bg.com>`.
- За имейлите „Забравена парола“ в продукция: Supabase → Authentication → SMTP с `smtp.resend.com`.

## Структура

| Път | Какво е |
|---|---|
| `app/(site)/` | Публичният сайт: каталог, категории, продукт, количка, вход, регистрация, профил |
| `app/admin/` | Админ панел (`/admin`, вход с `ADMIN_PASSWORD`) |
| `lib/catalog.ts` | Единственият вход към данните за публичния сайт |
| `lib/admin/` | Сесия, четене и помощни функции за админа |
| `lib/categories.ts` | Функции за безкрайното дърво от категории |
| `supabase/schema.sql` | Цялата база и правилата за достъп (трие и създава наново) |
| `lib/pricing.ts` | Единственото място, което решава цената на ред в поръчката |

## Проверки

```bash
npm run lint
npm run build
```

Ако `npm run dev` даде грешка за шрифта веднага след `npm run build`, изтрийте папката `.next` и пуснете отново.
