import { games, type Game } from "@/data/games";

export type BenchmarkReport = {
  id: string;
  gameSlug: string;
  cpu: string;
  gpu: string;
  ram: number;
  resolution: string;
  preset: "Low" | "Medium" | "High" | "Ultra";
  upscaling: "Off" | "DLSS" | "FSR" | "XeSS";
  frameGeneration: boolean;
  averageFps: number;
  onePercentLow: number;
  verified: boolean;
  submittedAt: string;
};

const benchmarkGames = [
  "cyberpunk-2077",
  "elden-ring",
  "baldur-s-gate-3",
  "forza-horizon-5",
  "helldivers-2",
  "black-myth-wukong",
  "red-dead-redemption-2",
  "counter-strike-2",
  "hogwarts-legacy",
  "resident-evil-4",
  "starfield",
  "monster-hunter-world",
];

const rigs = [
  ["Intel Core i5-12400F", "NVIDIA GeForce RTX 3060 12GB", 16],
  ["AMD Ryzen 5 5600", "AMD Radeon RX 6600", 16],
  ["AMD Ryzen 7 7800X3D", "NVIDIA GeForce RTX 4070 SUPER", 32],
  ["Intel Core i7-13700K", "AMD Radeon RX 7800 XT", 32],
  ["Intel Core i5-10400F", "NVIDIA GeForce GTX 1660 SUPER", 16],
  ["AMD Ryzen 5 7600", "Intel Arc B580 12GB", 32],
] as const;

export const seededBenchmarks: BenchmarkReport[] = benchmarkGames.flatMap(
  (gameSlug, gameIndex) =>
    [0, 1].map((variant) => {
      const rig = rigs[(gameIndex + variant * 2) % rigs.length];
      const game = games.find((candidate) => candidate.slug === gameSlug);
      const tier = game?.performanceTier ?? 3;
      const rigPower = (gameIndex + variant * 3) % rigs.length;
      const averageFps = Math.max(32, 66 + rigPower * 12 - tier * 7 - variant * 5);
      return {
        id: `seed-${gameIndex}-${variant}`,
        gameSlug,
        cpu: rig[0],
        gpu: rig[1],
        ram: rig[2],
        resolution: variant === 0 ? "1920×1080 (1080p)" : "2560×1440 (1440p)",
        preset: variant === 0 ? "High" : "Ultra",
        upscaling: variant === 0 ? "Off" : gameIndex % 2 ? "FSR" : "DLSS",
        frameGeneration: variant === 1 && gameIndex % 3 === 0,
        averageFps,
        onePercentLow: Math.round(averageFps * 0.76),
        verified: gameIndex % 4 !== 1,
        submittedAt: `2026-07-${String(8 + gameIndex).padStart(2, "0")}`,
      } satisfies BenchmarkReport;
    }),
);

export const benchmarkGameOptions = benchmarkGames
  .map((slug) => games.find((game) => game.slug === slug))
  .filter((game): game is Game => Boolean(game));
