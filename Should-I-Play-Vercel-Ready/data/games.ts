import {
  steamMetadata,
  steamMetadataGeneratedAt,
} from "@/data/steam-metadata.generated";
import { ADDITIONAL_SEEDS } from "@/data/additional-games.generated";
import { UPCOMING_SEEDS } from "@/data/upcoming-seeds";

export type GameDifficulty = "Relaxed" | "Moderate" | "Hard" | "Brutal";
export type GameStatus = "trending" | "top-rated" | "upcoming" | "free";

export type Game = {
  id: number;
  slug: string;
  appId: number;
  name: string;
  cover: string;
  hero: string;
  screenshots: string[];
  genre: string;
  genres: string[];
  tags: string[];
  developer: string;
  publisher: string;
  releaseDate: string;
  releaseDateISO: string | null;
  releaseYear: number;
  rating: number;
  communityScores: {
    gameplay: number;
    story: number;
    graphics: number;
    replayability: number;
    optimization: number;
  };
  popularityScore: number;
  hypeScore: number;
  price: number;
  originalPrice: number;
  priceUpdatedAt: string;
  priceKind: "free" | "last-known" | "tba";
  platforms: string[];
  estimatedPlaytime: number;
  difficulty: GameDifficulty;
  steamLink: string;
  epicLink: string;
  officialWebsite: string;
  trailer: string;
  gameplayVideo: string | null;
  gameplayPoster: string;
  gameplayLink: string;
  gameplayTitle: string;
  minimumSpec: {
    cpu: string;
    gpu: string;
    ram: string;
    storage: string;
  };
  recommendedSpec: {
    cpu: string;
    gpu: string;
    ram: string;
    storage: string;
  };
  multiplayer: boolean;
  controllerSupport: "Full" | "Partial" | "No";
  steamDeck: "Verified" | "Playable" | "Unsupported";
  performanceTier: number;
  description: string;
  pros: string[];
  cons: string[];
  status: GameStatus[];
  isFree: boolean;
  upcoming: boolean;
  source: {
    type: "steam-public";
    sourceId: string;
    lastUpdated: string;
  };
};

export type GameSeed = [
  name: string,
  appId: number,
  genre: string,
  developer: string,
  price: number,
  playtime: number,
  difficulty: GameDifficulty,
  rating: number,
  tags: string,
  multiplayer?: boolean,
];

