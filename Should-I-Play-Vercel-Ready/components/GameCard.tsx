"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import type { Game } from "@/data/games";
import { formatGamePrice } from "@/data/games";

type Props = {
  game: Game;
  rank?: number;
  compact?: boolean;
  match?: number;
  predictedFps?: number;
  reason?: string;
  onCompare?: (game: Game) => void;
  onPreview?: (game: Game) => void;
};

const subscribeWishlist = (callback: () => void) => {
  window.addEventListener("sip-wishlist-change", callback);
  return () => window.removeEventListener("sip-wishlist-change", callback);
};

const getWishlistSnapshot = () => localStorage.getItem("sip-wishlist") || "[]";
const getWishlistServerSnapshot = () => "[]";

export default function GameCard({
  game,
  rank,
  compact = false,
  match,
  predictedFps,
  reason,
  onCompare,
  onPreview,
}: Props) {
  const [imageFailed, setImageFailed] = useState(false);
  const wishlistSnapshot = useSyncExternalStore(
    subscribeWishlist,
    getWishlistSnapshot,
    getWishlistServerSnapshot,
  );
  let wished = false;
  try {
    wished = (JSON.parse(wishlistSnapshot) as string[]).includes(game.slug);
  } catch {
    wished = false;
  }

  const toggleWishlist = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    try {
      const stored = JSON.parse(localStorage.getItem("sip-wishlist") || "[]") as string[];
      const next = stored.includes(game.slug)
        ? stored.filter((slug) => slug !== game.slug)
        : [...stored, game.slug];
      localStorage.setItem("sip-wishlist", JSON.stringify(next));
      window.dispatchEvent(new Event("sip-wishlist-change"));
    } catch {}
  };

  return (
    <article className={`game-card ${compact ? "compact" : ""}`}>
      <Link href={`/game/${game.slug}`} className="game-card-link" aria-label={`Buka detail ${game.name}`}>
        <div className={`game-poster ${imageFailed ? "image-failed" : ""}`}>
          {!imageFailed && (
            <img
              src={game.cover}
              alt={`Cover ${game.name}`}
              loading="lazy"
              decoding="async"
              onError={() => setImageFailed(true)}
            />
          )}
          <div className="poster-fallback">
            <span>{game.name.slice(0, 1)}</span>
            <small>{game.genre}</small>
          </div>
          <div className="poster-shade" />
          {typeof rank === "number" && <span className="rank-number">{String(rank).padStart(2, "0")}</span>}
          {typeof match === "number" && <span className="match-badge">{match}% match</span>}
          <button
            type="button"
            className={`wishlist-button ${wished ? "active" : ""}`}
            onClick={toggleWishlist}
            aria-label={wished ? `Hapus ${game.name} dari wishlist` : `Tambahkan ${game.name} ke wishlist`}
          >
            {wished ? "♥" : "♡"}
          </button>
          {onPreview && (
            <button
              type="button"
              className="quick-preview-button"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                onPreview(game);
              }}
              aria-label={`Quick preview ${game.name}`}
            >
              Quick view
            </button>
          )}
          <div className="poster-hover">
            <span className="round-arrow">↗</span>
            <p>View game</p>
          </div>
        </div>

        <div className="game-card-body">
          <div className="game-kicker">
            <span>{game.genre}</span>
            <span className="dot-separator" />
            <span>{game.upcoming ? `${game.hypeScore} hype` : game.rating}</span>
          </div>
          <h3>{game.name}</h3>
          {reason && <p className="match-reason">{reason}</p>}
          <div className="game-meta">
            <strong>{formatGamePrice(game)}</strong>
            <span>{game.upcoming ? game.releaseDate : `${game.estimatedPlaytime}h`}</span>
            {typeof predictedFps === "number" && <span className="fps-chip">{predictedFps} FPS</span>}
          </div>
        </div>
      </Link>
      {onCompare && (
        <button
          className="compare-add"
          type="button"
          onClick={() => onCompare(game)}
          aria-label={`Bandingkan ${game.name}`}
        >
          <span>+</span> Compare
        </button>
      )}
    </article>
  );
}
