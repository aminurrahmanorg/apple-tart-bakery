"use client";

import { ProductCard } from "@/components/main/products/ProductCard";
import { useLanguage } from "@/contexts/LanguageContext";
import { useProducts } from "@/hooks/useShopData";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

const COPY = {
  bestsellers: {
    en: ["Best sellers", "The bakes our customers come back for."],
    ar: ["الأكثر مبيعاً", "المخبوزات التي يعود إليها عملاؤنا."],
  },
  new: {
    en: ["New arrivals", "Just added to our counter."],
    ar: ["وصل حديثاً", "أضيفت حديثاً إلى قائمتنا."],
  },
};

export function ProductShowcase({ type }: { type: "bestsellers" | "new" }) {
  const { data: products = [] } = useProducts();
  const { lang } = useLanguage();
  const isArabic = lang === "ar";

  if (products.length === 0) return null;

  // marked products first, then the rest, so the rows are never half empty
  const isMarked = (p: (typeof products)[number]) =>
    type === "new" ? p.is_new : p.is_best_seller;
  const picks = [
    ...products.filter(isMarked),
    ...products.filter((p) => !isMarked(p)),
  ].slice(0, 10);
  const [title, subtitle] = COPY[type][isArabic ? "ar" : "en"];

  return (
    <section className={`w-full px-4 py-10 sm:px-6 lg:px-8 lg:py-14 ${type === "new" ? "bg-white" : "bg-brand-cream"}`}>
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex items-end justify-between gap-4 border-b border-brand-forest/10 pb-4">
          <div>
            <h2 className="font-serif text-2xl font-bold text-brand-forest sm:text-4xl">{title}</h2>
            <p className="mt-1 text-sm text-brand-muted sm:text-base">{subtitle}</p>
          </div>
          <Link
            href={`/menu?filter=${type}`}
            className="flex shrink-0 items-center gap-2 rounded-full border border-brand-forest/20 px-4 py-2 text-sm font-bold text-brand-forest transition-colors hover:bg-brand-forest hover:text-brand-gold"
          >
            {isArabic ? "عرض الكل" : "View all"}
            <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {picks.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
