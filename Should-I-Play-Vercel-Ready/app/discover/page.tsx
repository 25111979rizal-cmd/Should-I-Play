import type { Metadata } from "next";
import DiscoverExperience, { type ViewMode } from "@/components/DiscoverExperience";

export const metadata: Metadata = {
  title: "Discover Games",
  description: "Search and filter a curated library of 200+ games.",
};

type DiscoverPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const validViews = new Set<ViewMode>([
  "all",
  "trending",
  "top-rated",
  "upcoming",
  "released",
  "recently-released",
  "hidden",
  "free",
  "wishlist",
  "recent",
]);

export default async function DiscoverPage({ searchParams }: DiscoverPageProps) {
  const params = await searchParams;
  const requestedView = typeof params.view === "string" ? params.view : "all";
  const initialView = validViews.has(requestedView as ViewMode)
    ? (requestedView as ViewMode)
    : "all";
  const initialSearch = typeof params.search === "string" ? params.search : "";
  const focusSearch = params.focus === "search";

  return (
    <DiscoverExperience
      initialView={initialView}
      initialSearch={initialSearch}
      focusSearch={focusSearch}
    />
  );
}
