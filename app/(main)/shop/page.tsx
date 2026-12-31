import { redirect } from "next/navigation";

// keep ?category= and ?filter= when sending /shop links to the menu
export default async function page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const query = new URLSearchParams(await searchParams).toString();
  redirect(query ? `/menu?${query}` : "/menu");
}
