"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import {
  useCategories,
  useCategoryProductCounts,
  useFilteredShopProducts,
  useProducts,
} from "@/hooks/useShopData";
import {
  ArrowUpDown,
  ChevronRight,
  Filter,
  Grid2X2,
  Grid3X3,
  Home,
  LayoutGrid,
  List,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Truck,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ShopProductGrid } from "./shop/ShopProductGrid";
import { ShopSidebar } from "./shop/ShopSidebar";

export default function ShopPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { formatCurrency, t, activeLanguage } = useSiteSettings();

  // Filter States
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [selectedCategory, setSelectedCategory] = useState<string>(
    searchParams.get("category") || "all",
  );
  const urlFilterInitial = searchParams.get("filter");
  const [selectedStatus, setSelectedStatus] = useState<string>(
    urlFilterInitial && ["sale", "new", "bestsellers", "featured"].includes(urlFilterInitial)
      ? urlFilterInitial
      : "all",
  );
  const [minPrice, setMinPrice] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<string>("newest");
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState<boolean>(false);

  // Layout & Pagination States
  const [gridCols, setGridCols] = useState<"2" | "3" | "4" | "list">("4");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 32;

  // Sync URL query changes without triggering effects
  const paramsKey = searchParams.toString();
  const [prevParamsKey, setPrevParamsKey] = useState(paramsKey);
  if (paramsKey !== prevParamsKey) {
    setPrevParamsKey(paramsKey);
    const urlFilter = searchParams.get("filter");
    setSearchQuery(searchParams.get("search") || "");
    setSelectedCategory(searchParams.get("category") || "all");
    setSelectedStatus(
      urlFilter && ["sale", "new", "bestsellers", "featured"].includes(urlFilter)
        ? urlFilter
        : "all",
    );
    setCurrentPage(1);
  }

  const updateSearchQuery = (val: string) => {
    setSearchQuery(val);
    setCurrentPage(1);
  };
  const updateCategory = (val: string) => {
    setSelectedCategory(val);
    setCurrentPage(1);
  };
  const updateStatus = (val: string) => {
    setSelectedStatus(val);
    setCurrentPage(1);
  };
  const updateMinPrice = (val: string) => {
    setMinPrice(val);
    setCurrentPage(1);
  };
  const updateMaxPrice = (val: string) => {
    setMaxPrice(val);
    setCurrentPage(1);
  };
  const updateInStockOnly = (val: boolean) => {
    setInStockOnly(val);
    setCurrentPage(1);
  };
  const updateSortBy = (val: string) => {
    setSortBy(val);
    setCurrentPage(1);
  };

  const numMinPrice = minPrice !== "" && !isNaN(Number(minPrice)) ? Number(minPrice) : null;
  const numMaxPrice = maxPrice !== "" && !isNaN(Number(maxPrice)) ? Number(maxPrice) : null;

  const { data: allProducts = [] } = useProducts();
  const { data: categories = [], isLoading: categoriesLoading } = useCategories();
  const { data: categoryCounts = {} } = useCategoryProductCounts();

  const priceLimit = useMemo(
    () =>
      Math.max(
        1000,
        Math.ceil(Math.max(0, ...allProducts.map((p) => p.price)) / 100) * 100,
      ),
    [allProducts],
  );

  const hasSaleProducts = useMemo(
    () => allProducts.some((p) => p.sale_price && p.sale_price < p.price),
    [allProducts],
  );
  const hasNewProducts = useMemo(() => allProducts.some((p) => p.is_new), [allProducts]);
  const hasBestSellers = useMemo(
    () => allProducts.some((p) => p.is_best_seller),
    [allProducts],
  );
  const hasFeaturedProducts = useMemo(
    () => allProducts.some((p) => p.is_featured),
    [allProducts],
  );

  const { data, isLoading: productsLoading } = useFilteredShopProducts({
    searchQuery,
    categorySlug: selectedCategory,
    statusFilter: selectedStatus,
    minPrice: numMinPrice,
    maxPrice: numMaxPrice,
    inStockOnly,
    sortBy,
    page: currentPage,
    limit: itemsPerPage,
  });

  const products = data?.products || [];
  const totalProductsCount = data?.totalCount || 0;
  const totalPages = Math.ceil(totalProductsCount / itemsPerPage);
  const isLoading = productsLoading || categoriesLoading;

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (searchQuery) count++;
    if (selectedCategory && selectedCategory !== "all") {
      count += selectedCategory.split(",").filter(Boolean).length;
    }
    if (selectedStatus !== "all") count++;
    if (minPrice !== "" || maxPrice !== "") count++;
    if (inStockOnly) count++;
    return count;
  }, [searchQuery, selectedCategory, selectedStatus, minPrice, maxPrice, inStockOnly]);

  const handleClearAllFilters = () => {
    setSelectedCategory("all");
    setSelectedStatus("all");
    setSearchQuery("");
    setMinPrice("");
    setMaxPrice("");
    setInStockOnly(false);
    setSortBy("newest");
    setCurrentPage(1);
    router.replace(pathname);
  };

  const statusTabs = [
    { key: "all", label: t("coffee.menu.all"), show: true },
    { key: "sale", label: t("shop.onSale"), show: hasSaleProducts },
    { key: "new", label: t("shop.newArrivals"), show: hasNewProducts },
    { key: "bestsellers", label: t("shop.bestSellers"), show: hasBestSellers },
    { key: "featured", label: t("shop.featured"), show: hasFeaturedProducts },
  ].filter((tab) => tab.show);

  return (
    <div className="menu-page min-h-screen bg-brand-cream pb-20 text-brand-forest">
      <style>{".menu-page .container-shop { max-width: calc(1496px + 4rem); }"}</style>

      {/* Slim Bakery Hero Banner */}
      <div className="container-shop pt-4 sm:pt-5">
        <div className="relative overflow-hidden rounded-[2rem] bg-brand-forest px-6 py-7 shadow-[0_14px_36px_rgba(1,50,31,0.14)] sm:px-10 sm:py-9">
          <Image
            src="/brand/apple-tart-mark.png"
            alt=""
            width={288}
            height={288}
            className="pointer-events-none absolute -bottom-14 -end-10 w-52 rotate-[-10deg] opacity-20 sm:w-72 sm:opacity-45"
          />
          <div className="relative flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <nav className="mb-3 flex items-center gap-2 text-xs text-white/70">
                <Link
                  href="/"
                  className="flex items-center gap-1 transition-colors hover:text-brand-gold"
                >
                  <Home className="h-3.5 w-3.5" />
                  <span>{t("common.home")}</span>
                </Link>
                <ChevronRight className="h-3 w-3 rtl:-scale-x-100" />
                <span className="font-medium text-brand-gold">{t("nav.menu")}</span>
              </nav>
              <h1 className="max-w-xl text-balance font-serif text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl">
                {selectedCategory !== "all"
                  ? selectedCategory.split(",").filter(Boolean).length > 1
                    ? t("shop.multipleCategories")
                    : categories.find((c) => c.slug === selectedCategory)?.name ||
                      t("shop.menuCollection")
                  : t("coffee.menu.title")}
              </h1>
              <p className="mt-2 max-w-md text-sm leading-6 text-white/80 sm:text-base">
                {t("shop.description")}
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-xs">
                <ShieldCheck className="h-3.5 w-3.5 text-brand-gold" />
                {t("shop.roastedDaily")}
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-xs">
                <Truck className="h-3.5 w-3.5 text-brand-gold" />
                {t("shop.cafeKitchen")}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Two-Column Menu Layout */}
      <div className="container-shop pt-6">
        <div className="flex flex-col items-start gap-6 lg:flex-row lg:gap-7">
          {/* Desktop Sidebar with Small Category Images */}
          <aside className="hidden w-72 shrink-0 self-start lg:sticky lg:top-24 lg:block">
            <div className="rounded-3xl border border-brand-forest/10 bg-white p-5 shadow-[0_10px_28px_rgba(1,50,31,0.06)]">
              <ShopSidebar
                priceLimit={priceLimit}
                minPrice={minPrice}
                maxPrice={maxPrice}
                setMinPrice={updateMinPrice}
                setMaxPrice={updateMaxPrice}
                categories={categories}
                categoryCounts={categoryCounts}
                selectedCategory={selectedCategory}
                setSelectedCategory={updateCategory}
                inStockOnly={inStockOnly}
                setInStockOnly={updateInStockOnly}
                activeFiltersCount={activeFiltersCount}
                handleClearAllFilters={handleClearAllFilters}
                totalProductsCount={allProducts.length}
              />
            </div>
          </aside>

          {/* Right Product Column */}
          <div className="min-w-0 flex-1 w-full space-y-4">
            {/* Mobile-only Quick Category Strip with Small Category Images */}
            {categories.length > 0 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none lg:hidden">
                <button
                  type="button"
                  onClick={() => updateCategory("all")}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
                    selectedCategory === "all"
                      ? "border-brand-forest bg-brand-forest text-brand-gold"
                      : "border-brand-forest/15 bg-white text-brand-forest"
                  }`}
                >
                  <span className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-full bg-brand-forest p-1">
                    <Image
                      src="/brand/apple-tart-mark.png"
                      alt=""
                      width={24}
                      height={24}
                      className="h-full w-full object-contain"
                    />
                  </span>
                  <span>{t("coffee.menu.all")}</span>
                </button>
                {categories.map((cat) => {
                  const isSelected = selectedCategory.split(",").includes(cat.slug);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => updateCategory(cat.slug)}
                      className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
                        isSelected
                          ? "border-brand-forest bg-brand-forest text-brand-gold"
                          : "border-brand-forest/15 bg-white text-brand-forest"
                      }`}
                    >
                      <span className="h-6 w-6 overflow-hidden rounded-full bg-brand-cream-soft">
                        <img
                          src={cat.image || "/brand/apple-tart-mark.png"}
                          alt=""
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </span>
                      <span>{cat.name}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Unified Search, Status Pills, Grid Density & Sort Toolbar */}
            <div className="space-y-3 rounded-3xl border border-brand-forest/10 bg-white p-3.5 shadow-[0_8px_24px_rgba(1,50,31,0.05)]">
              <div className="flex flex-col items-stretch justify-between gap-3 md:flex-row md:items-center">
                {/* Search Input */}
                <div className="relative flex-1">
                  <Search className="absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
                  <input
                    type="search"
                    placeholder={t("coffee.menu.searchPlaceholder")}
                    value={searchQuery}
                    onChange={(e) => updateSearchQuery(e.target.value)}
                    className="h-10 w-full rounded-full border border-brand-forest/12 bg-brand-cream/70 ps-10 pe-9 text-xs text-brand-forest placeholder:text-brand-muted/70 focus:border-brand-forest/40 focus:bg-white focus:outline-none md:text-sm"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => updateSearchQuery("")}
                      aria-label={t("common.clear")}
                      className="absolute end-3 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-brand-muted hover:bg-brand-cream"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* Controls Group */}
                <div className="flex items-center justify-between gap-2 md:justify-end">
                  {/* Mobile Filter Sheet Trigger */}
                  <Sheet
                    open={isMobileFilterOpen}
                    onOpenChange={setIsMobileFilterOpen}
                  >
                    <SheetTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-10 gap-1.5 rounded-full border-brand-forest/15 bg-brand-cream/70 px-4 text-xs font-bold text-brand-forest hover:bg-brand-cream lg:hidden"
                      >
                        <SlidersHorizontal className="h-3.5 w-3.5 text-brand-gold-dark" />
                        <span>{t("shop.filters")}</span>
                        {activeFiltersCount > 0 && (
                          <Badge className="h-4 bg-brand-forest px-1.5 py-0 text-[10px] text-brand-gold">
                            {activeFiltersCount}
                          </Badge>
                        )}
                      </Button>
                    </SheetTrigger>
                    <SheetContent
                      side={activeLanguage === "ar" ? "right" : "left"}
                      className="w-80 overflow-y-auto bg-white p-6 text-brand-forest"
                    >
                      <SheetHeader className="border-b border-brand-forest/10 p-0 pb-4">
                        <SheetTitle className="flex items-center gap-2 font-serif text-base font-bold text-brand-forest">
                          <Filter className="h-4 w-4 text-brand-gold-dark" />
                          {t("shop.filterProducts")}
                        </SheetTitle>
                      </SheetHeader>
                      <div className="mt-5 pb-8">
                        <ShopSidebar
                          priceLimit={priceLimit}
                          minPrice={minPrice}
                          maxPrice={maxPrice}
                          setMinPrice={updateMinPrice}
                          setMaxPrice={updateMaxPrice}
                          categories={categories}
                          categoryCounts={categoryCounts}
                          selectedCategory={selectedCategory}
                          setSelectedCategory={updateCategory}
                          inStockOnly={inStockOnly}
                          setInStockOnly={updateInStockOnly}
                          activeFiltersCount={activeFiltersCount}
                          handleClearAllFilters={handleClearAllFilters}
                          onItemClick={() => setIsMobileFilterOpen(false)}
                          totalProductsCount={allProducts.length}
                        />
                      </div>
                    </SheetContent>
                  </Sheet>

                  {/* Grid Density Switcher */}
                  <div className="hidden items-center gap-1 rounded-full border border-brand-forest/10 bg-brand-cream p-1 sm:flex">
                    <button
                      type="button"
                      onClick={() => setGridCols("list")}
                      title={t("shop.listView")}
                      aria-label={t("shop.listView")}
                      className={`rounded-full p-1.5 transition-colors ${
                        gridCols === "list"
                          ? "bg-brand-forest text-brand-gold shadow-xs"
                          : "text-brand-muted hover:text-brand-forest"
                      }`}
                    >
                      <List className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setGridCols("2")}
                      title={t("shop.twoColumns")}
                      aria-label={t("shop.twoColumns")}
                      className={`rounded-full p-1.5 transition-colors ${
                        gridCols === "2"
                          ? "bg-brand-forest text-brand-gold shadow-xs"
                          : "text-brand-muted hover:text-brand-forest"
                      }`}
                    >
                      <Grid2X2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setGridCols("3")}
                      title={t("shop.threeColumns")}
                      aria-label={t("shop.threeColumns")}
                      className={`rounded-full p-1.5 transition-colors ${
                        gridCols === "3"
                          ? "bg-brand-forest text-brand-gold shadow-xs"
                          : "text-brand-muted hover:text-brand-forest"
                      }`}
                    >
                      <LayoutGrid className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setGridCols("4")}
                      title={t("shop.fourColumns")}
                      aria-label={t("shop.fourColumns")}
                      className={`rounded-full p-1.5 transition-colors ${
                        gridCols === "4"
                          ? "bg-brand-forest text-brand-gold shadow-xs"
                          : "text-brand-muted hover:text-brand-forest"
                      }`}
                    >
                      <Grid3X3 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Sort Dropdown */}
                  <Select value={sortBy} onValueChange={updateSortBy}>
                    <SelectTrigger className="h-10 w-[155px] rounded-full border-brand-forest/15 bg-brand-cream/70 px-3.5 text-xs font-semibold text-brand-forest md:w-[175px]">
                      <div className="flex items-center gap-1.5 truncate">
                        <ArrowUpDown className="h-3.5 w-3.5 shrink-0 text-brand-gold-dark" />
                        <SelectValue placeholder={t("shop.sortBy")} />
                      </div>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="newest">{t("shop.newestFirst")}</SelectItem>
                      <SelectItem value="price-low">{t("shop.priceLowToHigh")}</SelectItem>
                      <SelectItem value="price-high">{t("shop.priceHighToLow")}</SelectItem>
                      <SelectItem value="bestsellers">{t("shop.bestSellers")}</SelectItem>
                      <SelectItem value="name-asc">{t("shop.nameAToZ")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Collection Status Filter Chips */}
              {statusTabs.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto border-t border-brand-forest/8 pt-2.5 scrollbar-none">
                  {statusTabs.map((tab) => {
                    const active = selectedStatus === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => updateStatus(tab.key)}
                        className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                          active
                            ? "bg-brand-gold text-brand-forest shadow-xs"
                            : "border border-brand-forest/12 bg-brand-cream/65 text-brand-forest hover:bg-brand-cream"
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Active Filter Badges Bar */}
            {activeFiltersCount > 0 && (
              <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-brand-forest/10 bg-white/80 p-3">
                <span className="flex items-center gap-1 text-xs font-bold text-brand-muted">
                  <Filter className="h-3 w-3 text-brand-gold-dark" />
                  {t("shop.activeFilters")}
                </span>

                {searchQuery && (
                  <Badge
                    variant="secondary"
                    className="gap-1 rounded-full bg-brand-cream px-3 py-1 text-xs text-brand-forest"
                  >
                    <span>
                      {t("shop.search")} &quot;{searchQuery}&quot;
                    </span>
                    <X
                      className="h-3 w-3 cursor-pointer hover:text-destructive"
                      onClick={() => updateSearchQuery("")}
                    />
                  </Badge>
                )}

                {selectedCategory &&
                  selectedCategory !== "all" &&
                  selectedCategory
                    .split(",")
                    .filter(Boolean)
                    .map((slug) => (
                      <Badge
                        key={slug}
                        variant="secondary"
                        className="gap-1 rounded-full bg-brand-cream px-3 py-1 text-xs text-brand-forest"
                      >
                        <span>
                          {t("shop.category")}{" "}
                          {categories.find((c) => c.slug === slug)?.name || slug}
                        </span>
                        <X
                          className="h-3 w-3 cursor-pointer hover:text-destructive"
                          onClick={() => {
                            const next = selectedCategory
                              .split(",")
                              .filter((c) => c && c !== slug);
                            updateCategory(next.length > 0 ? next.join(",") : "all");
                          }}
                        />
                      </Badge>
                    ))}

                {selectedStatus !== "all" && (
                  <Badge
                    variant="secondary"
                    className="gap-1 rounded-full bg-brand-cream px-3 py-1 text-xs text-brand-forest"
                  >
                    <span>
                      {t("shop.type")}{" "}
                      {t(
                        selectedStatus === "sale"
                          ? "shop.onSale"
                          : selectedStatus === "new"
                            ? "shop.newArrivals"
                            : selectedStatus === "bestsellers"
                              ? "shop.bestSellers"
                              : "shop.featured",
                      )}
                    </span>
                    <X
                      className="h-3 w-3 cursor-pointer hover:text-destructive"
                      onClick={() => updateStatus("all")}
                    />
                  </Badge>
                )}

                {(minPrice !== "" || maxPrice !== "") && (
                  <Badge
                    variant="secondary"
                    className="gap-1 rounded-full bg-brand-cream px-3 py-1 text-xs text-brand-forest"
                  >
                    <span>
                      {t("product.price")}: {formatCurrency(Number(minPrice || 0))} –{" "}
                      {maxPrice
                        ? formatCurrency(Number(maxPrice))
                        : t("shop.maxPrice")}
                    </span>
                    <X
                      className="h-3 w-3 cursor-pointer hover:text-destructive"
                      onClick={() => {
                        updateMinPrice("");
                        updateMaxPrice("");
                      }}
                    />
                  </Badge>
                )}

                {inStockOnly && (
                  <Badge
                    variant="secondary"
                    className="gap-1 rounded-full bg-brand-cream px-3 py-1 text-xs text-brand-forest"
                  >
                    <span>{t("shop.inStockOnly")}</span>
                    <X
                      className="h-3 w-3 cursor-pointer hover:text-destructive"
                      onClick={() => updateInStockOnly(false)}
                    />
                  </Badge>
                )}

                <button
                  type="button"
                  onClick={handleClearAllFilters}
                  className="ms-auto text-xs font-bold text-brand-gold-dark hover:underline"
                >
                  {t("shop.clearAll")}
                </button>
              </div>
            )}

            <ShopProductGrid
              isLoading={isLoading}
              products={products}
              totalProductsCount={totalProductsCount}
              currentPage={currentPage}
              itemsPerPage={itemsPerPage}
              totalPages={totalPages}
              gridCols={gridCols}
              setCurrentPage={setCurrentPage}
              handleClearAllFilters={handleClearAllFilters}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
