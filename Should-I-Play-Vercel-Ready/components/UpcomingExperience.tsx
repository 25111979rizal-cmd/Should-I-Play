"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import GameCard from "@/components/GameCard";
import { catalogUpdatedAt, mostAnticipatedGames, releaseCalendar } from "@/data/intelligence";

type UpcomingView = "calendar" | "anticipated" | "watchlist";
type HypeChoice = "very-hyped" | "interested" | "maybe" | "not-interested";

const subscribeWishlist = (callback: () => void) => {
  window.addEventListener("sip-wishlist-change", callback);
  return () => window.removeEventListener("sip-wishlist-change", callback);
};
const getWishlistSnapshot = () => localStorage.getItem("sip-wishlist") || "[]";
const getWishlistServerSnapshot = () => "[]";

const hypeOptions: Array<{ id: HypeChoice; label: string }> = [
  { id: "very-hyped", label: "Very hyped" },
  { id: "interested", label: "Interested" },
  { id: "maybe", label: "Maybe" },
  { id: "not-interested", label: "Not interested" },
];

const getCountdown = (date: string | null) => {
  if (!date) return "TBA";
  const difference = new Date(`${date}T00:00:00`).getTime() - Date.now();
  const days = Math.ceil(difference / 86_400_000);
  if (days < 0) return "Released";
  if (days === 0) return "Today";
  return `${days} days`;
};

