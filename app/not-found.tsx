import { PlaceholderPage } from "@/components/placeholder-page";
import { SiteChrome } from "@/components/site-chrome";

// Unmatched URLs render outside the (site) group, so the frame is added here.
export default function NotFound() {
  return (
    <SiteChrome>
      <PlaceholderPage
        eyebrow="Грешка 404"
        title="Страницата не е намерена"
        text="Продуктът или категорията може да са преместени. Потърсете в каталога или изберете категория от менюто."
      />
    </SiteChrome>
  );
}
