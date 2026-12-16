import Link from "next/link";
import { ArrowLeft } from "lucide-react";

/** Temporary page for routes planned in later stages, so header and footer links never 404. */
export function PlaceholderPage({ eyebrow, title, text }: { eyebrow: string; title: string; text: string }) {
  return (
    <div className="container-page py-12 lg:py-20">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{title}</h1>
      <p className="mt-3 max-w-xl text-ink-muted">{text}</p>
      <Link href="/" className="btn-outline mt-8">
        <ArrowLeft className="size-4" aria-hidden="true" /> Към каталога
      </Link>
    </div>
  );
}
