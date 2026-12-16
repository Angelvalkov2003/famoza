import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/placeholder-page";

export const metadata: Metadata = { title: "Условия" };

export default function TermsPage() {
  return (
    <PlaceholderPage
      eyebrow="Информация"
      title="Условия: доставка, плащане, за фирми"
      text="Текстът ще бъде добавен, след като получим условията от магазина."
    />
  );
}