const SEEDS: GameSeed[] = [
  ["Cyberpunk 2077", 1091500, "RPG", "CD PROJEKT RED", 699000, 62, "Hard", 92, "Open World,Sci-fi,Story Rich", false],
  ["Baldur's Gate 3", 1086940, "RPG", "Larian Studios", 699000, 90, "Hard", 96, "Choices Matter,Turn-Based,Co-op", true],
  ["Elden Ring", 1245620, "Action RPG", "FromSoftware", 729000, 58, "Brutal", 96, "Souls-like,Open World,Dark Fantasy", true],
  ["Red Dead Redemption 2", 1174180, "Adventure", "Rockstar Games", 879000, 55, "Moderate", 95, "Open World,Western,Story Rich", true],
  ["The Witcher 3", 292030, "RPG", "CD PROJEKT RED", 359000, 55, "Moderate", 94, "Fantasy,Open World,Choices Matter", false],
  ["Grand Theft Auto V", 271590, "Action", "Rockstar Games", 300000, 33, "Moderate", 91, "Open World,Crime,Online", true],
  ["Hogwarts Legacy", 990080, "Action RPG", "Avalanche Software", 749000, 31, "Moderate", 88, "Magic,Open World,Fantasy", false],
  ["Forza Horizon 5", 1551360, "Racing", "Playground Games", 699000, 24, "Relaxed", 92, "Open World,Cars,Multiplayer", true],
  ["God of War", 1593500, "Action", "Santa Monica Studio", 729000, 32, "Hard", 94, "Mythology,Story Rich,Cinematic", false],
  ["Marvel's Spider-Man Remastered", 1817070, "Action", "Insomniac Games", 879000, 18, "Moderate", 92, "Superhero,Open World,Cinematic", false],
  ["Ghost of Tsushima Director's Cut", 2215430, "Action", "Sucker Punch Productions", 879000, 30, "Hard", 93, "Samurai,Open World,Cinematic", true],
  ["Horizon Zero Dawn", 1151640, "Action RPG", "Guerrilla", 729000, 30, "Moderate", 89, "Robots,Open World,Story Rich", false],
  ["Horizon Forbidden West", 2420110, "Action RPG", "Guerrilla", 879000, 39, "Hard", 90, "Open World,Sci-fi,Female Protagonist", false],
  ["The Last of Us Part I", 1888930, "Adventure", "Naughty Dog", 879000, 16, "Hard", 91, "Post-apocalyptic,Story Rich,Cinematic", false],
  ["Resident Evil 4", 2050650, "Horror", "CAPCOM", 599000, 16, "Hard", 95, "Survival Horror,Action,Zombies", false],
  ["Resident Evil Village", 1196590, "Horror", "CAPCOM", 499000, 11, "Hard", 91, "Survival Horror,Vampire,Story Rich", false],
  ["Resident Evil 2", 883710, "Horror", "CAPCOM", 399000, 9, "Hard", 93, "Zombies,Survival Horror,Remake", false],
  ["Resident Evil 3", 952060, "Horror", "CAPCOM", 399000, 6, "Hard", 82, "Zombies,Action,Remake", false],
  ["Helldivers 2", 553850, "Shooter", "Arrowhead Game Studios", 579000, 38, "Hard", 89, "Co-op,Third-Person,Aliens", true],
  ["Black Myth: Wukong", 2358720, "Action RPG", "Game Science", 699000, 40, "Hard", 92, "Mythology,Souls-like,Fantasy", false],
  ["Warhammer 40,000: Space Marine 2", 2183900, "Action", "Saber Interactive", 699000, 13, "Hard", 87, "Warhammer,Co-op,Third-Person", true],
  ["Warframe", 230410, "Action", "Digital Extremes", 0, 100, "Moderate", 88, "Free to Play,Looter Shooter,Co-op", true],
  ["Destiny 2", 1085660, "Shooter", "Bungie", 0, 85, "Hard", 84, "Free to Play,Looter Shooter,MMO", true],
  ["Apex Legends", 1172470, "Shooter", "Respawn Entertainment", 0, 300, "Hard", 86, "Battle Royale,Hero Shooter,Competitive", true],
  ["Counter-Strike 2", 730, "Shooter", "Valve", 0, 500, "Brutal", 88, "Competitive,FPS,Esports", true],
  ["Dota 2", 570, "MOBA", "Valve", 0, 600, "Brutal", 90, "MOBA,Competitive,Strategy", true],
  ["PUBG: Battlegrounds", 578080, "Shooter", "KRAFTON", 0, 250, "Hard", 80, "Battle Royale,Survival,Tactical", true],
  ["Rainbow Six Siege", 359550, "Shooter", "Ubisoft Montreal", 299000, 400, "Brutal", 87, "Tactical,Competitive,Team-Based", true],
  ["Overwatch 2", 2357570, "Shooter", "Blizzard Entertainment", 0, 300, "Hard", 78, "Hero Shooter,Free to Play,Team-Based", true],
  ["Marvel Rivals", 2767030, "Shooter", "NetEase Games", 0, 250, "Hard", 85, "Hero Shooter,Superhero,Free to Play", true],
  ["Palworld", 1623730, "Survival", "Pocketpair", 245900, 58, "Moderate", 88, "Creature Collector,Open World,Crafting", true],
  ["Lethal Company", 1966720, "Horror", "Zeekerss", 94999, 45, "Moderate", 93, "Co-op,Horror,Funny", true],
  ["Phasmophobia", 739630, "Horror", "Kinetic Games", 165999, 70, "Hard", 94, "Co-op,Ghosts,Investigation", true],
  ["Among Us", 945360, "Party", "Innersloth", 49999, 25, "Relaxed", 85, "Social Deduction,Party,Online", true],
  ["Dead by Daylight", 381210, "Horror", "Behaviour Interactive", 149000, 160, "Hard", 82, "Asymmetric,Multiplayer,Survival", true],
  ["Rust", 252490, "Survival", "Facepunch Studios", 289999, 200, "Brutal", 87, "Crafting,PvP,Open World", true],
  ["ARK: Survival Ascended", 2399830, "Survival", "Studio Wildcard", 449000, 110, "Hard", 74, "Dinosaurs,Crafting,Open World", true],
  ["DayZ", 221100, "Survival", "Bohemia Interactive", 449000, 200, "Brutal", 80, "Zombies,Open World,Simulation", true],
  ["The Forest", 242760, "Survival", "Endnight Games", 108999, 24, "Hard", 91, "Crafting,Horror,Co-op", true],
  ["Sons of the Forest", 1326470, "Survival", "Endnight Games", 245999, 28, "Hard", 87, "Open World,Crafting,Horror", true],
  ["Valheim", 892970, "Survival", "Iron Gate", 130999, 75, "Moderate", 94, "Vikings,Crafting,Co-op", true],
  ["Enshrouded", 1203620, "Survival", "Keen Games", 259999, 55, "Moderate", 87, "Building,Fantasy,Co-op", true],
  ["Raft", 648800, "Survival", "Redbeet Interactive", 159999, 28, "Relaxed", 91, "Co-op,Crafting,Ocean", true],
  ["Subnautica", 264710, "Survival", "Unknown Worlds", 149999, 30, "Moderate", 95, "Underwater,Exploration,Aliens", false],
  ["Subnautica: Below Zero", 848450, "Survival", "Unknown Worlds", 149999, 22, "Moderate", 86, "Underwater,Exploration,Story Rich", false],
  ["No Man's Sky", 275850, "Adventure", "Hello Games", 499000, 65, "Relaxed", 89, "Space,Exploration,Open World", true],
  ["Starfield", 1716740, "RPG", "Bethesda Game Studios", 879000, 50, "Moderate", 74, "Space,Open World,Sci-fi", false],
  ["Mass Effect Legendary Edition", 1328670, "RPG", "BioWare", 599000, 100, "Moderate", 93, "Space,Story Rich,Choices Matter", false],
  ["Fallout 4", 377160, "RPG", "Bethesda Game Studios", 299000, 48, "Moderate", 88, "Post-apocalyptic,Open World,Crafting", false],
  ["The Elder Scrolls V: Skyrim", 489830, "RPG", "Bethesda Game Studios", 399000, 80, "Moderate", 94, "Fantasy,Open World,Dragons", false],
  ["Divinity: Original Sin 2", 435150, "RPG", "Larian Studios", 249000, 72, "Hard", 95, "Turn-Based,Choices Matter,Co-op", true],
  ["Persona 5 Royal", 1687950, "JRPG", "ATLUS", 799000, 101, "Moderate", 95, "Anime,Turn-Based,Story Rich", false],
  ["Persona 3 Reload", 2161700, "JRPG", "ATLUS", 859000, 65, "Moderate", 91, "Anime,Turn-Based,Story Rich", false],
  ["Like a Dragon: Infinite Wealth", 2072450, "JRPG", "Ryu Ga Gotoku Studio", 879000, 58, "Moderate", 92, "Turn-Based,Comedy,Story Rich", false],
  ["Yakuza 0", 638970, "Action", "Ryu Ga Gotoku Studio", 259000, 32, "Moderate", 94, "Crime,Story Rich,Beat 'em up", false],
  ["Final Fantasy XIV Online", 39210, "MMO", "Square Enix", 199000, 200, "Hard", 91, "MMORPG,Fantasy,Story Rich", true],
  ["Monster Hunter: World", 582010, "Action RPG", "CAPCOM", 399000, 48, "Hard", 92, "Hunting,Co-op,Fantasy", true],
  ["Monster Hunter Rise", 1446780, "Action RPG", "CAPCOM", 399000, 45, "Hard", 89, "Hunting,Co-op,Action", true],
  ["Monster Hunter Wilds", 2246340, "Action RPG", "CAPCOM", 879000, 50, "Hard", 84, "Hunting,Open World,Co-op", true],
  ["Dragon's Dogma 2", 2054970, "Action RPG", "CAPCOM", 879000, 38, "Hard", 78, "Fantasy,Open World,Character Customization", false],
  ["NieR: Automata", 524220, "Action RPG", "Square Enix", 579000, 22, "Hard", 93, "Great Soundtrack,Story Rich,Robots", false],
  ["Death Stranding", 1190460, "Adventure", "KOJIMA PRODUCTIONS", 399000, 42, "Moderate", 90, "Atmospheric,Story Rich,Open World", false],
  ["Control Ultimate Edition", 870780, "Action", "Remedy Entertainment", 399000, 16, "Hard", 89, "Supernatural,Third-Person,Atmospheric", false],
  ["Quantum Break", 474960, "Action", "Remedy Entertainment", 349000, 11, "Moderate", 82, "Time Travel,Cinematic,Sci-fi", false],
  ["Days Gone", 1259420, "Action", "Bend Studio", 729000, 37, "Moderate", 89, "Zombies,Open World,Motorbike", false],
  ["Dying Light", 239140, "Action", "Techland", 299000, 28, "Hard", 92, "Zombies,Parkour,Co-op", true],
  ["Dying Light 2", 534380, "Action", "Techland", 599000, 25, "Hard", 80, "Zombies,Parkour,Open World", true],
  ["Dead Island 2", 934700, "Action", "Dambuster Studios", 699000, 16, "Moderate", 83, "Zombies,Co-op,Gore", true],
  ["Left 4 Dead 2", 550, "Shooter", "Valve", 90999, 11, "Moderate", 96, "Zombies,Co-op,FPS", true],
  ["Back 4 Blood", 924970, "Shooter", "Turtle Rock Studios", 599000, 13, "Hard", 76, "Zombies,Co-op,FPS", true],
  ["DOOM Eternal", 782330, "Shooter", "id Software", 599000, 15, "Brutal", 93, "Demons,Fast-Paced,Gore", false],
  ["DOOM", 379720, "Shooter", "id Software", 299000, 12, "Hard", 94, "Demons,Fast-Paced,FPS", false],
  ["Wolfenstein: The New Order", 201810, "Shooter", "MachineGames", 259000, 12, "Moderate", 90, "Alternate History,Story Rich,FPS", false],
  ["Metro Exodus", 412020, "Shooter", "4A Games", 399000, 18, "Hard", 90, "Post-apocalyptic,Atmospheric,FPS", false],
  ["Borderlands 3", 397540, "Shooter", "Gearbox Software", 599000, 26, "Moderate", 85, "Looter Shooter,Co-op,Comedy", true],
  ["Tiny Tina's Wonderlands", 1286680, "Shooter", "Gearbox Software", 699000, 18, "Moderate", 79, "Fantasy,Looter Shooter,Co-op", true],
  ["Far Cry 5", 552520, "Shooter", "Ubisoft Montreal", 599000, 24, "Moderate", 85, "Open World,Co-op,FPS", true],
  ["Far Cry 6", 2369390, "Shooter", "Ubisoft Toronto", 699000, 25, "Moderate", 76, "Open World,Co-op,FPS", true],
  ["Assassin's Creed Odyssey", 812140, "Action RPG", "Ubisoft Quebec", 699000, 45, "Moderate", 88, "Ancient Greece,Open World,Choices Matter", false],
  ["Assassin's Creed Valhalla", 2208920, "Action RPG", "Ubisoft Montreal", 699000, 61, "Moderate", 81, "Vikings,Open World,RPG", false],
  ["Assassin's Creed Origins", 582160, "Action RPG", "Ubisoft Montreal", 599000, 30, "Moderate", 87, "Ancient Egypt,Open World,Stealth", false],
  ["HITMAN World of Assassination", 1659040, "Stealth", "IO Interactive", 699000, 36, "Hard", 91, "Stealth,Assassin,Sandbox", false],
  ["Metal Gear Solid V", 287700, "Stealth", "Kojima Productions", 399000, 46, "Hard", 93, "Stealth,Open World,Tactical", true],
  ["Sekiro: Shadows Die Twice", 814380, "Action", "FromSoftware", 729000, 30, "Brutal", 95, "Souls-like,Samurai,Difficult", false],
  ["Dark Souls III", 374320, "Action RPG", "FromSoftware", 699000, 33, "Brutal", 94, "Souls-like,Dark Fantasy,Co-op", true],
  ["Lies of P", 1627720, "Action RPG", "NEOWIZ", 699000, 30, "Brutal", 92, "Souls-like,Dark Fantasy,Story Rich", false],
  ["Nioh 2", 1325200, "Action RPG", "KOEI TECMO GAMES", 599000, 45, "Brutal", 91, "Souls-like,Samurai,Loot", true],
  ["Wo Long: Fallen Dynasty", 1448440, "Action RPG", "Team NINJA", 699000, 28, "Brutal", 78, "Souls-like,Three Kingdoms,Co-op", true],
  ["Remnant II", 1282100, "Action RPG", "Gunfire Games", 579000, 22, "Hard", 88, "Souls-like,Shooter,Co-op", true],
  ["Hades", 1145360, "Roguelike", "Supergiant Games", 159999, 24, "Hard", 97, "Roguelite,Mythology,Great Soundtrack", false],
  ["Hades II", 1145350, "Roguelike", "Supergiant Games", 259999, 30, "Hard", 94, "Roguelite,Mythology,Early Access", false],
  ["Dead Cells", 588650, "Roguelike", "Motion Twin", 149999, 28, "Hard", 95, "Roguelite,Metroidvania,Pixel Graphics", false],
  ["Hollow Knight", 367520, "Metroidvania", "Team Cherry", 109999, 27, "Hard", 97, "Atmospheric,Platformer,Souls-like", false],
  ["Ori and the Will of the Wisps", 1057090, "Metroidvania", "Moon Studios", 299000, 13, "Moderate", 96, "Beautiful,Platformer,Emotional", false],
  ["Celeste", 504230, "Platformer", "Maddy Makes Games", 108999, 9, "Hard", 97, "Pixel Graphics,Great Soundtrack,Emotional", false],
  ["Cuphead", 268910, "Platformer", "Studio MDHR", 139999, 11, "Brutal", 96, "Hand-drawn,Boss Rush,Co-op", true],
  ["Katana ZERO", 460950, "Action", "Askiisoft", 108999, 5, "Hard", 96, "Pixel Graphics,Fast-Paced,Story Rich", false],
  ["Blasphemous", 774361, "Metroidvania", "The Game Kitchen", 189999, 14, "Hard", 91, "Souls-like,Pixel Graphics,Dark Fantasy", false],
  ["Blasphemous 2", 2114740, "Metroidvania", "The Game Kitchen", 289999, 16, "Hard", 89, "Souls-like,Pixel Graphics,Exploration", false],
  ["DAVE THE DIVER", 1868140, "Adventure", "MINTROCKET", 169999, 25, "Relaxed", 96, "Fishing,Management,Pixel Graphics", false],
  ["DREDGE", 1562430, "Adventure", "Black Salt Games", 169999, 12, "Moderate", 93, "Fishing,Horror,Exploration", false],
  ["Balatro", 2379780, "Strategy", "LocalThunk", 119999, 22, "Moderate", 97, "Card Game,Roguelike,Replay Value", false],
  ["Vampire Survivors", 1794680, "Roguelike", "poncle", 54999, 30, "Relaxed", 97, "Bullet Heaven,Casual,Pixel Graphics", true],
  ["Stardew Valley", 413150, "Simulation", "ConcernedApe", 115999, 80, "Relaxed", 98, "Farming,Cozy,Life Sim", true],
  ["Terraria", 105600, "Sandbox", "Re-Logic", 89999, 100, "Moderate", 98, "Crafting,Exploration,2D", true],
  ["Core Keeper", 1621690, "Sandbox", "Pugstorm", 165999, 60, "Moderate", 92, "Mining,Crafting,Co-op", true],
  ["Don't Starve Together", 322330, "Survival", "Klei Entertainment", 95999, 80, "Hard", 95, "Co-op,Crafting,Dark", true],
  ["RimWorld", 294100, "Simulation", "Ludeon Studios", 289999, 150, "Hard", 98, "Colony Sim,Management,Story Generator", false],
  ["Factorio", 427520, "Simulation", "Wube Software", 300000, 120, "Hard", 98, "Automation,Base Building,Co-op", true],
  ["Satisfactory", 526870, "Simulation", "Coffee Stain Studios", 329999, 100, "Moderate", 96, "Automation,Open World,Co-op", true],
  ["Dyson Sphere Program", 1366540, "Simulation", "Youthcat Studio", 169999, 80, "Hard", 96, "Automation,Space,Base Building", false],
  ["Cities: Skylines", 255710, "Simulation", "Colossal Order", 259999, 100, "Moderate", 92, "City Builder,Management,Sandbox", false],
  ["Cities: Skylines II", 949230, "Simulation", "Colossal Order", 579000, 80, "Hard", 73, "City Builder,Management,Simulation", false],
  ["Planet Zoo", 703080, "Simulation", "Frontier Developments", 499000, 70, "Moderate", 91, "Building,Animals,Management", false],
  ["The Sims 4", 1222670, "Simulation", "Maxis", 0, 100, "Relaxed", 87, "Life Sim,Building,Character Customization", false],
  ["Euro Truck Simulator 2", 227300, "Simulation", "SCS Software", 169999, 120, "Relaxed", 97, "Driving,Open World,Relaxing", true],
  ["Farming Simulator 25", 2300320, "Simulation", "GIANTS Software", 499000, 100, "Relaxed", 84, "Farming,Management,Co-op", true],
  ["Civilization VI", 289070, "Strategy", "Firaxis Games", 599000, 90, "Hard", 90, "Turn-Based,Historical,4X", true],
  ["Sid Meier's Civilization VII", 1295660, "Strategy", "Firaxis Games", 879000, 80, "Hard", 75, "4X,Turn-Based,Historical", true],
  ["Crusader Kings III", 1158310, "Strategy", "Paradox Development Studio", 499000, 120, "Hard", 91, "Grand Strategy,Medieval,Role-Playing", true],
  ["Europa Universalis IV", 236850, "Strategy", "Paradox Development Studio", 399000, 200, "Brutal", 91, "Grand Strategy,Historical,Multiplayer", true],
  ["Age of Empires IV", 1466860, "Strategy", "Relic Entertainment", 399000, 55, "Hard", 88, "RTS,Historical,Competitive", true],
  ["Total War: Warhammer III", 1142710, "Strategy", "Creative Assembly", 699000, 100, "Hard", 87, "Grand Strategy,Fantasy,RTS", true],
  ["XCOM 2", 268500, "Strategy", "Firaxis Games", 599000, 38, "Hard", 92, "Turn-Based,Tactical,Sci-fi", false],
  ["Against the Storm", 1336490, "Strategy", "Eremite Games", 249000, 50, "Hard", 95, "City Builder,Roguelite,Management", false],
  ["Frostpunk", 323190, "Strategy", "11 bit studios", 259999, 12, "Hard", 93, "City Builder,Survival,Choices Matter", false],
  ["Frostpunk 2", 1601580, "Strategy", "11 bit studios", 399000, 22, "Hard", 82, "City Builder,Survival,Politics", false],
  ["Anno 1800", 916440, "Strategy", "Ubisoft Mainz", 699000, 100, "Hard", 89, "City Builder,Management,Historical", true],
  ["Manor Lords", 1363080, "Strategy", "Slavic Magic", 399000, 35, "Hard", 87, "City Builder,Medieval,Strategy", false],
  ["Battlefield 2042", 1517290, "Shooter", "DICE", 699000, 80, "Hard", 70, "FPS,Multiplayer,Military", true],
  ["Battlefield V", 1238810, "Shooter", "DICE", 599000, 70, "Hard", 83, "World War II,FPS,Multiplayer", true],
  ["Call of Duty", 1938090, "Shooter", "Infinity Ward", 879000, 150, "Brutal", 72, "FPS,Competitive,Military", true],
  ["Ready or Not", 1144200, "Shooter", "VOID Interactive", 579000, 45, "Brutal", 89, "Tactical,Co-op,Realistic", true],
  ["Squad", 393380, "Shooter", "Offworld Industries", 499000, 180, "Brutal", 90, "Tactical,Military,Team-Based", true],
  ["Insurgency: Sandstorm", 581320, "Shooter", "New World Interactive", 399000, 80, "Hard", 87, "Tactical,FPS,Realistic", true],
  ["Arma 3", 107410, "Simulation", "Bohemia Interactive", 399000, 200, "Brutal", 90, "Military,Simulation,Open World", true],
  ["Deep Rock Galactic", 548430, "Shooter", "Ghost Ship Games", 149999, 80, "Moderate", 97, "Co-op,Mining,Aliens", true],
  ["PAYDAY 2", 218620, "Shooter", "OVERKILL", 109999, 100, "Hard", 90, "Heist,Co-op,Crime", true],
  ["PAYDAY 3", 1272080, "Shooter", "Starbreeze Studios", 399000, 35, "Hard", 63, "Heist,Co-op,FPS", true],
  ["GTFO", 493520, "Horror", "10 Chambers", 399000, 45, "Brutal", 88, "Co-op,Horror,Tactical", true],
  ["Sea of Thieves", 1172620, "Adventure", "Rare", 399000, 100, "Moderate", 90, "Pirates,Open World,Co-op", true],
  ["It Takes Two", 1426210, "Adventure", "Hazelight Studios", 399000, 14, "Moderate", 96, "Co-op,Split Screen,Story Rich", true],
  ["A Way Out", 1222700, "Adventure", "Hazelight Studios", 399000, 7, "Moderate", 89, "Co-op,Split Screen,Cinematic", true],
  ["PlateUp!", 1599600, "Party", "It's happening", 108999, 25, "Moderate", 91, "Cooking,Co-op,Roguelite", true],
  ["Overcooked! 2", 728880, "Party", "Ghost Town Games", 199000, 13, "Moderate", 91, "Cooking,Co-op,Party", true],
  ["Human: Fall Flat", 477160, "Party", "No Brakes Games", 108999, 12, "Relaxed", 94, "Physics,Funny,Co-op", true],
  ["Gang Beasts", 285900, "Party", "Boneloaf", 159999, 10, "Relaxed", 86, "Fighting,Funny,Local Multiplayer", true],
  ["Rocket League", 252950, "Sports", "Psyonix", 0, 200, "Hard", 92, "Cars,Football,Competitive", true],
  ["EA SPORTS FC 25", 2669320, "Sports", "EA Canada", 799000, 150, "Hard", 73, "Football,Competitive,Simulation", true],
  ["NBA 2K25", 2878980, "Sports", "Visual Concepts", 799000, 120, "Hard", 68, "Basketball,Simulation,Competitive", true],
  ["F1 24", 2488620, "Racing", "Codemasters", 799000, 70, "Hard", 74, "Racing,Simulation,Formula 1", true],
  ["Assetto Corsa Competizione", 805550, "Racing", "Kunos Simulazioni", 249000, 100, "Brutal", 92, "Simulation,Racing,Realistic", true],
  ["BeamNG.drive", 284160, "Simulation", "BeamNG", 169999, 90, "Moderate", 97, "Physics,Cars,Simulation", true],
  ["DiRT Rally 2.0", 690790, "Racing", "Codemasters", 259000, 80, "Brutal", 88, "Rally,Simulation,Realistic", true],
  ["TEKKEN 8", 1778820, "Fighting", "Bandai Namco Studios", 699000, 40, "Hard", 90, "Fighting,Competitive,Arcade", true],
  ["Street Fighter 6", 1364780, "Fighting", "CAPCOM", 699000, 45, "Hard", 92, "Fighting,Competitive,Arcade", true],
  ["Mortal Kombat 1", 1971870, "Fighting", "NetherRealm Studios", 699000, 30, "Hard", 79, "Fighting,Gore,Story Rich", true],
  ["DRAGON BALL: Sparking! ZERO", 1790600, "Fighting", "Spike Chunsoft", 699000, 30, "Moderate", 89, "Anime,Arena Fighter,Multiplayer", true],
  ["GUILTY GEAR -STRIVE-", 1384160, "Fighting", "Arc System Works", 399000, 45, "Hard", 91, "Anime,Great Soundtrack,Competitive", true],
  ["Brawlhalla", 291550, "Fighting", "Blue Mammoth Games", 0, 100, "Moderate", 88, "Free to Play,Platform Fighter,Competitive", true],
  ["Path of Exile", 238960, "Action RPG", "Grinding Gear Games", 0, 180, "Brutal", 90, "Free to Play,Loot,Dark Fantasy", true],
  ["Path of Exile 2", 2694490, "Action RPG", "Grinding Gear Games", 449000, 100, "Brutal", 88, "Loot,Dark Fantasy,Co-op", true],
  ["Diablo IV", 2344520, "Action RPG", "Blizzard Entertainment", 699000, 80, "Hard", 84, "Loot,Dark Fantasy,Online", true],
  ["Last Epoch", 899770, "Action RPG", "Eleventh Hour Games", 399000, 70, "Hard", 86, "Loot,Time Travel,Character Builds", true],
  ["Grim Dawn", 219990, "Action RPG", "Crate Entertainment", 189999, 60, "Hard", 93, "Loot,Dark Fantasy,Co-op", true],
  ["Torchlight II", 200710, "Action RPG", "Runic Games", 108999, 28, "Moderate", 93, "Loot,Co-op,Colorful", true],
  ["Lost Ark", 1599340, "MMO", "Smilegate RPG", 0, 140, "Hard", 79, "Free to Play,MMORPG,Action RPG", true],
  ["New World: Aeternum", 1063730, "MMO", "Amazon Games", 599000, 120, "Hard", 74, "MMORPG,Open World,Crafting", true],
  ["The Elder Scrolls Online", 306130, "MMO", "ZeniMax Online Studios", 249000, 180, "Moderate", 88, "MMORPG,Fantasy,Open World", true],
  ["Guild Wars 2", 1284210, "MMO", "ArenaNet", 0, 160, "Moderate", 89, "Free to Play,MMORPG,Open World", true],
  ["Slay the Spire", 646570, "Strategy", "Mega Crit", 108999, 45, "Hard", 97, "Deckbuilder,Roguelike,Turn-Based", false],
  ["Monster Train", 1102190, "Strategy", "Shiny Shoe", 159999, 35, "Hard", 93, "Deckbuilder,Roguelike,Strategy", false],
  ["Inscryption", 1092790, "Horror", "Daniel Mullins Games", 169999, 13, "Hard", 96, "Card Game,Puzzle,Psychological Horror", false],
  ["Darkest Dungeon", 262060, "RPG", "Red Hook Studios", 189999, 55, "Brutal", 91, "Turn-Based,Dark Fantasy,Difficult", false],
  ["Darkest Dungeon II", 1940340, "RPG", "Red Hook Studios", 399000, 40, "Brutal", 83, "Turn-Based,Roguelike,Dark Fantasy", false],
  ["Disco Elysium", 632470, "RPG", "ZA/UM", 249000, 23, "Moderate", 96, "Detective,Choices Matter,Story Rich", false],
  ["Outer Wilds", 753640, "Adventure", "Mobius Digital", 199000, 17, "Moderate", 96, "Space,Exploration,Mystery", false],
  ["Firewatch", 383870, "Adventure", "Campo Santo", 108999, 4, "Relaxed", 90, "Walking Simulator,Story Rich,Mystery", false],
  ["Life is Strange", 319630, "Adventure", "DON'T NOD", 0, 14, "Relaxed", 95, "Choices Matter,Story Rich,Time Travel", false],
  ["Detroit: Become Human", 1222140, "Adventure", "Quantic Dream", 399000, 12, "Moderate", 94, "Choices Matter,Cinematic,Story Rich", false],
  ["Heavy Rain", 960910, "Adventure", "Quantic Dream", 299000, 10, "Moderate", 86, "Choices Matter,Thriller,Cinematic", false],
  ["Journey", 638230, "Adventure", "thatgamecompany", 108999, 2, "Relaxed", 94, "Atmospheric,Beautiful,Relaxing", true],
  ["Stray", 1332010, "Adventure", "BlueTwelve Studio", 169999, 6, "Relaxed", 95, "Cats,Cyberpunk,Atmospheric", false],
  ["Little Nightmares", 424840, "Horror", "Tarsier Studios", 199000, 4, "Moderate", 93, "Atmospheric,Puzzle,Dark", false],
  ["Little Nightmares II", 860510, "Horror", "Tarsier Studios", 399000, 6, "Moderate", 94, "Atmospheric,Puzzle,Horror", false],
  ["Amnesia: The Bunker", 1944430, "Horror", "Frictional Games", 249000, 6, "Hard", 91, "Survival Horror,Atmospheric,Immersive Sim", false],
  ["Outlast", 238320, "Horror", "Red Barrels", 169999, 5, "Hard", 96, "Survival Horror,Gore,Atmospheric", false],
  ["The Outlast Trials", 1304930, "Horror", "Red Barrels", 399000, 35, "Hard", 88, "Co-op,Survival Horror,Gore", true],
  ["Alien: Isolation", 214490, "Horror", "Creative Assembly", 299000, 18, "Hard", 94, "Survival Horror,Aliens,Stealth", false],
  ["SOMA", 282140, "Horror", "Frictional Games", 259000, 10, "Moderate", 95, "Psychological Horror,Story Rich,Sci-fi", false],
  ["SILENT HILL 2", 2124490, "Horror", "Bloober Team", 699000, 17, "Hard", 94, "Psychological Horror,Remake,Story Rich", false],
];

