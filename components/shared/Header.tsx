"use client";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useCart } from "@/contexts/CartContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { useStoreSettings } from "@/hooks/useStoreSettings";
import { Menu, ShoppingCart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const NAV_LINKS = [
  { key: "home", href: "/" },
  { key: "menu", href: "/menu" },
  { key: "story", href: "/about" },
  { key: "contact", href: "/contact" },
];

export function Header() {
  const { data: storeSettings } = useStoreSettings();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { lang, setLang, t } = useLanguage();
  const { t: translate } = useSiteSettings();
  const { totalItems } = useCart();

  const storeName = storeSettings?.store_name || "Apple Tart";

  return (
    <header className="sticky top-0 z-50 w-full border-b border-brand-gold/20 bg-brand-forest text-white">
      <div className="mx-auto flex h-[72px] max-w-[1600px] items-center justify-between gap-4 px-5 sm:px-8 lg:h-[88px] lg:px-7">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <Image
            src="/brand/apple-tart-horizontal.png"
            alt={storeName}
            width={210}
            height={56}
            priority
            className="h-10 w-auto object-contain sm:h-12"
          />
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-8 lg:flex xl:gap-12">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.key}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`text-[15px] font-bold text-white transition-colors hover:text-brand-gold ${
                  active ? "text-brand-gold" : ""
                }`}
              >
                {t(link.key)}
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          <select
            aria-label="Website language"
            value={lang}
            onChange={(event) => setLang(event.target.value === "ar" ? "ar" : "en")}
            className="rounded border border-white/20 bg-brand-forest px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10"
          >
            <option value="en">English</option>
            <option value="ar">العربية</option>
          </select>
          <Link
            href="/cart"
            aria-label={translate("common.cart")}
            aria-current={pathname === "/cart" ? "page" : undefined}
            className={`relative flex h-[46px] items-center gap-2 rounded-full border px-4 text-sm font-bold transition-colors ${
              pathname === "/cart"
                ? "border-brand-gold bg-white/10 text-brand-gold"
                : "border-white/20 bg-white/5 text-white hover:border-brand-gold/60 hover:bg-white/10 hover:text-brand-gold"
            }`}
          >
            <ShoppingCart className="h-4 w-4 text-brand-gold" />
            <span>{translate("common.cart")}</span>
            {totalItems > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-gold px-1.5 text-[11px] font-extrabold text-brand-forest">
                {totalItems}
              </span>
            )}
          </Link>
          <Link
            href="/checkout"
            className="flex h-[46px] items-center justify-center rounded-full bg-brand-gold px-6 text-sm font-bold text-brand-forest transition-colors hover:bg-brand-gold-light"
          >
            {t("reservation")}
          </Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <Link
            href="/cart"
            aria-label={translate("common.cart")}
            aria-current={pathname === "/cart" ? "page" : undefined}
            className={`relative flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
              pathname === "/cart"
                ? "border-brand-gold bg-white/10 text-brand-gold"
                : "border-white/20 bg-white/5 text-white hover:bg-white/10"
            }`}
          >
            <ShoppingCart className="h-5 w-5 text-brand-gold" />
            {totalItems > 0 && (
              <span className="absolute -end-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-gold px-1 text-[10px] font-extrabold text-brand-forest">
                {totalItems}
              </span>
            )}
          </Link>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/10 hover:text-white" aria-label="Open menu">
                <Menu className="size-6" strokeWidth={2.5} />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[85vw] max-w-xs border-white/10 bg-brand-forest text-white">
              <div className="flex flex-col gap-5 pt-8">
                <div className="flex flex-col gap-5 px-5">
                  {NAV_LINKS.map((link) => (
                    <SheetClose asChild key={link.key}>
                      <Link href={link.href} className="rounded-lg px-2 py-2 text-base font-bold text-white transition-colors hover:bg-white/5 hover:text-brand-gold">
                        {t(link.key)}
                      </Link>
                    </SheetClose>
                  ))}
                  <select
                    aria-label="Website language"
                    value={lang}
                    onChange={(event) => setLang(event.target.value === "ar" ? "ar" : "en")}
                    className="self-start rounded border border-white/20 bg-brand-forest px-3 py-2 text-sm font-medium text-white hover:bg-white/10"
                  >
                    <option value="en">English</option>
                    <option value="ar">العربية</option>
                  </select>
                </div>
                <div className="mt-2 flex flex-col gap-4 border-t border-white/10 pt-5">
                  <SheetClose asChild>
                    <Link href="/checkout" className="rounded-full bg-brand-gold px-4 py-3 text-center text-sm font-bold text-brand-forest hover:bg-brand-gold-light">
                      {t("reservation")}
                    </Link>
                  </SheetClose>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
