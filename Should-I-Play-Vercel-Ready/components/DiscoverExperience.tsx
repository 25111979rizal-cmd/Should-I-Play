"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import GameCard from "@/components/GameCard";
import { games, genres, type Game, type GameDifficulty } from "@/data/games";

export type ViewMode =
  | "all"
  | "trending"
  | "top-rated"
  | "upcoming"
  | "released"
  | "recently-released"
  | "hidden"
  | "free"
  | "wishlist"
  | "recent";

const subscribeWishlist = (callback: () => void) => {
  window.addEventListener("sip-wishlist-change", callback);
  return () => window.removeEventListener("sip-wishlist-change", callback);
};

const getWishlistSnapshot = () => localStorage.getItem("sip-wishlist") || "[]";
const getWishlistServerSnapshot = () => "[]";

const subscribeRecent = (callback: () => void) => {
  window.addEventListener("sip-recent-change", callback);
  return () => window.removeEventListener("sip-recent-change", callback);
};
const getRecentSnapshot = () => localStorage.getItem("sip-recent") || "[]";
const getRecentServerSnapshot = () => "[]";

const tabs: { id: ViewMode; label: string }[] = [
  { id: "all", label: "All games" },
  { id: "trending", label: "Trending" },
  { id: "top-rated", label: "Top rated" },
  { id: "upcoming", label: "Upcoming" },
  { id: "released", label: "Released" },
  { id: "recently-released", label: "New releases" },
  { id: "hidden", label: "Hidden gems" },
  { id: "free", label: "Free" },
  { id: "wishlist", label: "Wishlist" },
  { id: "recent", label: "Recently viewed" },
];

type DiscoverExperienceProps = {
  initialView?: ViewMode;
  initialSearch?: string;
  focusSearch?: boolean;
};