const SPEC_TIERS = [
  {
    min: { cpu: "Intel Core i5-4460", gpu: "GTX 960 4GB", ram: "8 GB", storage: "35 GB" },
    rec: { cpu: "Intel Core i5-10400", gpu: "GTX 1660 Super", ram: "16 GB", storage: "35 GB SSD" },
  },
  {
    min: { cpu: "Intel Core i5-6600K", gpu: "GTX 1060 6GB", ram: "12 GB", storage: "55 GB" },
    rec: { cpu: "Intel Core i5-11400", gpu: "RTX 2060", ram: "16 GB", storage: "55 GB SSD" },
  },
  {
    min: { cpu: "Intel Core i5-8400", gpu: "GTX 1070 8GB", ram: "16 GB", storage: "75 GB" },
    rec: { cpu: "Intel Core i5-12400F", gpu: "RTX 3060 Ti", ram: "16 GB", storage: "75 GB SSD" },
  },
  {
    min: { cpu: "Intel Core i7-9700", gpu: "RTX 2060 Super", ram: "16 GB", storage: "100 GB" },
    rec: { cpu: "Intel Core i7-13700K", gpu: "RTX 4070", ram: "32 GB", storage: "100 GB NVMe" },
  },
];

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const priceBands = [0, 89999, 149999, 249999, 399000, 699000, 879000];
const DATA_UPDATED_AT = "2026-07-28";

