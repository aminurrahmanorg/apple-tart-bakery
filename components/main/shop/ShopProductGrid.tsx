import { ProductCard } from "@/components/main/products/ProductCard";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { Category, Product } from "@/hooks/useShopData";
import { useHideStockMap, useProductRatingStats } from "@/hooks/useProductReviews";
import { ChevronLeft, ChevronRight, Package, RotateCcw, ShoppingCart, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

type ShopProduct = Product & { category?: Category | null; hide_stock?: boolean };

interface ShopProductGridProps {
  isLoading: boolean;
  products: ShopProduct[];
  totalProductsCount: number;
  currentPage: number;
  itemsPerPage: number;
  totalPages: number;
  gridCols: "2" | "3" | "4" | "list";
  setCurrentPage: (page: number | ((prev: number) => number)) => void;
  handleClearAllFilters: () => void;
}

function ProductListRow({ product }: { product: ShopProduct }) {
  const { t, formatCurrency, activeLanguage } = useSiteSettings();
  const { addItem } = useCart();
  const router = useRouter();
  const { getProductRating } = useProductRatingStats();
  const { data: hideStockMap = {} } = useHideStockMap();

  const productName =
    activeLanguage === "ar" ? product.name_ar || product.name : product.name;
  const ratingValue = getProductRating(product.id).avgRating;
  const isStockHidden = hideStockMap[product.id] ?? product.hide_stock ?? false;
  const isDisabled = isStockHidden || (product.stock <= 0 && !product.has_variants);
  const hasDiscount = Boolean(product.sale_price && product.sale_price < product.price);
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.sale_price!) / product.price) * 100)
    : 0;
  const productHref = `/products/${product.slug || product.id}`;
  const mainImage = product.images?.[0] || "/brand/apple-tart-mark.png";

  const handleAddToCart = () => {
    if (product.has_variants) return router.push(productHref);
    addItem({
      id: product.id,
      productId: product.id,
      slug: product.slug,
      name: productName,
      price: product.price,
      salePrice: product.sale_price || undefined,
      image: mainImage,
      quantity: 1,
      stock: product.stock || 10,
    });
    toast.success(t("product.addedToCart") || "Product added to cart", {
      description: `1x ${productName}`,
      action: { label: t("common.cart"), onClick: () => router.push("/cart") },
    });
  };

  return (
    <article className="group flex flex-col gap-4 rounded-3xl border border-brand-forest/10 bg-white p-3 shadow-[0_10px_28px_rgba(1,50,31,0.06)] transition-shadow hover:shadow-[0_14px_32px_rgba(1,50,31,0.1)] sm:flex-row sm:items-center sm:p-4">
      <Link
        href={productHref}
        className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-2xl bg-brand-cream-soft sm:aspect-square sm:w-32"
      >
        <Image
          src={mainImage}
          alt={productName}
          width={160}
          height={160}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {hasDiscount && (
          <span className="absolute start-2 top-2 rounded-full bg-brand-forest px-2.5 py-0.5 text-[11px] font-bold text-brand-gold">
            {activeLanguage === "ar" ? `خصم ${discountPercent}%` : `${discountPercent}% off`}
          </span>
        )}
      </Link>

      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex items-center gap-2">
          {product.category?.name && (
            <span className="text-xs font-semibold text-brand-muted">
              {product.category.name}
            </span>
          )}
          <span className="inline-flex items-center gap-1 text-xs font-bold text-brand-forest">
            <Star className="h-3.5 w-3.5 fill-brand-gold text-brand-gold" />
            {ratingValue.toFixed(1)}
          </span>
        </div>

        <Link href={productHref} className="block">
          <h3 className="font-serif text-lg font-bold text-brand-forest transition-colors group-hover:text-brand-gold-dark">
            {productName}
          </h3>
        </Link>

        {product.short_description && (
          <p className="line-clamp-2 text-xs leading-relaxed text-brand-muted">
            {product.short_description}
          </p>
        )}
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-brand-forest/10 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
        <div className="flex items-baseline gap-2">
          <span className="text-lg font-extrabold text-brand-forest">
            {formatCurrency(hasDiscount ? product.sale_price! : product.price)}
          </span>
          {hasDiscount && (
            <span className="text-xs font-medium text-brand-muted line-through">
              {formatCurrency(product.price)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={productHref}
            className="inline-flex h-10 items-center justify-center rounded-full bg-brand-gold px-5 text-xs font-bold text-brand-forest transition-colors hover:bg-brand-gold-light"
          >
            {t("product.orderNow")}
          </Link>
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isDisabled}
            aria-label={`${t("product.addToCart")} ${productName}`}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-forest text-brand-gold transition-colors hover:bg-brand-forest-soft disabled:opacity-40"
          >
            <ShoppingCart className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
}

export function ShopProductGrid({
  isLoading,
  products,
  totalProductsCount,
  currentPage,
  itemsPerPage,
  totalPages,
  gridCols,
  setCurrentPage,
  handleClearAllFilters,
}: ShopProductGridProps) {
  const { t } = useSiteSettings();

  return (
    <>
      {/* Results Count Summary */}
      <div className="flex items-center justify-between px-1">
        <p className="text-xs font-semibold text-brand-muted">
          {isLoading
            ? t("shop.loadingResults")
            : totalProductsCount > 0
              ? t("shop.showingRange")
                  .replace(
                    "{{start}}",
                    String(Math.min((currentPage - 1) * itemsPerPage + 1, totalProductsCount)),
                  )
                  .replace(
                    "{{end}}",
                    String(Math.min(currentPage * itemsPerPage, totalProductsCount)),
                  )
                  .replace("{{total}}", String(totalProductsCount))
              : t("shop.zeroProductsFound")}
        </p>
      </div>

      {/* Product Grid / Loader / Empty State */}
      {isLoading ? (
        <div className="flex min-h-[380px] flex-col items-center justify-center gap-3 rounded-3xl border border-brand-forest/10 bg-white/80 p-12 shadow-xs">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-brand-forest/20 border-t-brand-forest" />
          <p className="text-xs font-bold uppercase tracking-wider text-brand-muted">
            {t("shop.loadingProducts")}
          </p>
        </div>
      ) : products.length > 0 ? (
        <div
          className={
            gridCols === "list"
              ? "space-y-3.5"
              : `grid gap-3.5 sm:gap-4 ${
                  gridCols === "2"
                    ? "grid-cols-2"
                    : gridCols === "4"
                      ? "grid-cols-2 sm:grid-cols-3 xl:grid-cols-4"
                      : "grid-cols-2 sm:grid-cols-3"
                }`
          }
        >
          {products.map((product) =>
            gridCols === "list" ? (
              <ProductListRow key={product.id} product={product} />
            ) : (
              <ProductCard key={product.id} product={product} />
            ),
          )}
        </div>
      ) : (
        <div className="mx-auto my-8 max-w-lg rounded-3xl border border-brand-forest/10 bg-white p-10 text-center shadow-[0_12px_32px_rgba(1,50,31,0.06)]">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brand-cream text-brand-gold-dark">
            <Package className="h-8 w-8 stroke-[1.5]" />
          </div>
          <h3 className="font-serif text-xl font-bold text-brand-forest">
            {t("shop.noProducts")}
          </h3>
          <p className="mt-2 mb-6 text-xs leading-relaxed text-brand-muted">
            {t("shop.noProductsDescription")}
          </p>
          <Button
            onClick={handleClearAllFilters}
            className="h-10 gap-2 rounded-full bg-brand-gold px-6 text-xs font-bold text-brand-forest hover:bg-brand-gold-light"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t("shop.resetAllFilters")}
          </Button>
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-brand-forest/10 pt-6 sm:flex-row">
          <p className="text-xs font-medium text-brand-muted">
            {t("shop.showingRange")
              .replace("{{start}}", String((currentPage - 1) * itemsPerPage + 1))
              .replace(
                "{{end}}",
                String(Math.min(currentPage * itemsPerPage, totalProductsCount)),
              )
              .replace("{{total}}", String(totalProductsCount))}
          </p>

          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === 1}
              onClick={() => {
                setCurrentPage((prev) => Math.max(prev - 1, 1));
                window.scrollTo({ top: 180, behavior: "smooth" });
              }}
              className="h-9 gap-1 rounded-full border-brand-forest/15 px-3.5 text-xs text-brand-forest hover:bg-brand-cream disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4 rtl:-scale-x-100" />
              <span className="hidden sm:inline">{t("shop.previous")}</span>
            </Button>

            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }).map((_, idx) => {
                const pageNum = idx + 1;
                const isCurrent = currentPage === pageNum;
                return (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => {
                      setCurrentPage(pageNum);
                      window.scrollTo({ top: 180, behavior: "smooth" });
                    }}
                    className={`h-9 w-9 rounded-full text-xs font-bold transition-all ${
                      isCurrent
                        ? "bg-brand-forest text-brand-gold shadow-sm"
                        : "border border-brand-forest/15 bg-white text-brand-forest hover:bg-brand-cream"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === totalPages}
              onClick={() => {
                setCurrentPage((prev) => Math.min(prev + 1, totalPages));
                window.scrollTo({ top: 180, behavior: "smooth" });
              }}
              className="h-9 gap-1 rounded-full border-brand-forest/15 px-3.5 text-xs text-brand-forest hover:bg-brand-cream disabled:opacity-40"
            >
              <span className="hidden sm:inline">{t("shop.next")}</span>
              <ChevronRight className="h-4 w-4 rtl:-scale-x-100" />
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
