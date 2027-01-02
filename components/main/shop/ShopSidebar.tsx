import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import type { Category } from "@/hooks/useShopData";
import { Check, RotateCcw, SlidersHorizontal, Tag } from "lucide-react";
import Image from "next/image";

interface ShopSidebarProps {
  minPrice: string;
  maxPrice: string;
  setMinPrice: (val: string) => void;
  setMaxPrice: (val: string) => void;
  categories: Category[];
  categoryCounts: Record<string, number>;
  selectedCategory: string;
  setSelectedCategory: (val: string) => void;
  inStockOnly: boolean;
  setInStockOnly: (val: boolean) => void;
  activeFiltersCount: number;
  handleClearAllFilters: () => void;
  onItemClick?: () => void;
  priceLimit: number;
  totalProductsCount?: number;
}

export function ShopSidebar({
  minPrice,
  maxPrice,
  setMinPrice,
  setMaxPrice,
  categories,
  categoryCounts,
  selectedCategory,
  setSelectedCategory,
  inStockOnly,
  setInStockOnly,
  activeFiltersCount,
  handleClearAllFilters,
  onItemClick,
  priceLimit,
  totalProductsCount,
}: ShopSidebarProps) {
  const { t, formatCurrency } = useSiteSettings();

  const selectedSlugs =
    selectedCategory && selectedCategory !== "all"
      ? selectedCategory.split(",").filter(Boolean)
      : [];

  const totalCountFromMap = Object.values(categoryCounts).reduce(
    (sum, count) => sum + count,
    0,
  );
  const allItemsCount = totalProductsCount || totalCountFromMap || 0;

  return (
    <div className="space-y-6">
      {/* Categories with Small Thumbnails */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 font-serif text-sm font-bold text-brand-forest">
            <Tag className="h-4 w-4 text-brand-gold-dark" />
            <span>{t("shop.categories")}</span>
          </h3>
          {selectedSlugs.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
                onItemClick?.();
              }}
              className="inline-flex items-center gap-1 rounded-full bg-brand-cream px-2.5 py-1 text-[11px] font-semibold text-brand-forest transition-colors hover:bg-brand-gold/40"
            >
              <RotateCcw className="h-3 w-3" />
              {t("shop.reset")}
            </button>
          )}
        </div>

        <div className="max-h-[360px] space-y-1.5 overflow-y-auto pe-1 scrollbar-none">
          {/* All Collection Row */}
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("all");
              onItemClick?.();
            }}
            className={`flex w-full items-center gap-3 rounded-2xl px-2.5 py-2 text-start transition-all ${
              selectedSlugs.length === 0
                ? "bg-brand-forest text-white shadow-sm"
                : "text-brand-forest hover:bg-brand-cream"
            }`}
          >
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-xl border p-1 ${
                selectedSlugs.length === 0
                  ? "border-brand-gold/40 bg-brand-forest-soft"
                  : "border-brand-forest/10 bg-brand-forest"
              }`}
            >
              <Image
                src="/brand/apple-tart-mark.png"
                alt=""
                width={24}
                height={24}
                className="h-full w-full object-contain"
              />
            </span>
            <span className="flex-1 truncate text-[13px] font-bold">
              {t("shop.allCollection")}
            </span>
            {allItemsCount > 0 && (
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  selectedSlugs.length === 0
                    ? "bg-brand-gold text-brand-forest"
                    : "bg-brand-cream text-brand-muted"
                }`}
              >
                {allItemsCount}
              </span>
            )}
          </button>

          {categories.map((cat) => {
            const count = categoryCounts[cat.id] || 0;
            const isSelected = selectedSlugs.includes(cat.slug);
            return (
              <label
                key={cat.id}
                className={`group flex w-full cursor-pointer items-center gap-3 rounded-2xl px-2.5 py-2 transition-all ${
                  isSelected
                    ? "bg-brand-forest text-white shadow-sm"
                    : "text-brand-forest hover:bg-brand-cream"
                }`}
              >
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={isSelected}
                  onChange={(e) => {
                    const nextCategories = e.target.checked
                      ? [...selectedSlugs, cat.slug]
                      : selectedSlugs.filter((slug) => slug !== cat.slug);
                    setSelectedCategory(
                      nextCategories.length > 0 ? nextCategories.join(",") : "all",
                    );
                  }}
                />
                <span
                  className={`h-8 w-8 shrink-0 overflow-hidden rounded-xl border bg-brand-cream-soft ${
                    isSelected ? "border-brand-gold/60" : "border-brand-forest/10"
                  }`}
                >
                  <img
                    src={cat.image || "/brand/apple-tart-mark.png"}
                    alt={cat.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </span>
                <span className="flex-1 truncate text-[13px] font-semibold">
                  {cat.name}
                </span>
                {count > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      isSelected
                        ? "bg-brand-gold text-brand-forest"
                        : "bg-brand-cream text-brand-muted"
                    }`}
                  >
                    {count}
                  </span>
                )}
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-md border transition-colors ${
                    isSelected
                      ? "border-brand-gold bg-brand-gold text-brand-forest"
                      : "border-brand-forest/20 bg-white"
                  }`}
                >
                  {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      <div className="h-px bg-brand-forest/10" />

      {/* Price Range Filter */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 font-serif text-sm font-bold text-brand-forest">
            <SlidersHorizontal className="h-4 w-4 text-brand-gold-dark" />
            <span>{t("shop.priceFilter")}</span>
          </h3>
          {(minPrice !== "" || maxPrice !== "") && (
            <button
              type="button"
              onClick={() => {
                setMaxPrice("");
                setMinPrice("");
              }}
              className="inline-flex items-center gap-1 rounded-full bg-brand-cream px-2.5 py-1 text-[11px] font-semibold text-brand-forest transition-colors hover:bg-brand-gold/40"
            >
              <RotateCcw className="h-3 w-3" />
              {t("shop.reset")}
            </button>
          )}
        </div>

        <div className="relative h-6 pb-1 pt-2">
          <div className="pointer-events-none absolute left-0 right-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-brand-cream-soft" />
          <div
            className="pointer-events-none absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-brand-gold"
            style={{
              left: `${(Number(minPrice || 0) / priceLimit) * 100}%`,
              right: `${
                100 -
                (Number(maxPrice !== "" ? maxPrice : priceLimit) / priceLimit) * 100
              }%`,
            }}
          />

          <input
            type="range"
            min="0"
            max={priceLimit}
            step="10"
            aria-label="Minimum price"
            value={minPrice !== "" ? minPrice : 0}
            onChange={(e) => {
              const val = Number(e.target.value);
              const max = Number(maxPrice !== "" ? maxPrice : priceLimit);
              setMinPrice(val > max ? max.toString() : val.toString());
            }}
            className="pointer-events-none absolute left-0 right-0 top-1/2 z-20 w-full -translate-y-1/2 cursor-pointer appearance-none bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-brand-gold [&::-moz-range-thumb]:bg-brand-forest [&::-moz-range-thumb]:shadow-md [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-brand-gold [&::-webkit-slider-thumb]:bg-brand-forest [&::-webkit-slider-thumb]:shadow-md"
          />

          <input
            type="range"
            min="0"
            max={priceLimit}
            step="10"
            aria-label="Maximum price"
            value={maxPrice !== "" ? maxPrice : priceLimit}
            onChange={(e) => {
              const val = Number(e.target.value);
              const min = Number(minPrice || 0);
              setMaxPrice(val < min ? min.toString() : val.toString());
            }}
            className="pointer-events-none absolute left-0 right-0 top-1/2 z-10 w-full -translate-y-1/2 cursor-pointer appearance-none bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-brand-gold [&::-moz-range-thumb]:bg-brand-forest [&::-moz-range-thumb]:shadow-md [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-brand-gold [&::-webkit-slider-thumb]:bg-brand-forest [&::-webkit-slider-thumb]:shadow-md"
          />
        </div>

        <div className="flex items-center justify-between text-xs font-bold text-brand-forest">
          <span className="rounded-full bg-brand-cream px-2.5 py-1">
            {formatCurrency(Number(minPrice || 0))}
          </span>
          <span className="text-brand-muted">–</span>
          <span className="rounded-full bg-brand-cream px-2.5 py-1">
            {formatCurrency(Number(maxPrice !== "" ? maxPrice : priceLimit))}
          </span>
        </div>
      </div>

      <div className="h-px bg-brand-forest/10" />

      {/* In Stock Availability Filter */}
      <label className="flex cursor-pointer select-none items-center justify-between rounded-2xl border border-brand-forest/10 bg-brand-cream/65 px-3.5 py-2.5 transition-colors hover:bg-brand-cream">
        <span className="text-xs font-bold text-brand-forest">
          {t("shop.inStockOnly")}
        </span>
        <input
          type="checkbox"
          className="sr-only"
          checked={inStockOnly}
          onChange={(e) => setInStockOnly(e.target.checked)}
        />
        <span
          className={`flex h-5 w-5 items-center justify-center rounded-md border transition-colors ${
            inStockOnly
              ? "border-brand-forest bg-brand-forest text-brand-gold"
              : "border-brand-forest/25 bg-white"
          }`}
        >
          {inStockOnly && <Check className="h-3.5 w-3.5 stroke-[3]" />}
        </span>
      </label>

      {/* Clear All Filters */}
      {activeFiltersCount > 0 && (
        <button
          type="button"
          onClick={() => {
            handleClearAllFilters();
            onItemClick?.();
          }}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-full border border-destructive/25 bg-destructive/5 text-xs font-bold text-destructive transition-colors hover:bg-destructive/10"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {t("shop.clearAllFilters").replace("{{count}}", String(activeFiltersCount))}
        </button>
      )}
    </div>
  );
}
