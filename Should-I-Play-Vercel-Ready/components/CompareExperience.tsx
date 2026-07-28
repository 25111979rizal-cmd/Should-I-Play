"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { formatGamePrice, games, type Game } from "@/data/games";
import {
  getGpuScore,
  getResolutionPenalty,
  gpuGroups,
  resolutionOptions,
} from "@/data/hardware";

const defaultSlugs = ["elden-ring", "cyberpunk-2077", "baldur-s-gate-3"];

const getInitialGames = (query: string | null) => {
  const requested = (query || "").split(",").filter(Boolean);
  const found = requested.map((slug) => games.find((game) => game.slug === slug)).filter(Boolean) as Game[];
  for (const slug of defaultSlugs) {
    const game = games.find((candidate) => candidate.slug === slug);
    if (game && !found.some((candidate) => candidate.slug === game.slug) && found.length < 3) found.push(game);
  }
  return found.slice(0, 3);
};

export default function CompareExperience() {
  const searchParams = useSearchParams();
  const [selected, setSelected] = useState<Game[]>(() => getInitialGames(searchParams.get("games")));
  const [gpu, setGpu] = useState("NVIDIA GeForce RTX 3060 12GB");
  const [resolution, setResolution] = useState("1920×1080 (1080p)");

  const updateSlot = (slot: number, slug: string) => {
    const game = games.find((candidate) => candidate.slug === slug);
    if (!game) return;
    setSelected((current) => {
      const next = [...current];
      const duplicateSlot = next.findIndex((item) => item.slug === slug);
      if (duplicateSlot >= 0 && duplicateSlot !== slot) {
        const previous = next[slot];
        next[duplicateSlot] = previous;
      }
      next[slot] = game;
      return next;
    });
  };

  const fpsValues = useMemo(
    () =>
      selected.map((game) => {
        const resolutionPenalty = getResolutionPenalty(resolution);
        return Math.max(
          18,
          Math.round(34 + getGpuScore(gpu) * 14 - game.performanceTier * 12 - resolutionPenalty),
        );
      }),
    [gpu, resolution, selected],
  );

  const bestRating = Math.max(...selected.map((game) => game.rating));
  const knownPrices = selected.filter((game) => game.priceKind !== "tba");
  const lowestPrice = Math.min(...knownPrices.map((game) => game.price));
  const shortestTime = Math.min(...selected.map((game) => game.estimatedPlaytime));
  const bestFps = Math.max(...fpsValues);

  const rows = [
    {
      label: "AI verdict",
      values: selected.map((game) => (game.rating >= 93 ? "Must play" : game.rating >= 87 ? "Strong pick" : "Worth a look")),
      winner: selected.map((game) => game.rating === bestRating),
    },
    {
      label: "Community rating",
      values: selected.map((game) => `${game.rating}%`),
      winner: selected.map((game) => game.rating === bestRating),
    },
    {
      label: `Predicted FPS · ${resolution}`,
      values: fpsValues.map((fps) => `${fps} FPS`),
      winner: fpsValues.map((fps) => fps === bestFps),
    },
    {
      label: "Illustrative price",
      values: selected.map((game) => formatGamePrice(game)),
      winner: selected.map((game) => game.priceKind !== "tba" && game.price === lowestPrice),
    },
    {
      label: "Main playtime",
      values: selected.map((game) => `${game.estimatedPlaytime} hours`),
      winner: selected.map((game) => game.estimatedPlaytime === shortestTime),
    },
    {
      label: "Difficulty",
      values: selected.map((game) => game.difficulty),
      winner: selected.map(() => false),
    },
    {
      label: "Play mode",
      values: selected.map((game) => (game.multiplayer ? "Solo + Multiplayer" : "Singleplayer")),
      winner: selected.map(() => false),
    },
    {
      label: "Controller",
      values: selected.map((game) => game.controllerSupport),
      winner: selected.map((game) => game.controllerSupport === "Full"),
    },
    {
      label: "Steam Deck",
      values: selected.map((game) => game.steamDeck),
      winner: selected.map((game) => game.steamDeck === "Verified"),
    },
    {
      label: "Storage",
      values: selected.map((game) => game.recommendedSpec.storage),
      winner: selected.map(() => false),
    },
  ];

  return (
    <main className="compare-page">
      <section className="compare-hero">
        <p className="eyebrow"><span />Decision mode / 03 contenders</p>
        <h1>Good vs. great vs.<br /><em>right for you.</em></h1>
        <p>Bandingkan tiga game tanpa berpindah tab. Yang disorot bukan selalu “pemenang”, tetapi keunggulan yang paling relevan.</p>
      </section>

      <section className="rig-bar glass">
        <div>
          <span>Performance profile</span>
          <strong>Preview on your rig</strong>
        </div>
        <label>
          <span>GPU</span>
          <select value={gpu} onChange={(event) => setGpu(event.target.value)}>
            {gpuGroups.map((hardwareGroup) => (
              <optgroup key={hardwareGroup.label} label={hardwareGroup.label}>
                {hardwareGroup.options.map((option) => (
                  <option value={option.value} key={option.value}>{option.label}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <label>
          <span>Resolution</span>
          <select value={resolution} onChange={(event) => setResolution(event.target.value)}>
            {resolutionOptions.map((option) => <option key={option}>{option}</option>)}
          </select>
        </label>
        <small>Demo estimate • High preset</small>
      </section>

      <section className="comparison-shell">
        <div className="comparison-head">
          <div className="comparison-label">
            <span>CONTENDERS</span>
            <p>Change any slot</p>
          </div>
          {selected.map((game, index) => (
            <article key={`${game.slug}-${index}`} className="contender-card">
              <div className="contender-image">
                <img src={game.cover} alt={`Cover ${game.name}`} loading="lazy" decoding="async" />
                <span>0{index + 1}</span>
              </div>
              <select value={game.slug} onChange={(event) => updateSlot(index, event.target.value)} aria-label={`Game ${index + 1}`}>
                {games.map((option) => <option value={option.slug} key={option.slug}>{option.name}</option>)}
              </select>
              <p>{game.genre} • {game.developer}</p>
              <Link href={`/game/${game.slug}`}>Full analysis <span>↗</span></Link>
            </article>
          ))}
        </div>

        <div className="comparison-body">
          {rows.map((row, rowIndex) => (
            <div className="comparison-row" key={row.label}>
              <div className="comparison-label"><span>{String(rowIndex + 1).padStart(2, "0")}</span><strong>{row.label}</strong></div>
              {row.values.map((value, index) => (
                <div className={`comparison-value ${row.winner[index] ? "winner" : ""}`} key={`${row.label}-${selected[index].slug}`}>
                  {row.winner[index] && <span className="winner-tag">BEST</span>}
                  <strong>{value}</strong>
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>

      <section className="comparison-verdict">
        <div>
          <p className="eyebrow"><span />The short answer</p>
          <h2>Pick based on the night<br />you actually have.</h2>
        </div>
        <div className="verdict-cards">
          {selected.map((game, index) => (
            <article key={game.slug}>
              <span>0{index + 1}</span>
              <h3>{game.name}</h3>
              <p>
                Pilih ini kalau kamu mencari {game.tags[0].toLowerCase()}, punya sekitar {game.estimatedPlaytime} jam, dan nyaman dengan tantangan {game.difficulty.toLowerCase()}.
              </p>
              <Link href={`/game/${game.slug}`}>Choose this game ↗</Link>
            </article>
          ))}
        </div>
      </section>

      <section className="compare-bottom-cta">
        <p>Still stuck?</p>
        <h2>Let the match engine decide.</h2>
        <Link href="/#match" className="primary-button">Build my profile <span>↗</span></Link>
      </section>
    </main>
  );
}
