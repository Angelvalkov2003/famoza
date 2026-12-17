import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Админ", template: "%s | Админ Фамоза" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-full flex-1 flex-col bg-surface">{children}</div>;
}
