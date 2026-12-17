import type { Metadata } from "next";
import { CartView } from "./cart-view";

export const metadata: Metadata = {
  title: "Количка",
  robots: { index: false },
};

export default function CartPage() {
  return (
    <div className="container-page py-6 lg:py-10">
      <p className="eyebrow">Поръчка</p>
      <h1 className="mt-1 text-2xl font-bold sm:text-3xl">Количка</h1>
      <p className="mt-2 max-w-2xl text-sm text-ink-muted">
        Изпращате поръчка, не плащате онлайн. Ние проверяваме наличността и се свързваме с вас, за да потвърдим
        цената, получаването и плащането.
      </p>
      <div className="mt-8">
        <CartView />
      </div>
    </div>
  );
}
