import type { Metadata, Viewport } from "next";
import { Montserrat } from "next/font/google";
import { site } from "@/lib/site";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: `Каталог покривни материали | ${site.companyName}`,
    template: `%s | ${site.companyName}`,
  },
  description:
    "Онлайн каталог на покривни материали: керемиди, ламарина, хидроизолации, VELUX, улуци. Поръчка онлайн, вземане от склада в София или доставка.",
};

export const viewport: Viewport = {
  themeColor: "#0b1930",
};

// Root layout: document shell only. The public site lives in app/(site), the admin in app/admin.
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bg" className={`${montserrat.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans text-[15px] leading-relaxed">{children}</body>
    </html>
  );
}