export default function UpcomingExperience() {
  const [view, setView] = useState<UpcomingView>("calendar");
  const [platform, setPlatform] = useState("All platforms");
  const [hypeVotes, setHypeVotes] = useState<Record<string, HypeChoice>>({});
  const wishlistSnapshot = useSyncExternalStore(
    subscribeWishlist,
    getWishlistSnapshot,
    getWishlistServerSnapshot,
  );

  const wishlist = useMemo(() => {
    try {
      return JSON.parse(wishlistSnapshot) as string[];
    } catch {
      return [];
    }
  }, [wishlistSnapshot]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        setHypeVotes(JSON.parse(localStorage.getItem("sip-hype-votes") || "{}"));
      } catch {
        setHypeVotes({});
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const filteredCalendar = useMemo(
    () =>
      releaseCalendar.filter(
        (game) => platform === "All platforms" || game.platforms.includes(platform),
      ),
    [platform],
  );

  const calendarGroups = useMemo(
    () =>
      filteredCalendar.reduce<Record<string, typeof filteredCalendar>>((groups, game) => {
        const month = game.releaseDateISO
          ? new Intl.DateTimeFormat("en-US", {
              month: "long",
              year: "numeric",
              timeZone: "UTC",
            }).format(new Date(`${game.releaseDateISO}T00:00:00Z`))
          : "TBA / release window";
        groups[month] = [...(groups[month] ?? []), game];
        return groups;
      }, {}),
    [filteredCalendar],
  );

  const watchedUpcoming = releaseCalendar.filter((game) => wishlist.includes(game.slug));
  const featured = mostAnticipatedGames[0] ?? releaseCalendar[0];

  const setHype = (slug: string, choice: HypeChoice) => {
    const next = { ...hypeVotes, [slug]: choice };
    setHypeVotes(next);
    localStorage.setItem("sip-hype-votes", JSON.stringify(next));
  };

  const toggleWatchlist = (slug: string) => {
    const next = wishlist.includes(slug)
      ? wishlist.filter((item) => item !== slug)
      : [...wishlist, slug];
    localStorage.setItem("sip-wishlist", JSON.stringify(next));
    window.dispatchEvent(new Event("sip-wishlist-change"));
  };

  return (
    <main className="platform-page upcoming-page">
      <section
        className="platform-hero upcoming-hero"
        style={featured ? { backgroundImage: `url("${featured.hero}")` } : undefined}
      >
        <div className="upcoming-hero-shade" />
        <div>
          <p className="eyebrow"><span />Release intelligence</p>
          <h1>Know what&apos;s next.<br /><em>Skip the empty hype.</em></h1>
          <p>
            Kalender rilis, compatibility, watchlist, dan sinyal antusiasme
            membaca database internal. Tidak ada paid calendar API.
          </p>
          <small>Catalog updated {catalogUpdatedAt}</small>
        </div>
        {featured && (
          <article className="next-release-card glass">
            <span>Most anticipated</span>
            <strong>{featured.name}</strong>
            <p>{featured.releaseDate} • {featured.platforms.join(" / ")}</p>
            <div><b>{featured.hypeScore}</b><small>hype score</small></div>
            <em>{getCountdown(featured.releaseDateISO)}</em>
          </article>
        )}
      </section>

      <nav className="platform-tabs" aria-label="Upcoming game views">
        {[
          ["calendar", "Release Calendar"],
          ["anticipated", "Most Anticipated"],
          ["watchlist", `Watchlist (${watchedUpcoming.length})`],
        ].map(([id, label]) => (
          <button
            key={id}
            className={view === id ? "active" : ""}
            onClick={() => setView(id as UpcomingView)}
          >
            {label}
          </button>
        ))}
      </nav>

      {view === "calendar" && (
        <section className="release-calendar-section">
          <div className="platform-section-heading">
            <div>
              <p className="eyebrow"><span />Internal release calendar</p>
              <h2>A date worth<br />saving room for.</h2>
            </div>
            <label className="platform-select">
              <span>Platform</span>
              <select value={platform} onChange={(event) => setPlatform(event.target.value)}>
                <option>All platforms</option>
                {Array.from(new Set(releaseCalendar.flatMap((game) => game.platforms)))
                  .sort()
                  .map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
          </div>

          <div className="release-calendar">
            {Object.entries(calendarGroups).map(([month, monthGames]) => (
              <section key={month}>
                <div className="calendar-month">
                  <span>{month}</span>
                  <small>{monthGames.length} releases</small>
                </div>
                <div className="calendar-list">
                  {monthGames.map((game) => (
                    <article key={game.slug}>
                      <time dateTime={game.releaseDateISO ?? undefined}>
                        {game.releaseDateISO?.slice(-2) ?? "—"}
                        <small>{game.releaseDateISO?.slice(5, 7) ?? "TBA"}</small>
                      </time>
                      <img src={game.cover} alt="" loading="lazy" decoding="async" />
                      <div>
                        <span>{game.genre} • {game.platforms.join(" / ")}</span>
                        <h3>{game.name}</h3>
                        <p>{game.developer} • {game.releaseDate}</p>
                      </div>
                      <strong>{getCountdown(game.releaseDateISO)}</strong>
                      <button
                        className={wishlist.includes(game.slug) ? "active" : ""}
                        onClick={() => toggleWatchlist(game.slug)}
                        aria-label={`${wishlist.includes(game.slug) ? "Hapus" : "Tambahkan"} ${game.name} dari watchlist`}
                      >
                        {wishlist.includes(game.slug) ? "♥" : "♡"}
                      </button>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </section>
      )}

      {view === "anticipated" && (
        <section className="anticipated-section">
          <div className="platform-section-heading">
            <div>
              <p className="eyebrow"><span />Should I Play hype meter</p>
              <h2>Anticipation built<br />from our own signals.</h2>
            </div>
            <p>Hype score berasal dari watchlist, minat, views, dan data internal. Pilihanmu tersimpan secara lokal.</p>
          </div>
          <div className="anticipated-grid">
            {mostAnticipatedGames.map((game, index) => (
              <article key={game.slug}>
                <div className="anticipated-cover">
                  <img src={game.cover} alt={`Cover ${game.name}`} loading="lazy" decoding="async" />
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <strong>{game.hypeScore}<small>hype</small></strong>
                </div>
                <p>{game.releaseDate} • {getCountdown(game.releaseDateISO)}</p>
                <h3>{game.name}</h3>
                <div className="hype-choices">
                  {hypeOptions.map((option) => (
                    <button
                      key={option.id}
                      className={hypeVotes[game.slug] === option.id ? "active" : ""}
                      onClick={() => setHype(game.slug, option.id)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
                <Link href={`/game/${game.slug}`}>Compatibility & details ↗</Link>
              </article>
            ))}
          </div>
        </section>
      )}

      {view === "watchlist" && (
        <section className="upcoming-watchlist-section">
          <div className="platform-section-heading">
            <div>
              <p className="eyebrow"><span />Saved on this device</p>
              <h2>Your next releases,<br />in one calm place.</h2>
            </div>
          </div>
          {watchedUpcoming.length ? (
            <div className="upcoming-watchlist-grid">
              {watchedUpcoming.map((game) => <GameCard key={game.slug} game={game} compact />)}
            </div>
          ) : (
            <div className="platform-empty">
              <span>Nothing saved yet</span>
              <h3>Build a release watchlist.</h3>
              <p>Tambahkan game dari kalender atau halaman detail.</p>
              <button className="primary-button" onClick={() => setView("calendar")}>
                Open calendar <span>↗</span>
              </button>
            </div>
          )}
        </section>
      )}
    </main>
  );
}
