"use client";

import { useCart } from "@/contexts/CartContext";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import {
  ArrowRight,
  ChevronRight,
  Home,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function CartPage() {
  const {
    items,
    totalItems,
    subtotal,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const { t, formatCurrency } = useSiteSettings();

  const itemCountLabel =
    totalItems === 1 ? t("cart.item") : t("cart.items");

  return (
    <div className="min-h-screen bg-brand-cream pb-24 text-brand-forest font-sans">
      {/* Header Banner */}
      <section className="w-full border-b border-brand-forest/10 bg-brand-cream py-5 md:py-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav className="mb-3 flex flex-wrap items-center gap-1.5 text-xs text-brand-muted/75">
            <Link
              href="/"
              className="flex items-center gap-1 whitespace-nowrap transition-colors hover:text-brand-forest"
            >
              <Home className="h-3.5 w-3.5" />
              <span>{t("nav.home")}</span>
            </Link>
            <ChevronRight className="h-3 w-3 shrink-0 rtl:-scale-x-100" />
            <span className="whitespace-nowrap font-semibold text-brand-forest">
              {t("common.cart")}
            </span>
          </nav>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-serif text-3xl font-bold tracking-tight text-brand-forest sm:text-4xl">
                {t("cart.title")}
              </h1>
              <p className="mt-1.5 text-xs text-brand-muted sm:text-sm">
                {totalItems > 0
                  ? `${totalItems} ${itemCountLabel}`
                  : t("cart.emptyCart")}
              </p>
            </div>
            {items.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="inline-flex items-center gap-1.5 rounded-full border border-brand-forest/15 bg-white px-4 py-2 text-xs font-semibold text-brand-muted transition-colors hover:border-destructive/40 hover:text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{t("common.clear")}</span>
              </button>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 md:pt-6 lg:px-8">
        {items.length === 0 ? (
          <div className="mx-auto max-w-lg rounded-3xl border border-brand-forest/10 bg-white p-8 text-center shadow-[0_12px_36px_rgba(1,50,31,0.06)] sm:p-12">
            <div className="relative mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full border border-brand-forest/10 bg-brand-cream">
              <ShoppingBag className="h-9 w-9 text-brand-gold-dark" />
              <span className="absolute -end-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-brand-forest px-1.5 text-xs font-extrabold text-brand-gold">
                0
              </span>
            </div>
            <h2 className="font-serif text-2xl font-bold text-brand-forest">
              {t("cart.emptyCart")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-brand-muted">
              {t("product.defaultDescription")}
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/menu"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand-gold px-7 text-sm font-bold text-brand-forest shadow-sm transition-colors hover:bg-brand-gold-light"
              >
                <span>{t("cart.continueShopping")}</span>
                <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* Cart Items List */}
            <div className="space-y-4 lg:col-span-8">
              {items.map((item) => {
                const unitPrice = item.salePrice ?? item.price;
                const hasItemDiscount =
                  item.salePrice !== undefined && item.salePrice < item.price;
                const itemHref = item.slug ? `/products/${item.slug}` : "/menu";
                const variantParts = [
                  item.variantInfo?.size,
                  item.variantInfo?.color,
                  item.variantInfo?.fabric,
                ].filter(Boolean);

                return (
                  <article
                    key={item.id}
                    className="flex flex-col gap-4 rounded-3xl border border-brand-forest/10 bg-white p-4 shadow-[0_8px_28px_rgba(1,50,31,0.05)] transition-shadow hover:shadow-[0_12px_32px_rgba(1,50,31,0.08)] sm:flex-row sm:items-center sm:p-5"
                  >
                    <div className="flex flex-1 items-start gap-4 min-w-0">
                      <Link
                        href={itemHref}
                        className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-brand-cream-soft sm:h-28 sm:w-28"
                      >
                        <Image
                          src={item.image || "/brand/apple-tart-mark.png"}
                          alt={item.name}
                          width={112}
                          height={112}
                          sizes="112px"
                          className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                        />
                      </Link>

                      <div className="min-w-0 flex-1">
                        <Link
                          href={itemHref}
                          className="block font-serif text-base font-bold leading-snug text-brand-forest transition-colors hover:text-brand-gold-dark sm:text-lg line-clamp-2"
                        >
                          {item.name}
                        </Link>

                        {variantParts.length > 0 && (
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {variantParts.map((part, idx) => (
                              <span
                                key={`${item.id}-var-${idx}`}
                                className="rounded-full bg-brand-cream px-2.5 py-0.5 text-[11px] font-semibold text-brand-muted"
                              >
                                {part}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="mt-2 flex flex-wrap items-baseline gap-2">
                          <span className="text-sm font-bold text-brand-gold-dark">
                            {formatCurrency(unitPrice)}
                          </span>
                          {hasItemDiscount && (
                            <span className="text-xs text-brand-muted line-through">
                              {formatCurrency(item.price)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 border-t border-brand-forest/10 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                      <div className="flex items-center gap-3">
                        <div className="inline-flex items-center rounded-full border border-brand-forest/15 bg-brand-cream p-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.id, item.quantity - 1)
                            }
                            disabled={item.quantity <= 1}
                            aria-label={t("checkout.decreaseCoffeeQuantity")}
                            className="flex h-8 w-8 items-center justify-center rounded-full text-brand-forest transition-colors hover:bg-white disabled:opacity-40"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-8 text-center text-sm font-bold text-brand-forest">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.id, item.quantity + 1)
                            }
                            disabled={item.quantity >= item.stock}
                            aria-label={t("checkout.increaseCoffeeQuantity")}
                            className="flex h-8 w-8 items-center justify-center rounded-full text-brand-forest transition-colors hover:bg-white disabled:opacity-40"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          aria-label={t("cart.removeItem")}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-brand-forest/10 text-brand-muted transition-colors hover:border-destructive/30 hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <p className="font-serif text-base font-extrabold text-brand-forest sm:text-lg">
                        {formatCurrency(unitPrice * item.quantity)}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Order Summary */}
            <aside className="lg:col-span-4 lg:sticky lg:top-28">
              <div className="space-y-5 rounded-3xl border border-brand-forest/10 bg-white p-6 shadow-[0_12px_36px_rgba(1,50,31,0.06)] sm:p-7">
                <h2 className="border-b border-brand-forest/10 pb-3 font-serif text-xl font-bold text-brand-forest">
                  {t("cart.cartSummary")}
                </h2>

                <div className="space-y-2.5 text-sm">
                  <div className="flex items-center justify-between text-brand-muted">
                    <span>
                      {t("cart.subtotal")} ({totalItems} {itemCountLabel})
                    </span>
                    <span className="font-bold text-brand-forest">
                      {formatCurrency(subtotal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-brand-muted">
                    <span>{t("cart.shipping")}</span>
                    <span className="text-xs font-semibold text-brand-muted">
                      {t("checkout.deliveryOrder")}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-brand-forest/10 pt-4">
                  <span className="text-base font-bold text-brand-forest">
                    {t("cart.total")}
                  </span>
                  <span className="font-serif text-xl font-extrabold text-brand-forest">
                    {formatCurrency(subtotal)}
                  </span>
                </div>

                <div className="space-y-2.5 pt-1">
                  <Link
                    href="/checkout"
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand-gold text-sm font-bold text-brand-forest shadow-sm transition-colors hover:bg-brand-gold-light"
                  >
                    <span>{t("cart.proceedToCheckout")}</span>
                    <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
                  </Link>
                  <Link
                    href="/menu"
                    className="flex h-11 w-full items-center justify-center rounded-full border border-brand-forest/15 text-sm font-semibold text-brand-forest transition-colors hover:border-brand-forest hover:bg-brand-cream"
                  >
                    {t("cart.continueShopping")}
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
