import { Database } from "lucide-react";

/** Shown in the admin while the Supabase keys are empty. */
export function SetupNotice() {
  return (
    <div className="border-l-4 border-accent bg-white p-5">
      <p className="flex items-center gap-2 font-semibold">
        <Database className="size-5 text-accent-ink" aria-hidden="true" /> Базата (Supabase) още не е свързана
      </p>
      <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-ink-muted">
        <li>Създайте проект в supabase.com (безплатен план).</li>
        <li>
          В <strong>SQL Editor</strong> пуснете <code>supabase/migrations/0001_catalog.sql</code>, после по желание{" "}
          <code>supabase/seed.sql</code> (примерните продукти).
        </li>
        <li>
          От <strong>Project Settings → API</strong> копирайте URL адреса и ключовете в <code>.env.local</code> и
          рестартирайте сървъра.
        </li>
      </ol>
      <p className="mt-3 text-sm text-ink-muted">Дотогава сайтът показва примерните данни, а промени не могат да се записват.</p>
    </div>
  );
}