const steamMonthIndex: Record<string, number> = {
  Jan: 1,
  Feb: 2,
  Mar: 3,
  Apr: 4,
  May: 5,
  Jun: 6,
  Jul: 7,
  Aug: 8,
  Sep: 9,
  Oct: 10,
  Nov: 11,
  Dec: 12,
};

const parseSteamDate = (value: string | undefined) => {
  const match = value?.match(/^(\d{1,2}) ([A-Z][a-z]{2}), (\d{4})$/);
  if (!match) {
    const year = Number(value?.match(/\b(20\d{2}|19\d{2})\b/)?.[1] ?? 0);
    return {
      label: value || "Date pending verification",
      iso: null,
      year,
    };
  }

  const [, day, monthName, year] = match;
  const month = steamMonthIndex[monthName];
  const iso = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  return {
    label: new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(`${iso}T00:00:00Z`)),
    iso,
    year: Number(year),
  };
};

const mapSteamPlatforms = (platforms: string[] | undefined) => {
  const labels = (platforms ?? []).map((platform) => {
    if (platform === "windows") return "PC";
    if (platform === "mac") return "macOS";
    if (platform === "linux") return "Linux";
    return platform;
  });
  return labels.length ? labels : ["PC"];
};

const RELEASED_SEEDS: GameSeed[] = [...SEEDS, ...ADDITIONAL_SEEDS];

