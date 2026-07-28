export type MobileChipset = {
  name: string;
  gpu: string;
  score: number;
  platform: "Android" | "iOS";
};

export type MobileGame = {
  id: number;
  name: string;
  genre: string;
  platforms: Array<"Android" | "iOS">;
  rating: number;
  sizeGb: number;
  difficulty: "Relaxed" | "Moderate" | "Hard";
  multiplayer: boolean;
  performanceTier: number;
};

export const mobileChipsets: MobileChipset[] = [
  { name: "Snapdragon 8 Elite Gen 5", gpu: "Adreno GPU", score: 6.6, platform: "Android" },
  { name: "Snapdragon 8 Gen 5", gpu: "Adreno GPU", score: 6.1, platform: "Android" },
  { name: "Snapdragon 8 Elite", gpu: "Adreno GPU", score: 6.0, platform: "Android" },
  { name: "Snapdragon 8 Gen 3", gpu: "Adreno 750", score: 5.7, platform: "Android" },
  { name: "Snapdragon 8 Gen 2", gpu: "Adreno 740", score: 5.2, platform: "Android" },
  { name: "Snapdragon 8+ Gen 1", gpu: "Adreno 730", score: 4.7, platform: "Android" },
  { name: "Snapdragon 8 Gen 1", gpu: "Adreno 730", score: 4.4, platform: "Android" },
  { name: "Snapdragon 888", gpu: "Adreno 660", score: 4.0, platform: "Android" },
  { name: "Snapdragon 870", gpu: "Adreno 650", score: 3.7, platform: "Android" },
  { name: "Snapdragon 7+ Gen 3", gpu: "Adreno 732", score: 4.3, platform: "Android" },
  { name: "Snapdragon 7 Gen 3", gpu: "Adreno 720", score: 3.6, platform: "Android" },
  { name: "Dimensity 9500", gpu: "Arm Mali-G1 Ultra", score: 6.5, platform: "Android" },
  { name: "Dimensity 9500s", gpu: "Immortalis-G925", score: 6.2, platform: "Android" },
  { name: "Dimensity 9400+", gpu: "Immortalis-G925", score: 6.1, platform: "Android" },
  { name: "Dimensity 9400", gpu: "Immortalis-G925", score: 5.9, platform: "Android" },
  { name: "Dimensity 9300", gpu: "Immortalis-G720", score: 5.6, platform: "Android" },
  { name: "Dimensity 9200", gpu: "Immortalis-G715", score: 5.0, platform: "Android" },
  { name: "Dimensity 8300", gpu: "Mali-G615", score: 4.4, platform: "Android" },
  { name: "Dimensity 8200", gpu: "Mali-G610", score: 4.0, platform: "Android" },
  { name: "Dimensity 7300", gpu: "Mali-G615", score: 3.5, platform: "Android" },
  { name: "Exynos 2600", gpu: "Xclipse 960", score: 6.3, platform: "Android" },
  { name: "Exynos 2500", gpu: "Xclipse 950", score: 5.7, platform: "Android" },
  { name: "Exynos 2400", gpu: "Xclipse 940", score: 5.0, platform: "Android" },
  { name: "Google Tensor G4", gpu: "Mali-G715", score: 4.2, platform: "Android" },
  { name: "Apple A19 Pro", gpu: "Apple 6-core GPU", score: 6.7, platform: "iOS" },
  { name: "Apple A18 Pro", gpu: "Apple 6-core GPU", score: 6.2, platform: "iOS" },
  { name: "Apple A17 Pro", gpu: "Apple 6-core GPU", score: 5.7, platform: "iOS" },
  { name: "Apple A16 Bionic", gpu: "Apple 5-core GPU", score: 5.1, platform: "iOS" },
  { name: "Apple A15 Bionic", gpu: "Apple 5-core GPU", score: 4.7, platform: "iOS" },
  { name: "Apple A14 Bionic", gpu: "Apple 4-core GPU", score: 4.1, platform: "iOS" },
];

