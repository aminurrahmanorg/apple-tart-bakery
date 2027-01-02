"use client";
import React, { useState } from "react";
import { useCart } from "@/contexts/CartContext";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { Category, Product } from "@/hooks/useShopData";
import { ShoppingCart, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useProductRatingStats, useHideStockMap } from "@/hooks/useProductReviews";
import { WishlistButton } from "./WishlistButton";

interface ProductCardProps {
  product: Product & { category?: Category | null; hide_stock?: boolean };
  hideWishlist?: boolean;
}

export function ProductCard({ product, hideWishlist = false }: ProductCardProps) {
  const { t, formatCurrency, activeLanguage } = useSiteSettings();
  const { addItem } = useCart();
  const router = useRouter();
  const { getProductRating } = useProductRatingStats();
  const { data: hideStockMap = {} } = useHideStockMap();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const [isHovered, setIsHovered] = useState(false);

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

    if (isLeftSwipe && product.images && product.images.length > 1) {
      setCurrentImageIndex((prev) => (prev + 1) % product.images.length);
    } else if (isRightSwipe && product.images && product.images.length > 1) {
      setCurrentImageIndex((prev) => (prev === 0 ? product.images.length - 1 : prev - 1));
    }
  };

  const ratingInfo = getProductRating(product.id);
  const ratingValue = ratingInfo.avgRating;
  const isStockHidden = hideStockMap[product.id] ?? product.hide_stock ?? false;
  const isOutOfStock = (product.stock <= 0 && !product.has_variants) || isStockHidden;
  const isPurchaseDisabled = isStockHidden || (product.stock <= 0 && !product.has_variants);
  const productName =
    activeLanguage === "ar" ? product.name_ar || product.name : product.name;

  const hasDiscount = Boolean(product.sale_price && product.sale_price < product.price);
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.sale_price!) / product.price) * 100)
    : 0;
  const discountLabel =
    activeLanguage === "ar" ? `خصم ${discountPercent}%` : `${discountPercent}% off`;
  const productHref = `/products/${product.slug || product.id}`;

  const addProductToCart = () => {
    addItem({
      id: product.id,
      productId: product.id,
      slug: product.slug,
      name: productName,
      price: product.price,
      salePrice: product.sale_price || undefined,
      image: product.images?.[0] || "/brand/apple-tart-mark.png",
      quantity: 1,
      stock: product.stock || 10,
    });
  };

  const handleAddToCartClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // Products with variants must select options on the details page first.
    if (product.has_variants) return router.push(productHref);

    addProductToCart();
    toast.success(t("product.addedToCart") || "Product added to cart", {
      description: `1x ${productName}`,
      action: {
        label: t("common.cart"),
        onClick: () => router.push("/cart"),
      },
    });
  };

  const mainImage =
    product.images?.[currentImageIndex] || product.images?.[0] || "/brand/apple-tart-mark.png";
  const hoverImage = product.images?.[1] && isHovered ? product.images[1] : null;

  return (
    <article
      className="group flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-brand-forest/10 bg-white p-2 sm:p-2.5 shadow-[0_10px_28px_rgba(1,50,31,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(1,50,31,0.12)]"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div>
        <div
          className="relative aspect-square overflow-hidden rounded-2xl bg-brand-cream-soft"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <Link href={productHref} className="relative block h-full w-full overflow-hidden">
            <Image
              src={hoverImage || mainImage}
              alt={productName}
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              height={320}
              width={320}
              loading="lazy"
              sizes="(max-width: 640px) 45vw, (max-width: 1024px) 25vw, 20vw"
            />
          </Link>

          {hasDiscount ? (
            <div className="pointer-events-none absolute start-2 top-2 sm:start-2.5 sm:top-2.5 z-10">
              <span className="inline-flex items-center rounded-full bg-brand-forest px-2.5 py-0.5 text-[11px] font-bold text-brand-gold shadow-sm">
                {discountLabel}
              </span>
            </div>
          ) : product.is_best_seller ? (
            <div className="pointer-events-none absolute start-2 top-2 sm:start-2.5 sm:top-2.5 z-10">
              <span className="inline-flex items-center rounded-full bg-brand-gold px-2.5 py-0.5 text-[11px] font-bold text-brand-forest shadow-sm">
                {t("product.bestSeller")}
              </span>
            </div>
          ) : product.is_new ? (
            <div className="pointer-events-none absolute start-2 top-2 sm:start-2.5 sm:top-2.5 z-10">
              <span className="inline-flex items-center rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-brand-forest shadow-sm">
                {t("product.new")}
              </span>
            </div>
          ) : null}

          {isOutOfStock && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-brand-forest-deep/55 backdrop-blur-[2px]">
              <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-brand-forest shadow-md">
                {t("product.outOfStock")}
              </span>
            </div>
          )}

          {!hideWishlist && (
            <WishlistButton
              productId={product.id}
              size="sm"
              className="absolute end-2 top-2 sm:end-2.5 sm:top-2.5 z-20 border border-brand-forest/10 bg-white/90 shadow-sm backdrop-blur-sm transition-all duration-200 hover:scale-105 active:scale-95"
            />
          )}
        </div>

        <div className="px-1 pt-2.5">
          <div className="flex items-center justify-between gap-2">
            {product.category?.name && (
              <span className="truncate text-[11px] font-semibold text-brand-muted">
                {product.category.name}
              </span>
            )}
            <span className="ms-auto inline-flex shrink-0 items-center gap-1 text-xs font-bold text-brand-forest">
              <Star className="h-3.5 w-3.5 fill-brand-gold text-brand-gold" />
              {ratingValue.toFixed(1)}
            </span>
          </div>

          <Link href={productHref} className="block">
            <h3 className="mt-1 line-clamp-2 min-h-[2.5rem] font-serif text-[14px] sm:text-[15px] font-bold leading-snug text-brand-forest transition-colors group-hover:text-brand-gold-dark">
              {productName}
            </h3>
          </Link>

          <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            {hasDiscount ? (
              <>
                <span className="text-[15px] sm:text-base font-extrabold text-brand-forest">
                  {formatCurrency(product.sale_price!)}
                </span>
                <span className="text-xs font-medium text-brand-muted line-through">
                  {formatCurrency(product.price)}
                </span>
              </>
            ) : (
              <span className="text-[15px] sm:text-base font-extrabold text-brand-forest">
                {formatCurrency(product.price)}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <Link
          href={productHref}
          className="flex h-9 sm:h-10 min-w-0 flex-1 items-center justify-center rounded-full bg-brand-gold px-3 text-xs sm:text-[13px] font-bold text-brand-forest whitespace-nowrap shadow-sm transition-colors hover:bg-brand-gold-light"
        >
          {t("product.orderNow")}
        </Link>
        <button
          type="button"
          onClick={handleAddToCartClick}
          disabled={isPurchaseDisabled}
          aria-label={`${t("product.addToCart")} ${productName}`}
          className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full bg-brand-forest text-brand-gold shadow-sm transition-colors hover:bg-brand-forest-soft disabled:pointer-events-none disabled:opacity-40"
        >
          <ShoppingCart className="h-4 w-4" />
        </button>
      </div>
    </article>
  );
}
