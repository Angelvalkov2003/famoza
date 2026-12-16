import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/placeholder-page";

export const metadata: Metadata = { title: "Вход" };

export default function LoginPage() {
  return (
    <PlaceholderPage
      eyebrow="Акаунт"
      title="Вход и регистрация"
      text="Регистрацията като частно лице или фирма идва в етап 4. Дотогава можете да поръчвате като гост от количката."
    />
  );
}
