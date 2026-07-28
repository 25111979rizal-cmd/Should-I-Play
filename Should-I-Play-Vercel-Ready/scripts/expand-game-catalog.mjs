import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = process.cwd();
const gamesPath = resolve(root, "data/games.ts");
const upcomingPath = resolve(root, "data/upcoming-seeds.ts");
const metadataPath = resolve(root, "data/steam-metadata.generated.ts");
const additionalPath = resolve(root, "data/additional-games.generated.ts");

const targetCatalogSize = 400;
const concurrency = 10;
const maxAttempts = 2;

const gamesSource = await readFile(gamesPath, "utf8");
const upcomingSource = await readFile(upcomingPath, "utf8");
const existingMetadataSource = await readFile(metadataPath, "utf8").catch(() => "");

const baseGames = [...gamesSource.matchAll(/^\s*\["([^"]+)",\s*(\d+),/gm)].map(
  ([, name, appId]) => ({ name, appId: Number(appId) }),
);
const upcomingIds = [...upcomingSource.matchAll(/appId:\s*(\d+)/g)].map(
  ([, appId]) => Number(appId),
);
const upcomingNames = [...upcomingSource.matchAll(/name:\s*"([^"]+)"/g)].map(
  ([, name]) => name,
);
const upcomingGames = upcomingIds.map((appId, index) => ({
  appId,
  name: upcomingNames[index] || `Upcoming game ${appId}`,
}));

const existingIds = new Set(
  [...baseGames, ...upcomingGames].map(({ appId }) => appId),
);
const existingNames = new Set(
  [...baseGames, ...upcomingGames].map(({ name }) => name.trim().toLowerCase()),
);
const additionalNeeded = targetCatalogSize - existingIds.size;

if (additionalNeeded <= 0) {
  throw new Error(`Catalog already has ${existingIds.size} games.`);
}

const existingMetadata = new Map(
  [...existingMetadataSource.matchAll(/^\s*(\d+):\s*(\{.*\}),$/gm)].map(
    ([, appId, value]) => [Number(appId), JSON.parse(value)],
  ),
);

const wait = (milliseconds) =>
  new Promise((resolveWait) => setTimeout(resolveWait, milliseconds));

const requestJson = async (url, label) => {
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12_000);

    try {
      const response = await fetch(url, {
        headers: { "user-agent": "ShouldIPlayCatalog/2.0" },
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      if (attempt === maxAttempts) {
        console.warn(`Skipped ${label}: ${error.message}`);
        return null;
      }
      await wait(350 * attempt);
    } finally {
      clearTimeout(timeout);
    }
  }

  return null;
};

const requestApp = async (appId) => {
  const body = await requestJson(
    `https://store.steampowered.com/api/appdetails?appids=${appId}&cc=id&l=en`,
    `Steam app ${appId}`,
  );
  const record = body?.[String(appId)];
  return record?.success && record.data ? record.data : null;
};

const steamSpyBody = await requestJson(
  "https://steamspy.com/api.php?request=all&page=0",
  "SteamSpy catalog page",
);

if (!steamSpyBody) throw new Error("Unable to read the public popularity catalog.");

const excludedNamePattern =
  /\b(soundtrack|dedicated server|playtest|benchmark|test server|sdk|editor|artbook)\b/i;
const excludedGenrePattern =
  /\b(animation & modeling|video production|utilities|design & illustration|web publishing|education|software training|audio production|photo editing)\b/i;

const candidates = Object.values(steamSpyBody).filter(
  (item) =>
    item?.appid &&
    item?.name &&
    !existingIds.has(Number(item.appid)) &&
    !existingNames.has(String(item.name).trim().toLowerCase()) &&
    !excludedNamePattern.test(String(item.name)),
);

const accepted = [];
const acceptedIds = new Set();
const acceptedNames = new Set(existingNames);
const detailById = new Map();
let candidateCursor = 0;

