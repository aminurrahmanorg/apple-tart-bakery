"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { useCategories } from "@/hooks/useShopData";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

const CARD = "group w-[44%] shrink-0 snap-start overflow-hidden rounded-2xl bg-white shadow-[0_10px_28px_rgba(1,50,31,0.08)] transition-transform hover:-translate-y-1 sm:w-48 lg:w-auto lg:min-w-0 lg:max-w-[200px] lg:flex-1";

export function CategoryShowcase() {
  const { data: categories = [] } = useCategories();
  const { lang } = useLanguage();
  const isArabic = lang === "ar";

  if (categories.length === 0) return null;

  return (
    <section className="w-full bg-brand-cream px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl snap-x gap-4 overflow-x-auto pb-4 no-scrollbar scrollbar-none lg:justify-center lg:overflow-visible">
        {categories.slice(0, 6).map((category) => (
          <Link key={category.id} href={`/shop?category=${category.slug}`} className={CARD}>
            <div className="aspect-square overflow-hidden bg-brand-cream-soft">
              <img src={category.image || "/placeholder.png"} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
            </div>
            <p className="truncate px-3 py-3 text-center font-serif text-base font-bold text-brand-forest">{category.name}</p>
          </Link>
        ))}
        <Link href="/contact" className={CARD}>
          <div className="flex aspect-square flex-col items-center justify-center gap-3 bg-brand-forest p-4 text-center">
            <img src="/brand/apple-tart-mark.png" alt="" className="w-20" />
            <span className="font-script text-2xl leading-none text-brand-gold">
              {isArabic ? "فكرتك، خَبزنا" : "Your idea, our oven"}
            </span>
          </div>
          <p className="flex items-center justify-center gap-1.5 px-3 py-3 font-serif text-base font-bold text-brand-forest">
            {isArabic ? "طلب خاص" : "Custom order"}
            <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
          </p>
        </Link>
      </div>
    </section>
  );
}
