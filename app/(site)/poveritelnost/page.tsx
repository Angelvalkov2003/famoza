import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/placeholder-page";

export const metadata: Metadata = { title: "Политика за поверителност" };

export default function PrivacyPage() {
  return (
    <PlaceholderPage
      eyebrow="Информация"
      title="Политика за поверителност"
      text="Текстът ще бъде добавен преди пускането на сайта."
    />
  );
}
