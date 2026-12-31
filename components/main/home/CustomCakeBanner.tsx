"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

export function CustomCakeBanner() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";

  return (
    <section className="w-full bg-brand-cream px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-brand-forest px-6 py-12 text-center sm:px-12 lg:py-16 lg:text-start">
        <img
          src="/brand/apple-tart-mark.png"
          alt=""
          className="pointer-events-none absolute -bottom-12 -end-8 w-56 rotate-[-10deg] opacity-25 lg:-bottom-20 lg:end-12 lg:w-96 lg:opacity-60"
        />
        <div className="relative flex flex-col items-center lg:items-start">
          <p className="font-script text-3xl text-brand-gold">
            {isArabic ? "فكرتك، خَبزنا" : "Your idea, our oven"}
          </p>
          <h2 className="mt-2 max-w-xl text-balance font-serif text-3xl font-bold leading-tight text-white sm:text-4xl">
            {isArabic ? "لنجعل كل مناسبة مميزة" : "Make every occasion special"}
          </h2>
          <p className="mt-4 max-w-md text-base leading-7 text-white/85">
            {isArabic
              ? "كيك حسب الطلب لأعياد الميلاد والأعراس والمناسبات."
              : "Custom cakes for birthdays, weddings, anniversaries and more."}
          </p>
          <Link
            href="/contact"
            className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-brand-gold px-7 font-bold text-brand-forest transition-colors hover:bg-brand-gold-light"
          >
            {isArabic ? "اطلب كيك خاص" : "Order a custom cake"}
            <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
          </Link>
        </div>
      </div>
    </section>
  );
}