const releasedGames: Game[] = RELEASED_SEEDS.map((seed, index) => {
  const [name, appId, genre, developer, price, playtime, difficulty, rating, tags, multiplayer = false] = seed;
  const tagList = tags.split(",");
  const performanceTier = Math.min(
    4,
    Math.max(1, Math.ceil((index % 16) / 4) + (["Simulation", "Action RPG"].includes(genre) ? 1 : 0)),
  );
  const spec = SPEC_TIERS[performanceTier - 1];
  const isFree = price === 0;
  const metadata = steamMetadata[appId];
  const parsedRelease = parseSteamDate(metadata?.releaseDate);
  const upcoming = metadata?.comingSoon ?? false;
  const releaseYear = parsedRelease.year;
  const releaseDateISO = parsedRelease.iso;
  const metadataScreenshots = metadata?.screenshots?.filter(Boolean).slice(0, 3) ?? [];
  const status: GameStatus[] = [];
  if (index < 34 || index % 11 === 0) status.push("trending");
  if (rating >= 94) status.push("top-rated");
  if (upcoming) status.push("upcoming");
  if (isFree) status.push("free");
  const appBase = `https://cdn.cloudflare.steamstatic.com/steam/apps/${appId}`;

  return {
    id: index + 1,
    slug: slugify(name),
    appId,
    name,
    cover: `${appBase}/library_600x900_2x.jpg`,
    hero: `${appBase}/header.jpg`,
    screenshots: metadataScreenshots.length
      ? metadataScreenshots
      : [
          `${appBase}/capsule_616x353.jpg`,
          `${appBase}/header.jpg`,
          `${appBase}/library_hero.jpg`,
        ],
    genre,
    genres: Array.from(new Set([genre, tagList[0], tagList[1]])).filter(Boolean),
    tags: tagList,
    developer,
    publisher: metadata?.publisher || developer,
    releaseDate: parsedRelease.label,
    releaseDateISO,
    releaseYear,
    rating,
    communityScores: {
      gameplay: Math.min(99, Math.max(58, rating + ((index % 7) - 3))),
      story: Math.min(99, Math.max(55, rating + ((index % 11) - 5))),
      graphics: Math.min(99, Math.max(60, rating + performanceTier * 2 - 3)),
      replayability: Math.min(99, Math.max(50, rating + (multiplayer ? 4 : -2) + ((index % 5) - 2))),
      optimization: Math.min(98, Math.max(48, rating - performanceTier * 3 + ((index % 9) - 4))),
    },
    popularityScore: Math.min(
      100,
      rating - 8 + (index < 34 ? 11 : index % 11 === 0 ? 6 : 0) + (multiplayer ? 3 : 0),
    ),
    hypeScore: upcoming
      ? Math.min(99, 70 + (rating % 20) + (index % 8))
      : Math.min(96, 42 + (rating % 31) + (multiplayer ? 4 : 0)),
    price,
    originalPrice: price === 0 ? 0 : priceBands.find((band) => band > price) ?? Math.ceil(price * 1.25),
    priceUpdatedAt: DATA_UPDATED_AT,
    priceKind: isFree ? "free" : "last-known",
    platforms: mapSteamPlatforms(metadata?.platforms),
    estimatedPlaytime: playtime,
    difficulty,
    steamLink: `https://store.steampowered.com/app/${appId}`,
    epicLink: `https://store.epicgames.com/browse?q=${encodeURIComponent(name)}`,
    officialWebsite: `https://www.google.com/search?q=${encodeURIComponent(`${name} official website`)}`,
    trailer: `https://www.youtube.com/results?search_query=${encodeURIComponent(`${name} official trailer`)}`,
    gameplayVideo: metadata?.gameplayVideo || null,
    gameplayPoster: metadata?.gameplayPoster || `${appBase}/header.jpg`,
    gameplayLink: `https://www.youtube.com/results?search_query=${encodeURIComponent(`${name} gameplay no commentary`)}`,
    gameplayTitle: metadata?.gameplayName || `${name} gameplay preview`,
    minimumSpec: spec.min,
    recommendedSpec: spec.rec,
    multiplayer,
    controllerSupport: index % 13 === 0 ? "Partial" : "Full",
    steamDeck: performanceTier >= 4 ? "Unsupported" : performanceTier === 3 ? "Playable" : "Verified",
    performanceTier,
    description: `${name} adalah pengalaman ${genre.toLowerCase()} dari ${developer} dengan fokus pada ${tagList
      .slice(0, 2)
      .join(" dan ")
      .toLowerCase()}. Cocok untuk sesi bermain sekitar ${playtime} jam dengan tantangan ${difficulty.toLowerCase()}.`,
    pros: [
      `${tagList[0]} yang terasa kuat`,
      `Rating komunitas ${rating}%`,
      multiplayer ? "Seru dimainkan bersama teman" : "Pengalaman solo yang fokus",
    ],
    cons: [
      performanceTier >= 3 ? "Membutuhkan PC yang cukup kuat" : "Visual mungkin terasa sederhana bagi sebagian pemain",
      difficulty === "Brutal" ? "Kurva belajar sangat tinggi" : "Tempo awal bisa terasa pelan",
    ],
    status,
    isFree,
    upcoming,
    source: {
      type: "steam-public",
      sourceId: String(appId),
      lastUpdated: steamMetadataGeneratedAt,
    },
  };
});

