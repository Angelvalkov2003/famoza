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

## Supabase (еднократно)

1. Нов проект в [supabase.com](https://supabase.com) (безплатен план, регион Frankfurt).
2. **SQL Editor** → пуснете `supabase/migrations/0001_catalog.sql`.
3. По желание: пуснете и `supabase/seed.sql` (примерни категории, марки и продукти). Генерира се от `lib/mock` с `node scripts/generate-seed.mts`.
4. **Project Settings → API**: копирайте `Project URL`, `publishable`/`anon` ключа и `service_role` ключа в `.env.local` (и във Vercel → Environment Variables).

`service_role` ключът дава пълен достъп до базата: само на сървъра, никога с префикс `NEXT_PUBLIC_`.

## Структура

| Път | Какво е |
|---|---|
| `app/(site)/` | Публичният сайт: каталог, категории, продукт, количка |
| `app/admin/` | Админ панел (`/admin`, вход с `ADMIN_PASSWORD`) |
| `lib/catalog.ts` | Единственият вход към данните за публичния сайт |
| `lib/admin/` | Сесия, четене и помощни функции за админа |
| `lib/categories.ts` | Функции за безкрайното дърво от категории |
| `supabase/migrations/` | Схема на базата и правила за достъп |

## Проверки

```bash
npm run lint
npm run build
```

Ако `npm run dev` даде грешка за шрифта веднага след `npm run build`, изтрийте папката `.next` и пуснете отново.
