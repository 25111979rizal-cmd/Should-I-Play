import type { Metadata } from "next";
import { Suspense } from "react";
import CompareExperience from "@/components/CompareExperience";

export const metadata: Metadata = {
  title: "Compare Games",
  description: "Compare game prices, playtimes, difficulty, ratings, features, and predicted PC performance.",
};

export default function ComparePage() {
  return (
    <Suspense fallback={<div className="page-skeleton" />}>
      <CompareExperience />
    </Suspense>
  );
}

