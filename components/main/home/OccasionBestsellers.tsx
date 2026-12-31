"use client";

import { useCart } from "@/contexts/CartContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { useProducts } from "@/hooks/useShopData";
import { ArrowRight, ShoppingCart, Star } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function OccasionBestsellers() {
  const { data: products = [] } = useProducts();
  const { lang } = useLanguage();
  const { t, formatCurrency } = useSiteSettings();
  const { addItem } = useCart();
  const router = useRouter();
  const isArabic = lang === "ar";

  if (products.length === 0) return null;

  // marked best sellers first; top up with the newest so the row is never half empty
  const marked = products.filter((p) => p.is_best_seller);
  const picks = [...marked, ...products.filter((p) => !p.is_best_seller)].slice(0, 4);

  return (
    <section className="w-full bg-brand-cream px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="min-w-0">
          <div className="mb-4 flex items-end justify-between gap-4">
            <h2 className="font-serif text-2xl font-bold text-brand-forest sm:text-3xl">
              {isArabic ? "الأكثر مبيعاً" : "Our bestsellers"}
            </h2>
            <Link href="/shop" className="flex items-center gap-1.5 whitespace-nowrap text-sm font-bold text-brand-forest hover:text-brand-gold-dark">
              {isArabic ? "كل المنتجات" : "View all"}
              <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            {picks.map((product) => {
              const href = `/products/${product.slug || product.id}`;
              const name = (isArabic && product.name_ar) || product.name;
              const onSale = product.sale_price !== null && product.sale_price < product.price;
              const soldOut = product.stock <= 0 && !product.has_variants;
              const handleAdd = () => {
                // products with options are chosen on the details page
                if (product.has_variants) return router.push(href);
                addItem({
                  id: product.id,
                  name: product.name,
                  price: product.price,
                  salePrice: product.sale_price || undefined,
                  image: product.images?.[0] || "/placeholder.png",
                  quantity: 1,
                  stock: product.stock ?? 99,
                });
                toast.success(t("product.addedToCart"), {
                  description: name,
                  action: { label: isArabic ? "إتمام الطلب" : "Checkout", onClick: () => router.push("/checkout") },
                });
              };
              const handleBuyNow = () => {
                if (product.has_variants) return router.push(href);
                addItem({
                  id: product.id,
                  name: product.name,
                  price: product.price,
                  salePrice: product.sale_price || undefined,
                  image: product.images?.[0] || "/placeholder.png",
                  quantity: 1,
                  stock: product.stock ?? 99,
                });
                router.push("/checkout");
              };
              return (
                <article key={product.id} className="group flex flex-col overflow-hidden rounded-2xl bg-white p-2 shadow-[0_10px_28px_rgba(1,50,31,0.08)]">
                  <Link href={href} className="block">
                    <div className="aspect-square overflow-hidden rounded-xl bg-brand-cream-soft">
                      <img src={product.images?.[0] || "/placeholder.png"} alt={name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    </div>
                    <h3 className="mt-3 line-clamp-2 min-h-10 px-1 text-sm font-bold leading-5 text-brand-forest">{name}</h3>
                  </Link>
                  {!!product.rating && (
                    <p className="mt-1 flex items-center gap-1 px-1 text-xs text-brand-muted">
                      <Star className="h-3.5 w-3.5 fill-brand-gold text-brand-gold" />
                      {Number(product.rating).toFixed(1)}
                    </p>
                  )}
                  <div className="mt-auto flex items-center justify-between gap-2 px-1 pb-1 pt-2">
                    <p className="min-w-0 text-sm font-extrabold text-brand-forest sm:text-base">
                      {formatCurrency(onSale ? product.sale_price! : product.price)}
                      {onSale && <span className="block text-xs font-medium text-brand-muted line-through">{formatCurrency(product.price)}</span>}
                    </p>
                    <button type="button" onClick={handleAdd} disabled={soldOut} aria-label={`${t("product.addToCart")} ${name}`} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-forest text-brand-gold transition-colors hover:bg-brand-forest-soft disabled:opacity-40">
                      <ShoppingCart className="h-4 w-4" />
                    </button>
                  </div>
                  <button type="button" onClick={handleBuyNow} disabled={soldOut} className="mt-1 h-10 w-full rounded-xl bg-brand-gold text-sm font-bold text-brand-forest transition-colors hover:bg-brand-gold-light disabled:opacity-40">
                    {t("product.buyNow")}
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
