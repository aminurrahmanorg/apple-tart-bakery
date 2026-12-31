"use client";

import { CakeSlice, CalendarCheck, Croissant, Wheat } from "lucide-react";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";

const HIGHLIGHTS = [
  {
    icon: Croissant,
    title: "coffee.highlights.beansTitle",
    subtitle: "coffee.highlights.beansSubtitle",
  },
  {
    icon: Wheat,
    title: "coffee.highlights.roastTitle",
    subtitle: "coffee.highlights.roastSubtitle",
  },
  {
    icon: CakeSlice,
    title: "coffee.highlights.workspaceTitle",
    subtitle: "coffee.highlights.workspaceSubtitle",
  },
  {
    icon: CalendarCheck,
    title: "coffee.highlights.bookingTitle",
    subtitle: "coffee.highlights.bookingSubtitle",
  },
];

export function CoffeeHighlightsStrip() {
  const { t } = useSiteSettings();

  return (
    <section className="w-full bg-brand-cream px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl border-y border-brand-forest/10 py-5">
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex flex-col items-center gap-3 text-center sm:flex-row sm:text-start">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-brand-forest/20 text-brand-forest">
                  <Icon className="h-5 w-5" strokeWidth={1.8} />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold leading-snug text-brand-forest">{t(item.title)}</span>
                  <span className="mt-1 block text-xs leading-relaxed text-brand-muted">{t(item.subtitle)}</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
