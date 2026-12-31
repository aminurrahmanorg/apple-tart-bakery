"use client";

import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { useSliderSlides } from "@/hooks/useShopData";
import { ArrowRight, ChevronLeft, ChevronRight, Heart, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useCallback, useEffect, useRef, useState } from "react";

import { SliderSlide } from "@/hooks/useShopData";

export function HeroSlider({ initialSlides }: { initialSlides?: SliderSlide[] }) {
  const {
    data: slides = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useSliderSlides(true, initialSlides);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isStuck, setIsStuck] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const [arabicCopy, setArabicCopy] = useState<Record<string, string>>({});
  const translationRequests = useRef(new Set<string>());
  const { lang } = useLanguage();
  const isArabic = lang === "ar";

  useEffect(() => {
    if (!isArabic) return;

    slides.forEach((slide) => {
      const fields = [
        ["heading", slide.heading],
        ["text", slide.text],
        ["cta_text", slide.cta_text],
      ] as const;

      fields.forEach(([field, value]) => {
        const text = value?.trim();
        if (!text || /[\u0600-\u06ff]/u.test(text)) return;

        const key = `${slide.id}:${field}:${text}`;
        if (arabicCopy[key] || translationRequests.current.has(key)) return;

        translationRequests.current.add(key);
        void fetch(
          `/api/translate-product-name?text=${encodeURIComponent(text)}`,
        )
          .then(async (response) => {
            if (response.status === 502) return null;
            if (!response.ok) {
              throw new Error(`Slider translation failed (${response.status})`);
            }
            return (await response.json()) as { translated?: string };
          })
          .then((result) => {
            const translated = result?.translated?.trim();
            if (translated) {
              setArabicCopy((previous) => ({ ...previous, [key]: translated }));
            }
          })
          .catch((error: unknown) => {
            console.error(
              `Unable to translate slider ${slide.id} ${field} to Arabic.`,
              error,
            );
          })
          .finally(() => {
            translationRequests.current.delete(key);
          });
      });
    });
  }, [arabicCopy, isArabic, slides]);

  const nextSlide = useCallback(() => {
    if (slides.length === 0) return;
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    if (slides.length === 0) return;
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  // Swipe handlers
  const minSwipeDistance = 50;

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe) {
      nextSlide();
    } else if (isRightSwipe) {
      prevSlide();
    }
  };

  useEffect(() => {
    if (!(isLoading || isFetching)) {
      // eslint-disable-next-line react-hooks/exhaustive-deps
      setIsStuck(false);
      return;
    }
    const t = window.setTimeout(() => setIsStuck(true), 10000);
    return () => window.clearTimeout(t);
  }, [isLoading, isFetching]);

  useEffect(() => {
    if (slides.length === 0) return;
    const timer = setInterval(nextSlide, 7000);
    return () => clearInterval(timer);
  }, [nextSlide, slides.length]);

  if (isError) {
    return (
      <section className="relative flex min-h-[520px] w-full items-center justify-center overflow-hidden bg-brand-cream px-6 text-center text-brand-forest">
        <div className="flex flex-col items-center gap-4">
          <p className="font-medium text-brand-muted">
            Couldn&apos;t load the slider.{" "}
            {error instanceof Error ? error.message : ""}
          </p>
          <Button className="rounded-full bg-[#fdc24f] px-6 text-[#01321f] hover:bg-[#ffd274]" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      </section>
    );
  }

  if (isLoading || isFetching) {
    return (
      <section className="w-full bg-brand-cream">
        <div className="relative aspect-[5/3] w-full overflow-hidden lg:aspect-auto lg:h-[600px]">
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-brand-forest/15 border-t-brand-forest" />
            {isStuck && (
              <Button className="rounded-full bg-[#fdc24f] px-6 text-[#01321f] hover:bg-[#ffd274]" onClick={() => refetch()}>
                Loading too long — Retry
              </Button>
            )}
          </div>
        </div>
      </section>
    );
  }

  if (slides.length === 0) {
    return (
      <section className="relative flex min-h-[520px] w-full items-center justify-center overflow-hidden bg-brand-cream px-6 text-center text-brand-forest">
        <div className="flex flex-col items-center gap-4">
          <Sparkles className="h-8 w-8 text-[#fdc24f]" />
          <p className="font-medium text-brand-muted">Something fresh is in the oven.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full">
      <div
        className="relative w-full overflow-hidden bg-brand-cream"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className="grid">
        {slides.map((slide, index) => {
          const isActive = index === currentSlide;
          const headingText = slide.heading?.trim() || "";
          const descriptionText = slide.text?.trim() || "";
          const ctaSource =
            slide.cta_text?.trim() || (isArabic ? "اكتشف القائمة" : "Discover the Menu");
          const headingKey = `${slide.id}:heading:${headingText}`;
          const descriptionKey = `${slide.id}:text:${descriptionText}`;
          const ctaKey = `${slide.id}:cta_text:${slide.cta_text?.trim() || ""}`;
          const heading =
            isArabic && !/[\u0600-\u06ff]/u.test(headingText)
              ? arabicCopy[headingKey] || headingText
              : headingText;
          const description =
            isArabic && !/[\u0600-\u06ff]/u.test(descriptionText)
              ? arabicCopy[descriptionKey] || descriptionText
              : descriptionText;
          const ctaText =
            isArabic && slide.cta_text?.trim() && !/[\u0600-\u06ff]/u.test(ctaSource)
              ? arabicCopy[ctaKey] || ctaSource
              : ctaSource;
          const ctaTarget = slide.cta_link?.trim() || "/menu";

          // no heading, text or button: the uploaded picture is the whole banner
          const isBanner = !headingText && !descriptionText && !slide.cta_text?.trim();

          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              inert={!isActive}
              dir={isArabic ? "rtl" : "ltr"}
              className={`col-start-1 row-start-1 flex flex-col transition-opacity duration-700 ease-in-out lg:block lg:min-h-[600px] ${
                isActive ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0"
              }`}
            >
              {/* mobile: rounded banner card; desktop: full-bleed half (or full width for image banners) */}
              <div className={`relative mx-4 my-3 aspect-[5/3] overflow-hidden rounded-2xl shadow-lg lg:m-0 lg:aspect-auto lg:rounded-none lg:shadow-none ${isBanner ? "lg:h-[600px] lg:w-full" : "lg:absolute lg:inset-y-0 lg:end-0 lg:h-full lg:w-[62%]"}`}>
                <Image
                  src={slide.image}
                  alt={heading || "Apple Tart bakery"}
                  fill
                  priority={index === 0}
                  fetchPriority={index === 0 ? "high" : "low"}
                  className="object-cover"
                  sizes={isBanner ? "100vw" : "(max-width: 1024px) 100vw, 62vw"}
                />
                {isBanner ? (
                  <Link href={ctaTarget} aria-label={isArabic ? "عرض العرض" : "View offer"} className="absolute inset-0" />
                ) : (
                  <>
                <div className="absolute inset-0 flex items-center bg-gradient-to-r from-brand-forest via-brand-forest/70 to-transparent rtl:bg-gradient-to-l lg:hidden">
                  <div className="flex w-[62%] flex-col items-start gap-1.5 ps-4 pb-3 text-start">
                    {heading && <h2 className="line-clamp-2 font-serif text-2xl font-bold leading-tight text-white sm:text-4xl">{heading}</h2>}
                    {description && <p className="line-clamp-2 text-xs leading-5 text-white/90 sm:text-base">{description}</p>}
                    <Link href={ctaTarget} className="mt-1 inline-flex min-h-9 items-center gap-2 rounded-full bg-brand-gold px-4 text-sm font-bold text-brand-forest">
                      {slide.cta_text?.trim() ? ctaText : isArabic ? "اطلب الآن" : "Order now"}
                      <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
                    </Link>
                  </div>
                </div>
                <div className="hidden lg:block">
                <div className="absolute inset-0 bg-gradient-to-t from-brand-cream via-transparent to-transparent lg:bg-gradient-to-r lg:from-brand-cream lg:via-brand-cream/25 lg:via-30% lg:to-transparent lg:to-60% lg:rtl:bg-gradient-to-l" />
                <div className="absolute bottom-4 end-4 flex h-28 w-28 rotate-[-8deg] flex-col items-center justify-center rounded-full bg-brand-cream/95 p-3 text-center shadow-xl sm:h-32 sm:w-32 lg:bottom-20 lg:end-10 lg:h-40 lg:w-40">
                  <span className="font-script text-2xl leading-[1.05] text-brand-forest lg:text-3xl">
                    {isArabic ? "كيك لكل مناسبة" : "Cakes for every occasion"}
                  </span>
                  <Heart className="mt-1 h-4 w-4 text-brand-gold-dark" />
                </div>
                <p className="absolute end-8 top-6 hidden max-w-[130px] rotate-[-8deg] text-center font-script text-4xl leading-none text-white [text-shadow:0_2px_14px_rgba(0,0,0,0.55)] lg:block">
                  {isArabic ? "خَبز طيب، مزاج طيب" : "Good food brings good mood"}
                </p>
                </div>
                  </>
                )}
              </div>

              {!isBanner && (
              <div className="container-shop pointer-events-none relative z-10 hidden lg:flex lg:min-h-[600px] lg:items-center">
                <div className="pointer-events-auto flex w-full flex-col items-center pb-8 pt-2 text-center lg:w-[46%] lg:items-start lg:py-16 lg:text-start">
                  <p className="mb-4 flex items-center gap-3 text-sm font-bold text-brand-gold-dark">
                    <span className="h-0.5 w-8 bg-brand-gold" />
                    {isArabic ? "سعادة طازجة من الفرن" : "Freshly baked happiness"}
                  </p>
                  {heading && (
                    <h1 className="text-balance font-serif text-4xl font-bold leading-[1.15] text-brand-forest sm:text-5xl lg:text-[58px]">
                      {heading}
                    </h1>
                  )}
                  {description && (
                    <p className="mt-5 max-w-md text-base leading-8 text-brand-forest/80">{description}</p>
                  )}
                  <div className="mt-7 flex flex-wrap justify-center gap-3 lg:justify-start">
                    <Link href={ctaTarget} className="inline-flex min-h-[50px] items-center gap-2 rounded-full bg-brand-forest px-7 text-base font-bold text-brand-gold shadow-[0_14px_30px_rgba(1,50,31,0.22)] transition-colors hover:bg-brand-forest-soft">
                      {ctaText}
                      <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
                    </Link>
                    <Link href="/checkout" className="inline-flex min-h-[50px] items-center rounded-full border-2 border-brand-forest/25 bg-white/60 px-7 text-base font-bold text-brand-forest transition-colors hover:border-brand-forest">
                      {isArabic ? "اطلب الآن" : "Order now"}
                    </Link>
                  </div>
                </div>
              </div>
              )}
            </div>
          );
        })}
        </div>

        {slides.length > 1 && (
          <div dir="ltr" className="pointer-events-none absolute inset-x-0 bottom-5 z-30 flex items-center justify-center gap-4 lg:bottom-4 [&_button]:pointer-events-auto">
            <button type="button" onClick={prevSlide} aria-label="Previous Slide" className="hidden lg:flex h-10 w-10 items-center justify-center rounded-full border border-brand-forest/25 text-brand-forest transition-colors hover:bg-brand-forest hover:text-brand-gold">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2">
              {slides.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setCurrentSlide(index)}
                  className={`h-2 rounded-full transition-all duration-300 ${index === currentSlide ? "w-6 bg-brand-gold lg:w-8 lg:bg-brand-forest" : "w-2 bg-white/80 lg:bg-brand-forest/25 lg:hover:bg-brand-forest/50"}`}
                  aria-label={`Go to slide ${index + 1}`}
                  aria-current={index === currentSlide ? "true" : undefined}
                />
              ))}
            </div>
            <button type="button" onClick={nextSlide} aria-label="Next Slide" className="hidden lg:flex h-10 w-10 items-center justify-center rounded-full border border-brand-forest/25 text-brand-forest transition-colors hover:bg-brand-forest hover:text-brand-gold">
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
