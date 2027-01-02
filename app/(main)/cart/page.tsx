import CartPage from "@/components/main/CartPage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shopping Cart",
  description: "Review your selected bakery items and proceed to checkout.",
};

export default function page() {
  return <CartPage />;
}
