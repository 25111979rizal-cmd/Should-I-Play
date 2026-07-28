import type { Metadata } from "next";
import RankingsExperience from "@/components/RankingsExperience";

export const metadata: Metadata = {
  title: "Game Tier List & GOTY",
  description:
    "Community-driven game tier list, Should I Play GOTY categories, and a separate official awards archive.",
};

export default function RankingsPage() {
  return <RankingsExperience />;
}