const upcomingCatalog: Game[] = UPCOMING_SEEDS.map((seed, index) => {
  const releaseYear = Number(
    seed.releaseDateISO?.slice(0, 4) ??
      seed.releaseLabel.match(/\b20\d{2}\b/)?.[0] ??
      0,
  );
  const multiplayer = seed.tags.some((tag) =>
    ["Multiplayer", "Co-op", "MMO"].includes(tag),
  );
  const spec = SPEC_TIERS[3];
  const metadata = steamMetadata[seed.appId];
  const metadataScreenshots = metadata?.screenshots?.filter(Boolean).slice(0, 3) ?? [];

  return {
    id: releasedGames.length + index + 1,
    slug: slugify(seed.name),
    appId: seed.appId,
    name: seed.name,
    cover: seed.hero,
    hero: seed.hero,
    screenshots: metadataScreenshots.length ? metadataScreenshots : [seed.hero],
    genre: seed.genre,
    genres: Array.from(new Set([seed.genre, ...seed.tags.slice(0, 2)])),
    tags: seed.tags,
    developer: seed.developer,
    publisher: seed.publisher,
    releaseDate: seed.releaseLabel,
    releaseDateISO: seed.releaseDateISO,
    releaseYear,
    rating: 0,
    communityScores: {
      gameplay: 0,
      story: 0,
      graphics: 0,
      replayability: 0,
      optimization: 0,
    },
    popularityScore: seed.hypeScore,
    hypeScore: seed.hypeScore,
    price: 0,
    originalPrice: 0,
    priceUpdatedAt: DATA_UPDATED_AT,
    priceKind: "tba",
    platforms: ["PC"],
    estimatedPlaytime: 0,
    difficulty: "Moderate",
    steamLink: `https://store.steampowered.com/app/${seed.appId}`,
    epicLink: `https://store.epicgames.com/browse?q=${encodeURIComponent(seed.name)}`,
    officialWebsite: seed.website,
    trailer: `https://www.youtube.com/results?search_query=${encodeURIComponent(`${seed.name} official trailer`)}`,
    gameplayVideo: metadata?.gameplayVideo || null,
    gameplayPoster: metadata?.gameplayPoster || seed.hero,
    gameplayLink: `https://www.youtube.com/results?search_query=${encodeURIComponent(`${seed.name} official gameplay trailer`)}`,
    gameplayTitle: metadata?.gameplayName || `${seed.name} official preview`,
    minimumSpec: spec.min,
    recommendedSpec: spec.rec,
    multiplayer,
    controllerSupport: "No",
    steamDeck: "Unsupported",
    performanceTier: 4,
    description: `${seed.name} adalah rilisan ${seed.genre.toLowerCase()} mendatang dari ${seed.developer}. Tanggal, harga, kebutuhan sistem, dan kompatibilitas akhir akan diperbarui dari sumber publik saat tersedia.`,
    pros: [
      `Hype internal ${seed.hypeScore}/100`,
      `${seed.tags.slice(0, 2).join(" dan ")} menjadi fokus awal`,
      "Bisa disimpan ke release watchlist",
    ],
    cons: [
      "Belum memiliki rating komunitas final",
      "Spesifikasi dan performa masih dapat berubah",
    ],
    status: ["upcoming"],
    isFree: false,
    upcoming: true,
    source: {
      type: "steam-public",
      sourceId: String(seed.appId),
      lastUpdated: DATA_UPDATED_AT,
    },
  };
});

export const games: Game[] = [...releasedGames, ...upcomingCatalog];
export const featuredGames = games.slice(0, 12);
export const trendingGames = games.filter((game) => game.status.includes("trending")).slice(0, 18);
export const topRatedGames = games
  .filter((game) => !game.upcoming)
  .sort((a, b) => b.rating - a.rating)
  .slice(0, 18);
export const freeGames = games.filter((game) => game.isFree).slice(0, 18);
export const upcomingGames = games.filter((game) => game.upcoming).slice(0, 18);
export const genres = Array.from(new Set(games.map((game) => game.genre))).sort();

export const formatPrice = (price: number) =>
  price === 0 ? "Gratis" : new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(price);

export const formatGamePrice = (game: Game) =>
  game.priceKind === "tba" ? "Harga TBA" : formatPrice(game.price);

export const getGameBySlug = (slug: string) => games.find((game) => game.slug === slug);
