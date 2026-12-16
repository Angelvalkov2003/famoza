import Link from "next/link";
import { ArrowLeft, Clock, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/logo";
import { site } from "@/lib/site";

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="on-dark mt-16 bg-navy text-white/80">
      <div className="container-page grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <div className="text-white">
            <Logo />
          </div>
          <p className="text-sm">
            Покривни материали и аксесоари от склада на {site.legalName} в София. Поръчвате онлайн, а ние се свързваме с
            вас за потвърждение.
          </p>
          <a
            href={site.mainSiteUrl}
            className="inline-flex items-center gap-2 text-sm font-semibold text-accent hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden="true" /> Към famoza-bg.com
          </a>
        </div>

        <div>
          <p className="eyebrow">Магазин и склад</p>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
              <a href={site.store.mapsUrl} className="hover:text-white" target="_blank" rel="noopener noreferrer">
                {site.store.address}
                <span className="sr-only"> (отваря Google Maps в нов прозорец)</span>
              </a>
            </li>
            <li className="flex gap-3">
              <Clock className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
              {site.store.hours}
            </li>
          </ul>
        </div>

        <div>
          <p className="eyebrow">Поръчки и въпроси</p>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex gap-3">
              <Phone className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
              <a href={site.store.phoneHref} className="font-semibold text-white hover:underline">
                {site.store.phone}
              </a>
            </li>
            <li className="flex gap-3">
              <Mail className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
              <a href={`mailto:${site.store.email}`} className="hover:text-white">
                {site.store.email}
              </a>
            </li>
            {site.otherPhones.map((p) => (
              <li key={p.href} className="text-white/60">
                {p.label}:{" "}
                <a href={p.href} className="whitespace-nowrap hover:text-white">
                  {p.phone}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="eyebrow">Информация</p>
          <ul className="mt-4 space-y-3 text-sm">
            <li>
              <Link href="/usloviya" className="hover:text-white">
                Условия: доставка, плащане, за фирми
              </Link>
            </li>
            <li>
              <Link href="/poveritelnost" className="hover:text-white">
                Политика за поверителност
              </Link>
            </li>
            <li>
              <Link href="/vhod" className="hover:text-white">
                Вход и регистрация
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="container-page py-5 text-xs text-white/55">
          © {year} {site.legalName}. Всички права запазени. Сайтът е каталог: плащането и доставката се уговарят
          след потвърждение на поръчката.
        </p>
      </div>
    </footer>
  );
}
