import { SiteHeader } from "@/components/header/site-header";
import { SiteFooter } from "@/components/site-footer";

/** Public site frame: skip link, header with categories, footer. */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:bg-accent focus:px-4 focus:py-2 focus:font-semibold focus:text-navy"
      >
        Към съдържанието
      </a>
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