export default function DiscoverExperience({
  initialView = "all",
  initialSearch = "",
  focusSearch = false,
}: DiscoverExperienceProps) {
  const searchRef = useRef<HTMLInputElement>(null);
  const [view, setView] = useState<ViewMode>(initialView);
  const [search, setSearch] = useState(initialSearch);
  const [genre, setGenre] = useState("All genres");
  const [mode, setMode] = useState("Any mode");
  const [difficulty, setDifficulty] = useState<"Any difficulty" | GameDifficulty>("Any difficulty");
  const [platform, setPlatform] = useState("Any platform");
  const [releaseYear, setReleaseYear] = useState("Any year");
  const [minimumFps, setMinimumFps] = useState(0);
  const [price, setPrice] = useState(900000);
  const [sort, setSort] = useState("recommended");
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(24);
  const [compareGames, setCompareGames] = useState<Game[]>([]);
  const [previewGame, setPreviewGame] = useState<Game | null>(null);
  const wishlistSnapshot = useSyncExternalStore(
    subscribeWishlist,
    getWishlistSnapshot,
    getWishlistServerSnapshot,
  );
  const recentSnapshot = useSyncExternalStore(
    subscribeRecent,
    getRecentSnapshot,
    getRecentServerSnapshot,
  );

  const wishlist = useMemo(() => {
    try {
      return JSON.parse(wishlistSnapshot) as string[];
    } catch {
      return [];
    }
  }, [wishlistSnapshot]);
  const recent = useMemo(() => {
    try {
      return JSON.parse(recentSnapshot) as string[];
    } catch {
      return [];
    }
  }, [recentSnapshot]);

  useEffect(() => {
    const keyboardSearch = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", keyboardSearch);
    if (focusSearch) {
      requestAnimationFrame(() => searchRef.current?.focus());
    }
    return () => window.removeEventListener("keydown", keyboardSearch);
  }, [focusSearch]);

  const filteredGames = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    const filtered = games.filter((game) => {
      const matchesText =
        !normalizedSearch ||
        game.name.toLowerCase().includes(normalizedSearch) ||
        game.developer.toLowerCase().includes(normalizedSearch) ||
        game.publisher.toLowerCase().includes(normalizedSearch) ||
        game.platforms.some((platformName) => platformName.toLowerCase().includes(normalizedSearch)) ||
        game.tags.some((tag) => tag.toLowerCase().includes(normalizedSearch));
      const matchesGenre = genre === "All genres" || game.genre === genre;
      const matchesMode =
        mode === "Any mode" ||
        (mode === "Multiplayer" && game.multiplayer) ||
        (mode === "Singleplayer" && !game.multiplayer);
      const matchesDifficulty = difficulty === "Any difficulty" || game.difficulty === difficulty;
      const matchesPlatform = platform === "Any platform" || game.platforms.includes(platform);
      const matchesReleaseYear = releaseYear === "Any year" || game.releaseYear === Number(releaseYear);
      const estimatedFps = Math.max(24, 112 - game.performanceTier * 17);
      const matchesFps = game.upcoming ? minimumFps === 0 : estimatedFps >= minimumFps;
      const matchesPrice = game.priceKind === "tba" || game.price <= price;
      const matchesView =
        view === "all" ||
        (view === "wishlist"
          ? wishlist.includes(game.slug)
          : view === "recent"
            ? recent.includes(game.slug)
            : view === "released"
              ? !game.upcoming
              : view === "recently-released"
                ? !game.upcoming && game.releaseYear >= 2024
                : view === "hidden"
                  ? !game.status.includes("trending") && game.rating >= 90 && game.popularityScore < 84
              : game.status.includes(view));
      return (
        matchesText &&
        matchesGenre &&
        matchesMode &&
        matchesDifficulty &&
        matchesPlatform &&
        matchesReleaseYear &&
        matchesFps &&
        matchesPrice &&
        matchesView
      );
    });

    return filtered.sort((a, b) => {
      if (view === "upcoming") return b.hypeScore - a.hypeScore;
      if (sort === "rating") return b.rating - a.rating;
      if (sort === "price-low") return Number(a.priceKind === "tba") - Number(b.priceKind === "tba") || a.price - b.price;
      if (sort === "price-high") return Number(a.priceKind === "tba") - Number(b.priceKind === "tba") || b.price - a.price;
      if (sort === "playtime") return a.estimatedPlaytime - b.estimatedPlaytime;
      return Number(b.status.includes("trending")) - Number(a.status.includes("trending")) || b.rating - a.rating;
    });
  }, [difficulty, genre, minimumFps, mode, platform, price, recent, releaseYear, search, sort, view, wishlist]);

  const resetFilters = () => {
    setSearch("");
    setGenre("All genres");
    setMode("Any mode");
    setDifficulty("Any difficulty");
    setPlatform("Any platform");
    setReleaseYear("Any year");
    setMinimumFps(0);
    setPrice(900000);
    setSort("recommended");
    setView("all");
    setVisibleCount(24);
  };

  useEffect(() => {
    if (!previewGame) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPreviewGame(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [previewGame]);

  const addCompare = (game: Game) => {
    setCompareGames((current) => {
      if (current.some((item) => item.slug === game.slug)) {
        return current.filter((item) => item.slug !== game.slug);
      }
      if (current.length >= 3) return [...current.slice(1), game];
      return [...current, game];
    });
  };

  return (
    <main className="discover-page">
      <section className="discover-hero">
        <div className="discover-hero-copy">
          <p className="eyebrow"><span />{games.length} games • one living library</p>
          <h1>Find the one<br /><em>worth your time.</em></h1>
          <p>Search everything. Filter the noise. Save what looks right, then compare the finalists side by side.</p>
        </div>
        <div className="cover-cloud" aria-hidden="true">
          {games.slice(0, 8).map((game, index) => (
            <div className={`cloud-cover cloud-${index + 1}`} key={game.slug}>
              <img src={game.cover} alt="" loading={index < 3 ? "eager" : "lazy"} decoding="async" />
            </div>
          ))}
          <div className="cloud-core"><strong>{games.length}</strong><span>curated games</span></div>
        </div>
      </section>

      <section className="library-shell">
        <div className="library-topbar glass">
          <div className="library-search">
            <span>⌕</span>
            <input
              ref={searchRef}
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setVisibleCount(24);
              }}
              placeholder="Search by game, genre, tag, or studio..."
              aria-label="Search games"
            />
            <kbd>⌘ K</kbd>
          </div>
          <button className={advancedOpen ? "active" : ""} onClick={() => setAdvancedOpen((value) => !value)}>
            <span>⌘</span> Advanced filters <i>{advancedOpen ? "−" : "+"}</i>
          </button>
        </div>

        <div className={`advanced-filters glass ${advancedOpen ? "open" : ""}`}>
          <label>
            <span>Genre</span>
            <select value={genre} onChange={(event) => setGenre(event.target.value)}>
              <option>All genres</option>
              {genres.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label>
            <span>Mode</span>
            <select value={mode} onChange={(event) => setMode(event.target.value)}>
              <option>Any mode</option><option>Singleplayer</option><option>Multiplayer</option>
            </select>
          </label>
          <label>
            <span>Difficulty</span>
            <select value={difficulty} onChange={(event) => setDifficulty(event.target.value as typeof difficulty)}>
              <option>Any difficulty</option><option>Relaxed</option><option>Moderate</option><option>Hard</option><option>Brutal</option>
            </select>
          </label>
          <label>
            <span>Max price</span>
            <select value={price} onChange={(event) => setPrice(Number(event.target.value))}>
              <option value={0}>Free only</option><option value={150000}>Under Rp150k</option><option value={300000}>Under Rp300k</option><option value={500000}>Under Rp500k</option><option value={900000}>Any price</option>
            </select>
          </label>
          <label>
            <span>Platform</span>
            <select value={platform} onChange={(event) => setPlatform(event.target.value)}>
              <option>Any platform</option>
              {Array.from(new Set(games.flatMap((game) => game.platforms)))
                .sort()
                .map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label>
            <span>Release year</span>
            <select value={releaseYear} onChange={(event) => setReleaseYear(event.target.value)}>
              <option>Any year</option>
              {Array.from(new Set(games.map((game) => game.releaseYear)))
                .filter(Boolean)
                .sort((a, b) => b - a)
                .map((year) => <option value={year} key={year}>{year}</option>)}
            </select>
          </label>
          <label>
            <span>Estimated FPS</span>
            <select value={minimumFps} onChange={(event) => setMinimumFps(Number(event.target.value))}>
              <option value={0}>Any FPS</option>
              <option value={30}>30+ FPS</option>
              <option value={60}>60+ FPS</option>
              <option value={90}>90+ FPS</option>
            </select>
          </label>
          <button onClick={resetFilters}>Reset all</button>
        </div>

        <div className="library-tabs">
          <div>
            {tabs.map((tab) => (
              <button
                key={tab.id}
                className={view === tab.id ? "active" : ""}
                onClick={() => {
                  setView(tab.id);
                  setVisibleCount(24);
                }}
              >
                {tab.label}
                {tab.id === "wishlist" && <sup>{wishlist.length}</sup>}
                {tab.id === "recent" && <sup>{recent.length}</sup>}
              </button>
            ))}
          </div>
          <label>
            <span>Sort by</span>
            <select value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="recommended">Recommended</option>
              <option value="rating">Highest rating</option>
              <option value="price-low">Price: low first</option>
              <option value="price-high">Price: high first</option>
              <option value="playtime">Shortest first</option>
            </select>
          </label>
        </div>

        <div className="library-count">
          <p><strong>{filteredGames.length}</strong> games found</p>
          <span>{view === "wishlist" || view === "recent" ? "Saved on this device" : "Static demo catalog • illustrative pricing"}</span>
        </div>

        {filteredGames.length ? (
          <>
            <div className="library-grid">
              {filteredGames.slice(0, visibleCount).map((game) => (
                <GameCard
                  key={game.slug}
                  game={game}
                  compact
                  onCompare={addCompare}
                  onPreview={setPreviewGame}
                />
              ))}
            </div>
            {visibleCount < filteredGames.length && (
              <button className="load-more" onClick={() => setVisibleCount((count) => count + 24)}>
                Load 24 more <span>↓</span>
              </button>
            )}
          </>
        ) : (
          <div className="empty-library">
            <span>0 matches</span>
            <h2>Nothing survived those filters.</h2>
            <p>Coba longgarkan budget, genre, atau tingkat kesulitannya.</p>
            <button className="primary-button" onClick={resetFilters}>Reset filters <span>↺</span></button>
          </div>
        )}
      </section>

      {previewGame && (
        <div className="quick-preview-backdrop" role="presentation" onClick={() => setPreviewGame(null)}>
          <section
            className="quick-preview glass"
            role="dialog"
            aria-modal="true"
            aria-label={`Quick preview ${previewGame.name}`}
            onClick={(event) => event.stopPropagation()}
          >
            <button className="quick-preview-close" onClick={() => setPreviewGame(null)} aria-label="Close quick preview">×</button>
            <div className="quick-preview-media">
              <img src={previewGame.screenshots[0]} alt={`${previewGame.name} gameplay`} loading="lazy" decoding="async" />
              <span>{previewGame.upcoming ? `${previewGame.hypeScore} hype` : `${previewGame.rating}% community`}</span>
            </div>
            <div className="quick-preview-copy">
              <p>{previewGame.genre} • {previewGame.developer}</p>
              <h2>{previewGame.name}</h2>
              <p>{previewGame.description}</p>
              <div className="quick-preview-stats">
                <div><span>Estimated FPS</span><strong>{previewGame.upcoming ? "TBA" : Math.max(24, 112 - previewGame.performanceTier * 17)}</strong></div>
                <div><span>Playtime</span><strong>{previewGame.upcoming ? "TBA" : `${previewGame.estimatedPlaytime}h`}</strong></div>
                <div><span>Compatibility</span><strong>{previewGame.upcoming ? "Pre-release" : previewGame.performanceTier <= 2 ? "Wide" : "Modern PC"}</strong></div>
                <div><span>Mode</span><strong>{previewGame.upcoming ? "TBA" : previewGame.multiplayer ? "Multi" : "Solo"}</strong></div>
              </div>
              <div className="quick-preview-actions">
                <Link href={`/game/${previewGame.slug}`} className="primary-button">Full analysis <span>↗</span></Link>
                <button onClick={() => addCompare(previewGame)}>+ Compare</button>
              </div>
            </div>
          </section>
        </div>
      )}

      <div className={`compare-tray glass ${compareGames.length ? "visible" : ""}`}>
        <div>
          <span>Compare tray</span>
          <strong>{compareGames.length}/3 selected</strong>
        </div>
        <div className="tray-games">
          {[0, 1, 2].map((slot) =>
            compareGames[slot] ? (
              <button key={compareGames[slot].slug} onClick={() => addCompare(compareGames[slot])}>
                <img src={compareGames[slot].cover} alt="" loading="lazy" decoding="async" />
                <span>{compareGames[slot].name}</span>
                <i>×</i>
              </button>
            ) : (
              <div className="tray-empty" key={slot}><span>+</span> Pick a game</div>
            ),
          )}
        </div>
        <Link
          className={compareGames.length < 2 ? "disabled" : ""}
          href={compareGames.length >= 2 ? `/compare?games=${compareGames.map((game) => game.slug).join(",")}` : "#"}
          aria-disabled={compareGames.length < 2}
        >
          Compare now <span>↗</span>
        </Link>
      </div>
    </main>
  );
}
