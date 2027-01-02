import ShopPage from "@/components/main/Shop";
import { Suspense } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Menu",
  description: "Browse our menu.",
};

export default function page() {
  return (
    <Suspense fallback={<div className="p-8 text-center py-16">Loading...</div>}>
      <ShopPage />
    </Suspense>
  );
}
