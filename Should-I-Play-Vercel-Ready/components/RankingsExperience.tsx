"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import GameCard from "@/components/GameCard";
import { communityAwardCategories, officialGameOfTheYear } from "@/data/awards";
import { genres } from "@/data/games";
import { gamesByTier, type GameTier } from "@/data/intelligence";

type RankingView = "tiers" | "community-goty" | "official";

const tiers: GameTier[] = ["S", "A", "B", "C", "D"];
const initialTierLimit = 20;
const initialTierLimits = tiers.reduce(
  (limits, tier) => {
    limits[tier] = initialTierLimit;
    return limits;
  },
  {} as Record<GameTier, number>,
);

const tierDescriptions: Record<GameTier, string> = {
  S: "Exceptional. The strongest all-round experiences in the catalog.",
  A: "Excellent picks with only small trade-offs.",
  B: "Very good games that fit the right player.",
  C: "Mixed, niche, or held back by clear issues.",
  D: "Hard to recommend without a very specific reason.",
};

export default function RankingsExperience() {
  const [view, setView] = useState<RankingView>("tiers");
  const [genre, setGenre] = useState("All genres");
  const [votes, setVotes] = useState<Record<string, string>>({});
  const [tierLimits, setTierLimits] =
    useState<Record<GameTier, number>>(initialTierLimits);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        setVotes(JSON.parse(localStorage.getItem("sip-goty-votes") || "{}"));
      } catch {
        setVotes({});
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const filteredTiers = useMemo(
    () =>
      tiers.reduce(
        (result, tier) => {
          result[tier] = gamesByTier[tier].filter(
            ({ game }) => genre === "All genres" || game.genre === genre,
          );
          return result;
        },
        {} as typeof gamesByTier,
      ),
    [genre],
  );

  const vote = (category: string, slug: string) => {
    const next = { ...votes, [category]: slug };
    setVotes(next);
    localStorage.setItem("sip-goty-votes", JSON.stringify(next));
  };

  return (
    <main className="platform-page rankings-page">
      <section className="platform-hero rankings-hero">
        <div>
          <p className="eyebrow"><span />Community intelligence</p>
          <h1>Great games,<br /><em>properly sorted.</em></h1>
          <p>
            Tier dan penghargaan dihitung dari data internal: gameplay, story,
            graphics, replayability, optimization, rating, dan popularitas di
            Should I Play.
          </p>
        </div>
        <div className="rankings-score-card glass">
          <span>LIVE FORMULA</span>
          <strong>7</strong>
          <p>signals per game</p>
          <div>
            <i style={{ width: "92%" }} />
            <i style={{ width: "78%" }} />
            <i style={{ width: "86%" }} />
          </div>
          <small>No paid critic score required</small>
        </div>
      </section>

      <nav className="platform-tabs" aria-label="Ranking views">
        {[
          ["tiers", "Game Tier List"],
          ["community-goty", "Community GOTY"],
          ["official", "Official Archive"],
        ].map(([id, label]) => (
          <button
            key={id}
            className={view === id ? "active" : ""}
            onClick={() => setView(id as RankingView)}
          >
            {label}
          </button>
        ))}
      </nav>

      {view === "tiers" && (
        <section className="tier-list-section">
          <div className="platform-section-heading">
            <div>
              <p className="eyebrow"><span />Living tier list</p>
              <h2>Quality, without<br />the popularity contest.</h2>
            </div>
            <label className="platform-select">
              <span>Filter genre</span>
              <select
                value={genre}
                onChange={(event) => {
                  setGenre(event.target.value);
                  setTierLimits(initialTierLimits);
                }}
              >
                <option>All genres</option>
                {genres.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
          </div>

          <div className="tier-list">
            {tiers.map((tier) => (
              <section className={`tier-row tier-${tier.toLowerCase()}`} key={tier}>
                <div className="tier-label">
                  <strong>{tier}</strong>
                  <span>{filteredTiers[tier].length} games</span>
                  <p>{tierDescriptions[tier]}</p>
                </div>
                <div className="tier-games">
                  {filteredTiers[tier]
                    .slice(0, tierLimits[tier])
                    .map(({ game, score }) => (
                    <div className="tier-game" key={game.slug}>
                      <GameCard game={game} compact />
                      <span className="tier-score">{score} score</span>
                    </div>
                    ))}
                  {!filteredTiers[tier].length && (
                    <div className="tier-empty">Belum ada game untuk filter ini.</div>
                  )}
                  {filteredTiers[tier].length > tierLimits[tier] && (
                    <button
                      className="tier-load-more"
                      type="button"
                      onClick={() =>
                        setTierLimits((current) => ({
                          ...current,
                          [tier]: current[tier] + initialTierLimit,
                        }))
                      }
                    >
                      Tampilkan lebih banyak
                      <span>
                        {Math.min(
                          initialTierLimit,
                          filteredTiers[tier].length - tierLimits[tier],
                        )}{" "}
                        game lagi
                      </span>
                    </button>
                  )}
                </div>
              </section>
            ))}
          </div>
        </section>
      )}

      {view === "community-goty" && (
        <section className="goty-section">
          <div className="platform-section-heading">
            <div>
              <p className="eyebrow"><span />Should I Play awards</p>
              <h2>Community picks<br />that can keep evolving.</h2>
            </div>
            <p>
              Pilihan awal memakai skor internal. Vote tersimpan di perangkat
              sampai sistem akun komunitas diaktifkan.
            </p>
          </div>
          <div className="award-grid">
            {communityAwardCategories.map(({ id, label, game }, index) => {
              const selected = votes[id] === game.slug;
              return (
                <article className={index === 0 ? "award-card award-featured" : "award-card"} key={id}>
                  <img src={game.hero} alt="" loading="lazy" decoding="async" />
                  <div className="award-shade" />
                  <span>{String(index + 1).padStart(2, "0")} / {label}</span>
                  <div>
                    <p>{game.genre} • {game.rating}% community</p>
                    <h3>{game.name}</h3>
                    <button onClick={() => vote(id, game.slug)} className={selected ? "active" : ""}>
                      {selected ? "✓ Your pick" : "Vote this pick"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {view === "official" && (
        <section className="official-awards-section">
          <div className="platform-section-heading">
            <div>
              <p className="eyebrow"><span />Manual historical record</p>
              <h2>Official winners,<br />kept separate.</h2>
            </div>
            <p>
              Arsip resmi tidak dicampur ke formula komunitas. Data historis
              dikelola sebagai catatan internal agar sumbernya tetap jelas.
            </p>
          </div>
          <div className="official-timeline">
            {officialGameOfTheYear.map((award) => (
              <article key={award.year}>
                <span>{award.year}</span>
                <h3>{award.winner}</h3>
                <p>{award.note}</p>
                <div className="official-links">
                  <Link href={`/discover?search=${encodeURIComponent(award.winner)}`}>Find in catalog ↗</Link>
                  <a href={award.sourceUrl} target="_blank" rel="noreferrer">Official source ↗</a>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
