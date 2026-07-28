import { getCommunityWinner } from "@/data/intelligence";

export type OfficialAward = {
  year: number;
  winner: string;
  note: string;
  sourceUrl: string;
};

export const officialGameOfTheYear: OfficialAward[] = [
  { year: 2025, winner: "Clair Obscur: Expedition 33", note: "The Game Awards — Game of the Year", sourceUrl: "https://thegameawards.com/winners/game-of-the-year" },
  { year: 2024, winner: "Astro Bot", note: "The Game Awards — Game of the Year", sourceUrl: "https://thegameawards.com/winners/game-of-the-year" },
  { year: 2023, winner: "Baldur's Gate 3", note: "The Game Awards — Game of the Year", sourceUrl: "https://thegameawards.com/winners/game-of-the-year" },
  { year: 2022, winner: "Elden Ring", note: "The Game Awards — Game of the Year", sourceUrl: "https://thegameawards.com/winners/game-of-the-year" },
  { year: 2021, winner: "It Takes Two", note: "The Game Awards — Game of the Year", sourceUrl: "https://thegameawards.com/winners/game-of-the-year" },
  { year: 2020, winner: "The Last of Us Part II", note: "The Game Awards — Game of the Year", sourceUrl: "https://thegameawards.com/winners/game-of-the-year" },
  { year: 2019, winner: "Sekiro: Shadows Die Twice", note: "The Game Awards — Game of the Year", sourceUrl: "https://thegameawards.com/winners/game-of-the-year" },
  { year: 2018, winner: "God of War", note: "The Game Awards — Game of the Year", sourceUrl: "https://thegameawards.com/winners/game-of-the-year" },
];

export const communityAwardCategories = [
  {
    id: "goty",
    label: "Game of the Year",
    game: getCommunityWinner(),
  },
  {
    id: "action",
    label: "Best Action",
    game: getCommunityWinner((game) =>
      ["Action", "Shooter", "Fighting"].includes(game.genre),
    ),
  },
  {
    id: "rpg",
    label: "Best RPG",
    game: getCommunityWinner((game) => game.genre.includes("RPG")),
  },
  {
    id: "indie",
    label: "Best Indie",
    game: getCommunityWinner((game) =>
      ["Indie", "Pixel Graphics", "Roguelike"].some((tag) => game.tags.includes(tag)),
    ),
  },
  {
    id: "multiplayer",
    label: "Best Multiplayer",
    game: getCommunityWinner((game) => game.multiplayer),
  },
  {
    id: "story",
    label: "Best Story",
    game: getCommunityWinner((game) => game.communityScores.story >= 92),
  },
  {
    id: "graphics",
    label: "Best Graphics",
    game: getCommunityWinner((game) => game.communityScores.graphics >= 92),
  },
  {
    id: "open-world",
    label: "Best Open World",
    game: getCommunityWinner((game) => game.tags.includes("Open World")),
  },
  {
    id: "horror",
    label: "Best Horror",
    game: getCommunityWinner((game) => game.genre === "Horror"),
  },
  {
    id: "racing",
    label: "Best Racing",
    game: getCommunityWinner((game) => game.genre === "Racing"),
  },
  {
    id: "strategy",
    label: "Best Strategy",
    game: getCommunityWinner((game) => game.genre === "Strategy"),
  },
  {
    id: "simulation",
    label: "Best Simulation",
    game: getCommunityWinner((game) => game.genre === "Simulation"),
  },
];