const candidateWorker = async () => {
  while (accepted.length < additionalNeeded && candidateCursor < candidates.length) {
    const candidate = candidates[candidateCursor];
    candidateCursor += 1;
    const appId = Number(candidate.appid);
    const data = await requestApp(appId);
    const normalizedName = data?.name?.trim().toLowerCase();

    if (
      !data ||
      data.type !== "game" ||
      data.release_date?.coming_soon ||
      !normalizedName ||
      acceptedIds.has(appId) ||
      acceptedNames.has(normalizedName) ||
      excludedNamePattern.test(data.name) ||
      (data.genres || []).some((genre) =>
        excludedGenrePattern.test(genre.description),
      )
    ) {
      continue;
    }

    acceptedIds.add(appId);
    acceptedNames.add(normalizedName);
    accepted.push({ appId, data, popularity: candidate });
    detailById.set(appId, data);
  }
};

await Promise.all(Array.from({ length: concurrency }, candidateWorker));
accepted.splice(additionalNeeded);

if (accepted.length < additionalNeeded) {
  throw new Error(
    `Only found ${accepted.length}/${additionalNeeded} suitable released games.`,
  );
}

console.log(`Selected ${accepted.length} additional released games.`);

const refreshGames = [...baseGames, ...upcomingGames].filter(
  ({ appId }) => !detailById.has(appId),
);
let refreshCursor = 0;

const refreshWorker = async () => {
  while (refreshCursor < refreshGames.length) {
    const game = refreshGames[refreshCursor];
    refreshCursor += 1;
    const data = await requestApp(game.appId);
    if (data) detailById.set(game.appId, data);
  }
};

await Promise.all(Array.from({ length: concurrency }, refreshWorker));

const mapMetadata = (appId, data) => {
  if (!data) {
    return {
      releaseDate: "",
      comingSoon: false,
      publisher: "",
      platforms: [],
      screenshots: [],
      gameplayVideo: "",
      gameplayPoster: "",
      gameplayName: "",
      ...(existingMetadata.get(appId) ?? {}),
    };
  }

  const movie =
    data.movies?.find((item) => item.highlight) ??
    data.movies?.[0] ??
    null;

  return {
    releaseDate: data.release_date?.date || "",
    comingSoon: Boolean(data.release_date?.coming_soon),
    publisher: data.publishers?.[0] || "",
    platforms: Object.entries(data.platforms || {})
      .filter(([, supported]) => supported)
      .map(([platform]) => platform),
    screenshots: (data.screenshots || [])
      .slice(0, 3)
      .map((item) => item.path_full)
      .filter(Boolean),
    gameplayVideo: movie?.hls_h264 || "",
    gameplayPoster: movie?.thumbnail || data.header_image || "",
    gameplayName: movie?.name || "",
  };
};

const categoryTagMap = new Map([
  ["Single-player", "Singleplayer"],
  ["Multi-player", "Multiplayer"],
  ["Online Co-op", "Co-op"],
  ["LAN Co-op", "Co-op"],
  ["Online PvP", "PvP"],
  ["LAN PvP", "PvP"],
  ["Shared/Split Screen", "Split Screen"],
  ["Full controller support", "Controller"],
  ["Partial Controller Support", "Controller"],
]);

const genreDefaults = {
  "Action RPG": 42,
  Action: 22,
  Adventure: 18,
  Casual: 12,
  Horror: 12,
  MMO: 120,
  Racing: 28,
  RPG: 55,
  Simulation: 70,
  Sports: 35,
  Strategy: 60,
};

const resolveGenre = (descriptions) => {
  const values = descriptions.map((value) => value.toLowerCase());
  if (values.some((value) => value.includes("massively multiplayer"))) return "MMO";
  if (values.includes("racing")) return "Racing";
  if (values.includes("sports")) return "Sports";
  if (values.includes("strategy")) return "Strategy";
  if (values.includes("simulation")) return "Simulation";
  if (values.includes("rpg") && values.includes("action")) return "Action RPG";
  if (values.includes("rpg")) return "RPG";
  if (values.includes("horror")) return "Horror";
  if (values.includes("adventure")) return "Adventure";
  if (values.includes("action")) return "Action";
  return "Casual";
};

