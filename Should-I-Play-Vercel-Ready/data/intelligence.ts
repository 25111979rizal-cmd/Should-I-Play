import { games, type Game } from "@/data/games";

export type GameTier = "S" | "A" | "B" | "C" | "D";

export type RankedGame = {
  game: Game;
  score: number;
  tier: GameTier;
};

export const calculateTierScore = (game: Game) => {
  const scores = game.communityScores;
  return Math.round(
    game.rating * 0.24 +
      scores.gameplay * 0.22 +
      scores.story * 0.12 +
      scores.graphics * 0.1 +
      scores.replayability * 0.14 +
      scores.optimization * 0.12 +
      game.popularityScore * 0.06,
  );
};

export const getGameTier = (score: number): GameTier => {
  if (score >= 92) return "S";
  if (score >= 87) return "A";
  if (score >= 81) return "B";
  if (score >= 74) return "C";
  return "D";
};

export const rankedGames: RankedGame[] = games
  .filter((game) => !game.upcoming)
  .map((game) => {
    const score = calculateTierScore(game);
    return { game, score, tier: getGameTier(score) };
  })
  .sort((a, b) => b.score - a.score || b.game.rating - a.game.rating);

export const gamesByTier = (["S", "A", "B", "C", "D"] as GameTier[]).reduce(
  (collection, tier) => {
    collection[tier] = rankedGames.filter((item) => item.tier === tier);
    return collection;
  },
  {} as Record<GameTier, RankedGame[]>,
);

export const releaseCalendar = games
  .filter((game) => game.upcoming)
  .sort((a, b) => {
    if (!a.releaseDateISO && !b.releaseDateISO) {
      return b.hypeScore - a.hypeScore;
    }
    if (!a.releaseDateISO) return 1;
    if (!b.releaseDateISO) return -1;
    return a.releaseDateISO.localeCompare(b.releaseDateISO);
  });

export const mostAnticipatedGames = [...releaseCalendar]
  .sort((a, b) => b.hypeScore - a.hypeScore)
  .slice(0, 12);

export const hiddenGemGames = games
  .filter(
    (game) =>
      !game.status.includes("trending") &&
      game.rating >= 90 &&
      game.popularityScore < 84,
  )
  .sort((a, b) => b.rating - a.rating)
  .slice(0, 16);

export const recentlyReleasedGames = games
  .filter((game) => !game.upcoming && game.releaseYear >= 2024)
  .sort((a, b) => b.releaseYear - a.releaseYear || b.rating - a.rating)
  .slice(0, 16);

export const getCommunityWinner = (
  predicate: (game: Game) => boolean = () => true,
) =>
  rankedGames.find((item) => predicate(item.game))?.game ?? rankedGames[0].game;

export const platformCounts = games.reduce<Record<string, number>>(
  (counts, game) => {
    game.platforms.forEach((platform) => {
      counts[platform] = (counts[platform] ?? 0) + 1;
    });
    return counts;
  },
  {},
);

export const catalogUpdatedAt = games[0]?.source.lastUpdated ?? "2026-07-28";
