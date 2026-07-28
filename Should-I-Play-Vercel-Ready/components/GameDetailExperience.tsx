"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import GameCard from "@/components/GameCard";
import { formatGamePrice, games, type Game } from "@/data/games";

const subscribeWishlist = (callback: () => void) => {
  window.addEventListener("sip-wishlist-change", callback);
  return () => window.removeEventListener("sip-wishlist-change", callback);
};
const getWishlistSnapshot = () => localStorage.getItem("sip-wishlist") || "[]";
const getWishlistServerSnapshot = () => "[]";

export default function GameDetailExperience({ game }: { game: Game }) {
  const [selectedScreenshot, setSelectedScreenshot] = useState<number | null>(null);
  const [videoUnavailable, setVideoUnavailable] = useState(false);
  const wishlistSnapshot = useSyncExternalStore(
    subscribeWishlist,
    getWishlistSnapshot,
    getWishlistServerSnapshot,
  );
  let wishlist: string[] = [];
  try {
    wishlist = JSON.parse(wishlistSnapshot) as string[];
  } catch {
    wishlist = [];
  }
  const wished = wishlist.includes(game.slug);

  const similarGames = useMemo(
    () =>
      games
        .filter(
          (candidate) =>
            candidate.slug !== game.slug &&
            (candidate.genre === game.genre || candidate.tags.some((tag) => game.tags.includes(tag))),
        )
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 8),
    [game],
  );

  const fps = {
    low: Math.max(45, 138 - game.performanceTier * 16),
    high: Math.max(30, 112 - game.performanceTier * 17),
    ultra: Math.max(24, 88 - game.performanceTier * 15),
  };

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("sip-recent") || "[]") as string[];
      const next = [game.slug, ...stored.filter((slug) => slug !== game.slug)].slice(0, 12);
      localStorage.setItem("sip-recent", JSON.stringify(next));
      window.dispatchEvent(new Event("sip-recent-change"));
    } catch {}
  }, [game.slug]);

  useEffect(() => {
    if (selectedScreenshot === null) return;
    const handleGalleryKeys = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedScreenshot(null);
      if (event.key === "ArrowRight") {
        setSelectedScreenshot((current) =>
          current === null ? 0 : (current + 1) % game.screenshots.length,
        );
      }
      if (event.key === "ArrowLeft") {
        setSelectedScreenshot((current) =>
          current === null
            ? 0
            : (current - 1 + game.screenshots.length) % game.screenshots.length,
        );
      }
    };
    window.addEventListener("keydown", handleGalleryKeys);
    return () => window.removeEventListener("keydown", handleGalleryKeys);
  }, [game.screenshots.length, selectedScreenshot]);

  const toggleWishlist = () => {
    const next = wished ? wishlist.filter((slug) => slug !== game.slug) : [...wishlist, game.slug];
    localStorage.setItem("sip-wishlist", JSON.stringify(next));
    window.dispatchEvent(new Event("sip-wishlist-change"));
  };

  return (
    <main className="detail-page">
      <section className="detail-hero" style={{ backgroundImage: `url("${game.hero}")` }}>
        <div className="detail-hero-shade" />
        <div className="detail-grid" />
        <div className="detail-breadcrumb">
          <Link href="/">Home</Link><span>/</span><Link href="/discover">Discover</Link><span>/</span><em>{game.name}</em>
        </div>
        <div className="detail-hero-content">
          <div className="detail-cover">
            <img src={game.cover} alt={`Cover ${game.name}`} fetchPriority="high" decoding="async" />
            <span>{game.upcoming ? game.hypeScore : `${game.rating}%`}<small>{game.upcoming ? "hype" : "community"}</small></span>
          </div>
          <div className="detail-title">
            <p>{game.genre} • {game.developer} • {game.releaseDate}</p>
            <h1>{game.name}</h1>
            <div className="detail-tags">
              {game.tags.map((tag) => <span key={tag}>{tag}</span>)}
            </div>
            <p className="detail-description">{game.description}</p>
            <div className="detail-actions">
              <a href={game.steamLink} target="_blank" rel="noreferrer" className="primary-button">
                View on Steam <span>↗</span>
              </a>
              <button className={`detail-wishlist ${wished ? "active" : ""}`} onClick={toggleWishlist}>
                {wished ? "♥ In wishlist" : "♡ Add to wishlist"}
              </button>
              <Link href={`/compare?games=${game.slug}`} className="detail-compare">⇄ Compare</Link>
            </div>
          </div>
          <div className="detail-verdict">
            <span>Should you play?</span>
            <strong>{game.upcoming ? "WATCH" : "YES"}</strong>
            <p>{game.upcoming ? "Save it now, then revisit after final reviews and benchmarks." : `Strong fit for players who value ${game.tags[0].toLowerCase()} and ${game.tags[1].toLowerCase()}.`}</p>
          </div>
        </div>
        <div className="detail-quick-stats">
          <div><span>Price</span><strong>{formatGamePrice(game)}</strong><small>{game.upcoming ? "not announced" : `last known • ${game.priceUpdatedAt}`}</small></div>
          <div><span>Story</span><strong>{game.upcoming ? "TBA" : `${game.estimatedPlaytime}h`}</strong><small>{game.upcoming ? "awaiting release" : "main experience"}</small></div>
          <div><span>Difficulty</span><strong>{game.upcoming ? "TBA" : game.difficulty}</strong><small>{game.upcoming ? "awaiting reviews" : "learning curve"}</small></div>
          <div><span>Play mode</span><strong>{game.upcoming ? "TBA" : game.multiplayer ? "Multi" : "Solo"}</strong><small>{game.upcoming ? "details may change" : game.multiplayer ? "online supported" : "singleplayer focus"}</small></div>
          <div><span>Steam Deck</span><strong>{game.upcoming ? "TBA" : game.steamDeck}</strong><small>compatibility</small></div>
        </div>
      </section>

      <section className="community-score-section">
        <div>
          <p className="eyebrow"><span />{game.upcoming ? "Pre-release signal" : "Should I Play community score"}</p>
          <h2>{game.upcoming ? <>Interest now.<br /><em>Evidence after launch.</em></> : <>Five ways to<br /><em>read the experience.</em></>}</h2>
        </div>
        <div className="community-score-grid">
          {(game.upcoming
            ? [["hype", game.hypeScore] as const]
            : Object.entries(game.communityScores)
          ).map(([label, score]) => (
            <article key={label}>
              <span>{label}</span>
              <strong>{score}</strong>
              <i><b style={{ width: `${score}%` }} /></i>
            </article>
          ))}
        </div>
      </section>

      <nav className="detail-subnav glass" aria-label="Game detail sections">
        <a href="#analysis">AI analysis</a>
        <a href="#performance">Performance</a>
        <a href="#media">Media</a>
        <a href="#specs">PC specs</a>
        <a href="#similar">Similar games</a>
      </nav>

      <section className="analysis-section" id="analysis">
        <div className="detail-section-heading">
          <p className="eyebrow"><span />The honest read</p>
          <h2>Why this game<br /><em>might be your thing.</em></h2>
        </div>
        <div className="analysis-grid">
          <article className="analysis-main">
            <span className="analysis-number">01</span>
            <p className="analysis-kicker">AI fit analysis</p>
            <h3>{game.name} rewards the kind of player who enjoys {game.tags[0].toLowerCase()} without rushing the experience.</h3>
            <p>
              {game.upcoming
                ? `Game ini masih menunggu rilis. Hype internal ${game.hypeScore}/100 membantu memprioritaskan watchlist, tetapi bukan pengganti review, benchmark, harga final, atau pengalaman komunitas.`
                : `Dengan durasi utama sekitar ${game.estimatedPlaytime} jam dan tingkat kesulitan ${game.difficulty.toLowerCase()}, game ini paling pas untuk sesi bermain ${game.estimatedPlaytime > 50 ? "jangka panjang" : "beberapa malam atau akhir pekan"}. Rating ${game.rating}% memberi sinyal kualitas yang kuat, tetapi keputusan akhirnya tetap bergantung pada tempo bermain yang kamu suka.`}
            </p>
            <div className="confidence-bar"><span style={{ width: `${game.upcoming ? game.hypeScore : game.rating}%` }} /><strong>{game.upcoming ? `${game.hypeScore}% hype signal` : `${game.rating}% confidence`}</strong></div>
          </article>
          <div className="analysis-side">
            <article>
              <span>Best for</span>
              <h3>{game.multiplayer ? "Players who want a shared adventure." : "Players who want a focused solo escape."}</h3>
              <p>{game.tags.slice(0, 3).join(" • ")}</p>
            </article>
            <article className="accent-card">
              <span>Watch out for</span>
              <h3>{game.cons[0]}.</h3>
              <p>{game.cons[1]}.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="performance-section" id="performance">
        <div className="performance-copy">
          <p className="eyebrow"><span />PC performance estimate</p>
          <h2>{game.upcoming ? <>Final frames<br />wait for launch.</> : <>Know the frames<br />before you buy.</>}</h2>
          <p>{game.upcoming ? "Belum ada benchmark final. Kebutuhan sistem dan prediksi FPS di bawah adalah placeholder konservatif dan akan diganti saat data publik tersedia." : "Estimasi demo untuk PC kelas RTX 3060, RAM 16 GB, dan resolusi 1080p. Hasil asli bisa berubah berdasarkan CPU, driver, area game, dan patch terbaru."}</p>
          <div className="performance-note">
            <span>CONFIDENCE</span><strong>{game.upcoming ? "PRE-RELEASE" : game.performanceTier <= 2 ? "HIGH" : "MEDIUM"}</strong><i />
          </div>
        </div>
        <div className="fps-stage">
          <div className="fps-rings" />
          <div className="fps-core">
            <span>HIGH SETTINGS</span>
            <strong>{fps.high}<small>FPS</small></strong>
            <p>1080p native</p>
          </div>
          <div className="fps-orbit fps-low"><span>Low</span><strong>{fps.low}</strong></div>
          <div className="fps-orbit fps-ultra"><span>Ultra</span><strong>{fps.ultra}</strong></div>
          <div className="fps-orbit fps-target"><span>1% low</span><strong>{Math.round(fps.high * 0.78)}</strong></div>
        </div>
      </section>

      <section className="media-section" id="media">
        <div className="detail-section-heading inline-heading">
          <div>
            <p className="eyebrow"><span />See it in motion</p>
            <h2>One world.<br />Three glimpses.</h2>
          </div>
          <a href={game.trailer} target="_blank" rel="noreferrer" className="trailer-round">
            <span>▶</span><small>Watch official<br />trailer</small>
          </a>
        </div>
        <div className="gameplay-preview">
          <div className="gameplay-video-frame">
            {game.gameplayVideo && !videoUnavailable ? (
              <video
                controls
                playsInline
                preload="metadata"
                poster={game.gameplayPoster}
                onError={() => setVideoUnavailable(true)}
                aria-label={`${game.name} gameplay video preview`}
              >
                <source src={game.gameplayVideo} type="application/x-mpegURL" />
              </video>
            ) : (
              <a
                href={game.gameplayLink}
                target="_blank"
                rel="noreferrer"
                className="gameplay-video-fallback"
                style={{ backgroundImage: `url("${game.gameplayPoster}")` }}
                aria-label={`Buka video gameplay ${game.name}`}
              >
                <span>▶</span>
                <strong>Open gameplay video</strong>
              </a>
            )}
          </div>
          <div className="gameplay-preview-copy">
            <p className="eyebrow"><span />Gameplay video</p>
            <h3>{game.gameplayTitle}</h3>
            <p>
              Preview resmi dari halaman game jika tersedia. Untuk video
              gameplay yang lebih panjang, buka pencarian gameplay tanpa
              commentary.
            </p>
            <div>
              <a href={game.gameplayLink} target="_blank" rel="noreferrer">
                Full gameplay videos ↗
              </a>
              <a href={game.steamLink} target="_blank" rel="noreferrer">
                Steam media ↗
              </a>
            </div>
          </div>
        </div>
        <div className="screenshot-grid">
          {game.screenshots.map((screenshot, index) => (
            <figure key={screenshot} className={`screenshot-${index + 1}`}>
              <button onClick={() => setSelectedScreenshot(index)} aria-label={`Buka screenshot ${index + 1} fullscreen`}>
                <img
                  src={screenshot}
                  alt={`${game.name} screenshot ${index + 1}`}
                  loading="lazy"
                  decoding="async"
                />
                <span>EXPAND ↗</span>
              </button>
              <figcaption>0{index + 1} / {game.name}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {selectedScreenshot !== null && (
        <div className="media-lightbox" role="dialog" aria-modal="true" aria-label={`${game.name} screenshot viewer`}>
          <button className="lightbox-close" onClick={() => setSelectedScreenshot(null)} aria-label="Tutup galeri">×</button>
          <button
            className="lightbox-arrow lightbox-previous"
            onClick={() =>
              setSelectedScreenshot(
                (selectedScreenshot - 1 + game.screenshots.length) % game.screenshots.length,
              )
            }
            aria-label="Screenshot sebelumnya"
          >
            ←
          </button>
          <figure>
            <img
              src={game.screenshots[selectedScreenshot]}
              alt={`${game.name} screenshot ${selectedScreenshot + 1}`}
              decoding="async"
            />
            <figcaption>{String(selectedScreenshot + 1).padStart(2, "0")} / {String(game.screenshots.length).padStart(2, "0")} • {game.name}</figcaption>
          </figure>
          <button
            className="lightbox-arrow lightbox-next"
            onClick={() => setSelectedScreenshot((selectedScreenshot + 1) % game.screenshots.length)}
            aria-label="Screenshot berikutnya"
          >
            →
          </button>
        </div>
      )}

      <section className="spec-section" id="specs">
        <div className="detail-section-heading">
          <p className="eyebrow"><span />Before you install</p>
          <h2>PC requirements,<br /><em>without the fine print.</em></h2>
        </div>
        <div className="spec-columns">
          <article>
            <div className="spec-title"><span>01</span><div><strong>Minimum</strong><small>Get in the door</small></div></div>
            {Object.entries(game.minimumSpec).map(([key, value]) => (
              <div className="spec-row" key={key}><span>{key}</span><strong>{value}</strong></div>
            ))}
          </article>
          <article className="recommended-spec">
            <div className="spec-title"><span>02</span><div><strong>Recommended</strong><small>The sweet spot</small></div><em>OUR PICK</em></div>
            {Object.entries(game.recommendedSpec).map(([key, value]) => (
              <div className="spec-row" key={key}><span>{key}</span><strong>{value}</strong></div>
            ))}
          </article>
        </div>
      </section>

      <section className="good-bad-section">
        <article>
          <p className="eyebrow"><span />What lands</p>
          <h2>The good.</h2>
          <ul>{game.pros.map((item) => <li key={item}><span>+</span>{item}</li>)}</ul>
        </article>
        <article>
          <p className="eyebrow orange-dot"><span />What might not</p>
          <h2>The catch.</h2>
          <ul>{game.cons.map((item) => <li key={item}><span>−</span>{item}</li>)}</ul>
        </article>
      </section>

      <section className="similar-section" id="similar">
        <div className="section-heading">
          <div>
            <p className="eyebrow"><span />Same energy</p>
            <h2>If you like this,<br />keep going.</h2>
          </div>
          <Link href={`/discover?search=${encodeURIComponent(game.genre)}`} className="text-button">Explore {game.genre} <span>↗</span></Link>
        </div>
        <div className="similar-grid">
          {similarGames.slice(0, 4).map((similar) => <GameCard game={similar} key={similar.slug} compact />)}
        </div>
      </section>
    </main>
  );
}