const resolveDifficulty = (genre, multiplayer, index) => {
  if (["MMO", "Strategy", "Action RPG"].includes(genre)) return "Hard";
  if (genre === "Horror") return index % 3 === 0 ? "Brutal" : "Hard";
  if (["Casual", "Simulation"].includes(genre)) return "Relaxed";
  if (multiplayer) return index % 4 === 0 ? "Brutal" : "Hard";
  return index % 5 === 0 ? "Hard" : "Moderate";
};

const additionalSeeds = accepted.map(({ appId, data, popularity }, index) => {
  const genreDescriptions = (data.genres || []).map((item) => item.description);
  const genre = resolveGenre(genreDescriptions);
  const categoryDescriptions = (data.categories || []).map(
    (item) => item.description,
  );
  const multiplayer = categoryDescriptions.some((value) =>
    /(multi-player|co-op|pvp)/i.test(value),
  );
  const tags = [
    ...genreDescriptions,
    ...categoryDescriptions.map((value) => categoryTagMap.get(value)).filter(Boolean),
    multiplayer ? "Online" : "Story Rich",
    "PC",
  ]
    .filter(Boolean)
    .filter((value, position, values) => values.indexOf(value) === position)
    .slice(0, 5);

  while (tags.length < 3) tags.push(`Game ${tags.length + 1}`);

  const positive = Number(popularity.positive || 0);
  const negative = Number(popularity.negative || 0);
  const totalReviews = positive + negative;
  const rating =
    totalReviews > 0
      ? Math.max(55, Math.min(98, Math.round((positive / totalReviews) * 100)))
      : 78 + (index % 14);
  const averageHours = Math.round(Number(popularity.average_forever || 0) / 60);
  const playtime = Math.max(
    3,
    Math.min(200, averageHours || genreDefaults[genre] || 20),
  );
  const price = data.is_free
    ? 0
    : data.price_overview?.final
      ? Math.round(data.price_overview.final / 100)
      : [89999, 149999, 249999, 399000][index % 4];

  return [
    data.name,
    appId,
    genre,
    data.developers?.[0] || popularity.developer || "Independent Studio",
    price,
    playtime,
    resolveDifficulty(genre, multiplayer, index),
    rating,
    tags.join(","),
    multiplayer,
  ];
});

const seedLines = additionalSeeds.map(
  (seed) => `  ${JSON.stringify(seed)},`,
);
const additionalOutput = `// Generated by scripts/expand-game-catalog.mjs.
// Popular released titles are selected from a free public catalog, then
// validated and enriched against their public Steam store records.

import type { GameSeed } from "@/data/games";

export const ADDITIONAL_SEEDS = [
${seedLines.join("\n")}
] satisfies GameSeed[];
`;

const metadataIds = [
  ...baseGames.map(({ appId }) => appId),
  ...accepted.map(({ appId }) => appId),
  ...upcomingGames.map(({ appId }) => appId),
];
const metadataLines = [...new Set(metadataIds)]
  .sort((a, b) => a - b)
  .map(
    (appId) =>
      `  ${appId}: ${JSON.stringify(mapMetadata(appId, detailById.get(appId)))},`,
  );
const metadataOutput = `// Generated by scripts/expand-game-catalog.mjs.
// Runtime pages read this static file and make no Steam API request.

export type SteamMetadata = {
  releaseDate: string;
  comingSoon: boolean;
  publisher: string;
  platforms: string[];
  screenshots: string[];
  gameplayVideo: string;
  gameplayPoster: string;
  gameplayName: string;
};

export const steamMetadataGeneratedAt = ${JSON.stringify(
  new Date().toISOString().slice(0, 10),
)};

export const steamMetadata: Record<number, SteamMetadata> = {
${metadataLines.join("\n")}
};
`;

await writeFile(additionalPath, additionalOutput, "utf8");
await writeFile(metadataPath, metadataOutput, "utf8");

console.log(
  `Catalog ready: ${baseGames.length} base + ${accepted.length} additional + ${upcomingGames.length} upcoming = ${targetCatalogSize}.`,
);