const mobileSeeds: Array<Omit<MobileGame, "id">> = [
  { name: "Genshin Impact", genre: "Action RPG", platforms: ["Android", "iOS"], rating: 86, sizeGb: 32, difficulty: "Moderate", multiplayer: true, performanceTier: 4 },
  { name: "Honkai: Star Rail", genre: "RPG", platforms: ["Android", "iOS"], rating: 88, sizeGb: 28, difficulty: "Moderate", multiplayer: false, performanceTier: 4 },
  { name: "Wuthering Waves", genre: "Action RPG", platforms: ["Android", "iOS"], rating: 84, sizeGb: 24, difficulty: "Hard", multiplayer: true, performanceTier: 5 },
  { name: "Zenless Zone Zero", genre: "Action RPG", platforms: ["Android", "iOS"], rating: 87, sizeGb: 26, difficulty: "Moderate", multiplayer: false, performanceTier: 5 },
  { name: "PUBG Mobile", genre: "Battle Royale", platforms: ["Android", "iOS"], rating: 85, sizeGb: 12, difficulty: "Hard", multiplayer: true, performanceTier: 3 },
  { name: "Call of Duty: Mobile", genre: "Shooter", platforms: ["Android", "iOS"], rating: 88, sizeGb: 18, difficulty: "Hard", multiplayer: true, performanceTier: 3 },
  { name: "Mobile Legends: Bang Bang", genre: "MOBA", platforms: ["Android", "iOS"], rating: 84, sizeGb: 10, difficulty: "Hard", multiplayer: true, performanceTier: 2 },
  { name: "League of Legends: Wild Rift", genre: "MOBA", platforms: ["Android", "iOS"], rating: 87, sizeGb: 9, difficulty: "Hard", multiplayer: true, performanceTier: 3 },
  { name: "Honor of Kings", genre: "MOBA", platforms: ["Android", "iOS"], rating: 84, sizeGb: 8, difficulty: "Hard", multiplayer: true, performanceTier: 2 },
  { name: "Arena Breakout", genre: "Extraction Shooter", platforms: ["Android", "iOS"], rating: 82, sizeGb: 12, difficulty: "Hard", multiplayer: true, performanceTier: 4 },
  { name: "Minecraft", genre: "Sandbox", platforms: ["Android", "iOS"], rating: 94, sizeGb: 2, difficulty: "Relaxed", multiplayer: true, performanceTier: 2 },
  { name: "Terraria", genre: "Sandbox", platforms: ["Android", "iOS"], rating: 93, sizeGb: 1, difficulty: "Moderate", multiplayer: true, performanceTier: 1 },
  { name: "Stardew Valley", genre: "Simulation", platforms: ["Android", "iOS"], rating: 96, sizeGb: 1, difficulty: "Relaxed", multiplayer: false, performanceTier: 1 },
  { name: "Dead Cells", genre: "Roguelike", platforms: ["Android", "iOS"], rating: 93, sizeGb: 3, difficulty: "Hard", multiplayer: false, performanceTier: 2 },
  { name: "Vampire Survivors", genre: "Roguelike", platforms: ["Android", "iOS"], rating: 94, sizeGb: 1, difficulty: "Relaxed", multiplayer: false, performanceTier: 1 },
  { name: "Balatro", genre: "Strategy", platforms: ["Android", "iOS"], rating: 96, sizeGb: 1, difficulty: "Moderate", multiplayer: false, performanceTier: 1 },
  { name: "Monument Valley 2", genre: "Puzzle", platforms: ["Android", "iOS"], rating: 91, sizeGb: 1, difficulty: "Relaxed", multiplayer: false, performanceTier: 1 },
  { name: "Brawl Stars", genre: "Action", platforms: ["Android", "iOS"], rating: 86, sizeGb: 3, difficulty: "Moderate", multiplayer: true, performanceTier: 1 },
  { name: "Clash Royale", genre: "Strategy", platforms: ["Android", "iOS"], rating: 85, sizeGb: 1, difficulty: "Moderate", multiplayer: true, performanceTier: 1 },
  { name: "Asphalt Legends Unite", genre: "Racing", platforms: ["Android", "iOS"], rating: 83, sizeGb: 7, difficulty: "Moderate", multiplayer: true, performanceTier: 3 },
  { name: "EA SPORTS FC Mobile", genre: "Sports", platforms: ["Android", "iOS"], rating: 80, sizeGb: 4, difficulty: "Moderate", multiplayer: true, performanceTier: 2 },
  { name: "Sky: Children of the Light", genre: "Adventure", platforms: ["Android", "iOS"], rating: 91, sizeGb: 4, difficulty: "Relaxed", multiplayer: true, performanceTier: 3 },
  { name: "Pokémon GO", genre: "Adventure", platforms: ["Android", "iOS"], rating: 82, sizeGb: 2, difficulty: "Relaxed", multiplayer: true, performanceTier: 2 },
  { name: "Roblox", genre: "Sandbox", platforms: ["Android", "iOS"], rating: 82, sizeGb: 2, difficulty: "Relaxed", multiplayer: true, performanceTier: 2 },
];

export const mobileGames: MobileGame[] = mobileSeeds.map((game, index) => ({
  ...game,
  id: index + 1,
}));
