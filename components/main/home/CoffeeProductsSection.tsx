"use client";

import { useCategories, useProducts } from "@/hooks/useShopData";
import { useLanguage } from "@/contexts/LanguageContext";
import { ArrowRight, ChevronLeft, ChevronRight, Coffee } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";

const MAX_HOME_PRODUCTS = 16;

export function CoffeeProductsSection() {
  const { lang } = useLanguage();
  const { t, formatCurrency } = useSiteSettings();
  const { data: products = [], isLoading: productsLoading } = useProducts();
  const { data: categories = [], isLoading: categoriesLoading } = useCategories();

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [cardsVisible, setCardsVisible] = useState(false);
  const [translatedNames, setTranslatedNames] = useState<Record<string, string>>({});
  const translationRequests = useRef(new Set<string>());

  useEffect(() => {
    if (productsLoading) return;
    const el = gridRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setCardsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [productsLoading, products.length, selectedCategoryId]);

  // Filter products by selected category
  const filteredProducts = useMemo(() => {
    if (selectedCategoryId === "all") return products;
    return products.filter(
      (product) =>
        product.category_id === selectedCategoryId ||
        product.category?.id === selectedCategoryId
    );
  }, [products, selectedCategoryId]);

  const visibleProducts = useMemo(() => {
    return filteredProducts.slice(0, MAX_HOME_PRODUCTS);
  }, [filteredProducts]);

  useEffect(() => {
    if (lang !== "ar") return;

    visibleProducts.forEach((product) => {
      if (product.name_ar || translatedNames[product.id] || translationRequests.current.has(product.id)) {
        return;
      }

      translationRequests.current.add(product.id);
      void fetch(`/api/translate-product-name?text=${encodeURIComponent(product.name)}`)
        .then(async (response) => {
          if (response.status === 502) return null;
          if (!response.ok) {
            throw new Error(`Product name translation failed (${response.status})`);
          }
          return (await response.json()) as { translated?: string };
        })
        .then((result) => {
          const translated = result?.translated?.trim();
          if (translated) {
            setTranslatedNames((previous) => ({
              ...previous,
              [product.id]: translated,
            }));
          }
        })
        .catch((error: unknown) => {
          console.error(`Unable to translate product ${product.id} to Arabic.`, error);
        });
    });
  }, [lang, translatedNames, visibleProducts]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    products.forEach((product) => {
      const categoryId = product.category_id || product.category?.id;
      if (categoryId) {
        counts.set(categoryId, (counts.get(categoryId) || 0) + 1);
      }
    });
    return counts;
  }, [products]);

  const scrollRow = (direction: number) => {
    const row = gridRef.current;
    row?.scrollBy({ left: direction * row.clientWidth * 0.8, behavior: "smooth" });
  };

  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategoryId(categoryId);
  };

  return (
    <section className="w-full overflow-hidden bg-brand-cream py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-serif text-3xl font-bold text-brand-forest sm:text-4xl md:text-5xl">
            {t("coffee.products.title")}
          </h2>
          <p className="mt-3 text-sm leading-7 text-brand-muted sm:text-base">
            {t("coffee.products.description")}
          </p>
        </div>

        <div
          aria-label={t("coffee.products.filterLabel")}
          className="mt-7 overflow-x-auto no-scrollbar scrollbar-none"
          role="group"
        >
          <div className="mx-auto flex w-max gap-7 px-1 sm:gap-10">
            {[{ id: "all", name: t("coffee.products.all") }, ...(categoriesLoading ? [] : categories)].map((category) => {
              const isActive = selectedCategoryId === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handleCategoryChange(category.id)}
                  className={`whitespace-nowrap border-b-[3px] pb-2 text-sm font-bold transition-colors sm:text-base ${
                    isActive
                      ? "border-brand-gold text-brand-forest"
                      : "border-transparent text-brand-muted hover:text-brand-forest"
                  }`}
                >
                  {category.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mb-4 mt-6 flex min-h-10 items-center justify-between gap-4">
          <p aria-live="polite" className="text-sm text-brand-muted">
            {productsLoading
              ? t("coffee.products.loading")
              : `${filteredProducts.length} ${t(filteredProducts.length === 1 ? "coffee.products.item" : "coffee.products.items")}`}
          </p>
          <div dir="ltr" className="flex gap-2">
            {[-1, 1].map((direction) => (
              <button
                key={direction}
                type="button"
                onClick={() => scrollRow(direction)}
                aria-label={direction < 0 ? "Scroll left" : "Scroll right"}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-forest/25 text-brand-forest transition-colors hover:bg-brand-forest hover:text-brand-gold"
              >
                {direction < 0 ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
              </button>
            ))}
          </div>
        </div>

        {productsLoading ? (
          <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 no-scrollbar scrollbar-none sm:gap-6">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="w-[68%] shrink-0 snap-start sm:w-[calc((100%-3rem)/3)] lg:w-[calc((100%-4.5rem)/4)]">
                <div className="aspect-[3/4] animate-pulse rounded-b-2xl rounded-t-full bg-brand-forest/5" />
                <div className="mx-auto mt-4 h-4 w-2/3 animate-pulse rounded bg-brand-forest/5" />
                <div className="mx-auto mt-3 h-4 w-1/3 animate-pulse rounded bg-brand-forest/5" />
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="rounded-3xl border border-brand-forest/10 bg-white/70 px-6 py-16 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-cream text-brand-forest">
              <Coffee className="h-6 w-6" />
            </span>
            <h3 className="mt-5 text-lg font-bold text-brand-forest">
              {t("coffee.products.emptyTitle")}
            </h3>
            <p className="mt-2 text-sm text-brand-muted">
              {t("coffee.products.emptyDescription")}
            </p>
          </div>
        ) : (
          <div>
            <div
              key={selectedCategoryId}
              ref={gridRef}
              className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 no-scrollbar scrollbar-none sm:gap-6"
            >
              {visibleProducts.map((product, index) => {
                const imageUrl =
                  (Array.isArray(product.images) && product.images[0]) ||
                  "/placeholder.png";
                const salePrice = product.sale_price;
                const isOnSale =
                  salePrice !== null && salePrice < product.price;
                const displayPrice = isOnSale ? salePrice : product.price;
                const productName =
                  (lang === "ar" &&
                  (translatedNames[product.id] || product.name_ar)
                    ? translatedNames[product.id] || product.name_ar
                    : product.name) || "";
                return (
                  <Link
                    key={product.id}
                    href={`/products/${product.slug || product.id}`}
                    aria-label={`${t("coffee.products.viewDetails")} ${productName}`}
                    style={{ transitionDelay: `${Math.min(index, 7) * 50}ms` }}
                    className={`group flex w-[68%] shrink-0 snap-start sm:w-[calc((100%-3rem)/3)] lg:w-[calc((100%-4.5rem)/4)] cursor-pointer flex-col text-center transition-all duration-500 focus-visible:outline-none ${
                      cardsVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
                    }`}
                  >
                    <div className="relative aspect-[3/4] w-full overflow-hidden rounded-b-2xl rounded-t-full bg-brand-cream-soft ring-brand-gold group-focus-visible:ring-4">
                      <img
                        src={imageUrl}
                        alt={productName}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      {(product.is_new || product.is_best_seller || isOnSale) && (
                        <span className="absolute left-3 top-[30%] rounded-full bg-brand-gold px-3 py-1 text-xs font-bold text-brand-forest shadow-sm">
                          {t(isOnSale ? "coffee.products.offer" : product.is_new ? "coffee.products.new" : "coffee.products.favorite")}
                        </span>
                      )}
                      <span className="absolute inset-x-3 bottom-3 rounded-full bg-brand-forest py-2.5 text-sm font-bold text-brand-gold transition-all duration-300 md:translate-y-3 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-visible:translate-y-0 md:group-focus-visible:opacity-100">
                        {t("coffee.products.quickView")}
                      </span>
                    </div>

                    {product.category?.name && (
                      <span className="mt-3 text-xs text-brand-muted">{product.category.name}</span>
                    )}
                    <h3 title={productName} className="mt-1 line-clamp-2 font-serif text-base font-bold leading-snug text-brand-forest">
                      {productName}
                    </h3>
                    <div className="mt-1.5 flex items-baseline justify-center gap-2">
                      <span className="text-base font-extrabold text-brand-forest">{formatCurrency(displayPrice)}</span>
                      {isOnSale && (
                        <span className="text-sm text-brand-muted line-through">{formatCurrency(product.price)}</span>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>

            {filteredProducts.length > visibleProducts.length && (
              <p className="mt-5 text-center text-xs text-brand-muted">
                {t("coffee.products.showing")
                  .replace("{{visible}}", String(visibleProducts.length))
                  .replace("{{total}}", String(filteredProducts.length))}
              </p>
            )}

            <div className="mt-10 flex justify-center">
              <Link
                href="/shop"
                className="group inline-flex items-center gap-2.5 rounded-full bg-brand-forest px-7 py-3.5 text-sm font-semibold text-brand-gold shadow-lg shadow-brand-forest/15 transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-forest-soft hover:shadow-xl active:scale-95"
              >
                <span>{t("coffee.products.viewAll")}</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
