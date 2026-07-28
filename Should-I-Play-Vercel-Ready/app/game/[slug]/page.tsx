import type { Metadata } from "next";
import { notFound } from "next/navigation";
import GameDetailExperience from "@/components/GameDetailExperience";
import { getGameBySlug } from "@/data/games";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const game = getGameBySlug(slug);
  if (!game) return { title: "Game not found" };
  return {
    title: game.name,
    description: `${game.name} performance prediction, playtime, difficulty, specs, and AI fit analysis.`,
  };
}

export default async function GamePage({ params }: Props) {
  const { slug } = await params;
  const game = getGameBySlug(slug);
  if (!game) notFound();
  return <GameDetailExperience game={game} />;
}

