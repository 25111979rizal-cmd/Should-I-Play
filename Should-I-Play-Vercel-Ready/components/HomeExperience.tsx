"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import GameCard from "@/components/GameCard";
import {
  featuredGames,
  freeGames,
  games,
  genres,
  topRatedGames,
  trendingGames,
  upcomingGames,
  type Game,
} from "@/data/games";
import {
  cpuCount,
  cpuGroups,
  getCpuScore,
  getGpuScore,
  getResolutionPenalty,
  gpuCount,
  gpuGroups,
  ramOptions,
  refreshRateOptions,
  resolutionOptions,
  storageOptions,
} from "@/data/hardware";
import { seededBenchmarks } from "@/data/benchmarks";
import { hiddenGemGames, releaseCalendar } from "@/data/intelligence";
import { mobileGames } from "@/data/mobile";

type FormState = {
  cpu: string;
  gpu: string;
  ram: number;
  storage: string;
  resolution: string;
  refreshRate: number;
  genre: string;
  mode: string;
  playstyle: string;
  story: number;
  favorite: string;
  budget: number;
  time: number;
};

type Recommendation = {
  game: Game;
  match: number;
  fps: number;
  reason: string;
};

const defaultForm: FormState = {
  cpu: "Intel Core i5-12400F",
  gpu: "NVIDIA GeForce RTX 3060 12GB",
  ram: 16,
  storage: "NVMe SSD — 250–500 GB kosong",
  resolution: "1920×1080 (1080p)",
  refreshRate: 144,
  genre: "Action RPG",
  mode: "Any",
  playstyle: "Balanced",
  story: 4,
  favorite: "Elden Ring, Cyberpunk 2077",
  budget: 500000,
  time: 36,
};

const motionLabels = ["Breathe", "Match", "Play", "Remember"];

function makeRecommendations(form: FormState): Recommendation[] {
  const gpuScore = getGpuScore(form.gpu);
  const cpuScore = getCpuScore(form.cpu);
  const resolutionPenalty = getResolutionPenalty(form.resolution);

  return games
    .filter((game) => !game.upcoming)
    .map((game) => {
      const genreMatch =
        game.genre.toLowerCase().includes(form.genre.toLowerCase()) ||
        game.tags.some((tag) => tag.toLowerCase().includes(form.genre.toLowerCase()));
      const withinBudget = game.price <= form.budget || form.budget >= 900000;
      const timeDifference = Math.abs(game.estimatedPlaytime - form.time);
      const timeFit = Math.max(0, 16 - timeDifference * 0.25);
      const modeFit =
        form.mode === "Any" ||
        (form.mode === "Multiplayer" && game.multiplayer) ||
        (form.mode === "Singleplayer" && !game.multiplayer);
      const styleFit =
        form.playstyle === "Balanced" ||
        (form.playstyle === "Casual" && ["Relaxed", "Moderate"].includes(game.difficulty)) ||
        (form.playstyle === "Hardcore" && ["Hard", "Brutal"].includes(game.difficulty));
      const requiredGpu = [1.2, 2.5, 4, 5.5][game.performanceTier - 1] ?? 4;
      const requiredCpu = [2, 3, 4.2, 5.2][game.performanceTier - 1] ?? 4.2;
      const hardwareFit = gpuScore >= requiredGpu && cpuScore >= requiredCpu;
      let score =
        34 +
        (genreMatch ? 24 : 0) +
        (withinBudget ? 10 : -20) +
        timeFit +
        (modeFit ? 8 : -10) +
        (styleFit ? 6 : 0) +
        (hardwareFit ? 7 : -16) +
        (game.rating - 80) * 0.35;
      score = Math.max(43, Math.min(99, Math.round(score)));
      const ramBonus = form.ram >= 32 ? 5 : form.ram >= 16 ? 2 : form.ram < 8 ? -12 : 0;
      const gpuLimitedFps =
        34 + gpuScore * 14 - game.performanceTier * 12 - resolutionPenalty + ramBonus;
      const cpuCeilingFps = 38 + cpuScore * 18 - game.performanceTier * 3;
      const fps = Math.round(
        Math.max(18, Math.min(form.refreshRate, gpuLimitedFps, cpuCeilingFps)),
      );
      const reasons = [
        genreMatch ? `nyambung dengan genre ${form.genre}` : `punya elemen ${game.tags[0].toLowerCase()} yang dekat dengan seleramu`,
        withinBudget ? "masuk budget" : "layak ditunggu saat diskon",
        hardwareFit ? `aman untuk ${form.gpu}` : "lebih cocok dengan pengaturan grafis rendah",
      ];
      return { game, match: score, fps, reason: `${reasons[0]}, ${reasons[1]}, dan ${reasons[2]}.` };
    })
    .sort((a, b) => b.match - a.match || b.game.rating - a.game.rating)
    .slice(0, 6);
}

function GameRail({
  eyebrow,
  title,
  description,
  items,
  numbered = false,
}: {
  eyebrow: string;
  title: string;
  description: string;
  items: Game[];
  numbered?: boolean;
}) {
  const railRef = useRef<HTMLDivElement>(null);
  const scrollRail = (direction: number) => {
    railRef.current?.scrollBy({ left: direction * 520, behavior: "smooth" });
  };

  return (
    <section className="game-rail-section reveal">
      <div className="section-heading">
        <div>
          <p className="eyebrow"><span />{eyebrow}</p>
          <h2>{title}</h2>
          <p className="section-description">{description}</p>
        </div>
        <div className="rail-controls">
          <button onClick={() => scrollRail(-1)} aria-label="Geser ke kiri">←</button>
          <button onClick={() => scrollRail(1)} aria-label="Geser ke kanan">→</button>
        </div>
      </div>
      <div className="game-rail" ref={railRef}>
        {items.map((game, index) => (
          <GameCard key={game.slug} game={game} rank={numbered ? index + 1 : undefined} />
        ))}
        <Link href="/discover" className="rail-end-card">
          <span>{games.length}</span>
          <strong>Lihat semua game</strong>
          <i>↗</i>
        </Link>
      </div>
    </section>
  );
}

export default function HomeExperience() {
  const rootRef = useRef<HTMLElement>(null);
  const [form, setForm] = useState<FormState>(defaultForm);
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [activeResult, setActiveResult] = useState(0);
  const [formStep, setFormStep] = useState(1);

  const featured = featuredGames[0];
  const result = recommendations[activeResult];

  useEffect(() => {
    const context = gsap.context(() => {
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!reducedMotion) {
        gsap.from(".hero-line > span", {
          yPercent: 115,
          duration: 0.9,
          ease: "power4.out",
          stagger: 0.09,
          delay: 0.28,
        });
        gsap.from(".hero-intro, .hero-actions, .hero-proof", {
          opacity: 0,
          y: 22,
          duration: 0.65,
          ease: "power3.out",
          stagger: 0.09,
          delay: 0.44,
        });
        gsap.from(".hero-visual", {
          opacity: 0,
          scale: 0.94,
          rotate: 1.5,
          duration: 0.9,
          ease: "expo.out",
          delay: 0.4,
        });
      }
    }, rootRef);

    const revealElements = Array.from(
      rootRef.current?.querySelectorAll<HTMLElement>(".reveal") ?? [],
    );
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let observer: IntersectionObserver | undefined;

    if (reducedMotion || !("IntersectionObserver" in window)) {
      revealElements.forEach((element) => element.classList.add("is-visible"));
    } else {
      revealElements.forEach((element) => element.classList.add("reveal-pending"));
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const element = entry.target as HTMLElement;
            element.classList.add("is-visible");
            observer?.unobserve(element);
          });
        },
        { rootMargin: "0px 0px -10% 0px", threshold: 0.05 },
      );
      revealElements.forEach((element) => observer?.observe(element));
    }

    return () => {
      observer?.disconnect();
      context.revert();
    };
  }, []);

  const updateForm = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const runMatch = () => {
    setLoading(true);
    setRecommendations([]);
    setActiveResult(0);
    window.setTimeout(() => {
      setRecommendations(makeRecommendations(form));
      setLoading(false);
      window.setTimeout(() => {
        document.querySelector("#results")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 90);
    }, 1350);
  };

  const formSummary = useMemo(
    () => [
      `${form.gpu} • ${form.ram} GB`,
      `${form.genre} • ${form.playstyle}`,
      form.budget >= 900000 ? "Budget fleksibel" : `Budget Rp${Math.round(form.budget / 1000)}k`,
      `${form.time} jam luang`,
    ],
    [form],
  );

  return (
    <main ref={rootRef}>
      <section className="hero">
        <div className="hero-grid-lines" aria-hidden="true" />
        <div className="hero-copy">
          <p className="eyebrow hero-intro"><span />AI-powered game matchmaker</p>
          <h1>
            <span className="hero-line"><span>Stop scrolling.</span></span>
            <span className="hero-line hero-line-accent"><span>Start playing.</span></span>
          </h1>
          <p className="hero-intro hero-description">
            Spesifikasi PC, selera, budget, dan waktu luangmu masuk. Satu daftar game yang benar-benar layak dimainkan keluar.
          </p>
          <div className="hero-actions">
            <a href="#match" className="primary-button magnetic">
              Find my game <span>↘</span>
            </a>
            <Link href="/discover" className="text-button">
              Explore {games.length} games <span>↗</span>
            </Link>
          </div>
          <div className="hero-proof">
            <div className="avatar-stack">
              {featuredGames.slice(2, 6).map((game) => (
                <img key={game.slug} src={game.cover} alt="" loading="lazy" decoding="async" />
              ))}
            </div>
            <div>
              <strong>24,819</strong>
              <span>better picks made this week</span>
            </div>
          </div>
        </div>

        <div className="hero-visual" aria-label={`Featured game ${featured.name}`}>
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
          <div className="hero-visual-card">
            <img src={featured.cover} alt={`Cover ${featured.name}`} fetchPriority="high" decoding="async" />
            <div className="hero-card-overlay">
              <span className="live-pill"><i /> AI PICK 01</span>
              <div>
                <p>{featured.genre} • {featured.rating}%</p>
                <h2>{featured.name}</h2>
              </div>
              <div className="match-circle">
                <strong>98</strong>
                <span>match</span>
              </div>
            </div>
          </div>
          <div className="floating-chip chip-fps">
            <small>Predicted</small><strong>92 FPS</strong>
          </div>
          <div className="floating-chip chip-time">
            <small>Story</small><strong>{featured.estimatedPlaytime}h</strong>
          </div>
          <div className="hero-note">
            <span>01</span>
            <p>One sharp answer<br />instead of 40 open tabs.</p>
          </div>
        </div>

        <div className="scroll-cue">
          <span>SCROLL TO MATCH</span>
          <i />
        </div>
      </section>

      <section className="signal-strip" aria-label="Platform capabilities">
        <div className="signal-track">
          {[...motionLabels, ...motionLabels].map((label, index) => (
            <span key={`${label}-${index}`}><i>✦</i>{label}</span>
          ))}
        </div>
      </section>

      <section className="manifesto reveal">
        <p className="manifesto-index">/ 01 — THE PROBLEM</p>
        <h2>
          Your backlog is huge.<br />
          <span>Your free time isn&apos;t.</span>
        </h2>
        <div className="manifesto-side">
          <p>
            Recommendation lists treat every player the same. We read the things that actually change a good choice: your machine, mood, money, and minutes.
          </p>
          <Link href="#match">Build your match profile <span>↘</span></Link>
        </div>
      </section>

      <section className="match-section" id="match">
        <div className="match-heading reveal">
          <p className="eyebrow"><span />Your gaming fingerprint</p>
          <h2>Tell us what your<br /><em>perfect night</em> looks like.</h2>
          <p>Tiga kelompok input. Kurang dari satu menit. Tanpa login.</p>
        </div>

        <div className="match-layout reveal">
          <aside className="match-steps">
            {[
              ["01", "Your rig", "Can it run?"],
              ["02", "Your taste", "Will you love it?"],
              ["03", "Your limits", "Does it fit?"],
            ].map(([number, title, subtitle], index) => (
              <button
                key={number}
                className={formStep === index + 1 ? "active" : ""}
                onClick={() => setFormStep(index + 1)}
              >
                <span>{number}</span>
                <div><strong>{title}</strong><small>{subtitle}</small></div>
              </button>
            ))}
            <div className="privacy-note">
              <span>◌</span>
              <p>Data stays on your device. No account needed.</p>
            </div>
          </aside>

          <div className="match-form glass">
            <div className="form-topline">
              <span>STEP {String(formStep).padStart(2, "0")} / 03</span>
              <div><i className={formStep >= 1 ? "done" : ""} /><i className={formStep >= 2 ? "done" : ""} /><i className={formStep >= 3 ? "done" : ""} /></div>
            </div>

            {formStep === 1 && (
              <div className="form-panel">
                <div className="form-panel-title">
                  <span className="panel-icon">⌁</span>
                  <div>
                    <h3>What&apos;s inside your PC?</h3>
                    <p>Kami pakai ini untuk memprediksi FPS dan setting yang nyaman.</p>
                    <div className="hardware-counts" aria-label="Cakupan database komponen">
                      <span>{cpuCount} CPU</span>
                      <span>{gpuCount} GPU</span>
                      <span>Desktop + laptop</span>
                    </div>
                  </div>
                </div>
                <div className="field-grid">
                  <label>
                    <span>Processor</span>
                    <select value={form.cpu} onChange={(e) => updateForm("cpu", e.target.value)}>
                      {cpuGroups.map((hardwareGroup) => (
                        <optgroup key={hardwareGroup.label} label={hardwareGroup.label}>
                          {hardwareGroup.options.map((option) => (
                            <option key={option.value} value={option.value}>{option.label}</option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span>Graphics card</span>
                    <select value={form.gpu} onChange={(e) => updateForm("gpu", e.target.value)}>
                      {gpuGroups.map((hardwareGroup) => (
                        <optgroup key={hardwareGroup.label} label={hardwareGroup.label}>
                          {hardwareGroup.options.map((option) => (
                            <option key={option.value} value={option.value}>{option.label}</option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span>Memory</span>
                    <select value={form.ram} onChange={(e) => updateForm("ram", Number(e.target.value))}>
                      {ramOptions.map((ram) => <option key={ram} value={ram}>{ram} GB RAM</option>)}
                    </select>
                  </label>
                  <label>
                    <span>Storage</span>
                    <select value={form.storage} onChange={(e) => updateForm("storage", e.target.value)}>
                      {storageOptions.map((storage) => <option key={storage}>{storage}</option>)}
                    </select>
                  </label>
                  <label>
                    <span>Resolution</span>
                    <select value={form.resolution} onChange={(e) => updateForm("resolution", e.target.value)}>
                      {resolutionOptions.map((resolution) => <option key={resolution}>{resolution}</option>)}
                    </select>
                  </label>
                  <label>
                    <span>Refresh rate</span>
                    <select value={form.refreshRate} onChange={(e) => updateForm("refreshRate", Number(e.target.value))}>
                      {refreshRateOptions.map((rate) => <option key={rate} value={rate}>{rate} Hz</option>)}
                    </select>
                  </label>
                </div>
              </div>
            )}

            {formStep === 2 && (
              <div className="form-panel">
                <div className="form-panel-title">
                  <span className="panel-icon">✦</span>
                  <div><h3>What keeps you playing?</h3><p>Selera kecilmu sering lebih penting daripada skor review.</p></div>
                </div>
                <div className="field-grid">
                  <label>
                    <span>Favorite genre</span>
                    <select value={form.genre} onChange={(e) => updateForm("genre", e.target.value)}>
                      {genres.map((genre) => <option key={genre}>{genre}</option>)}
                    </select>
                  </label>
                  <label>
                    <span>Play mode</span>
                    <select value={form.mode} onChange={(e) => updateForm("mode", e.target.value)}>
                      <option>Any</option><option>Singleplayer</option><option>Multiplayer</option>
                    </select>
                  </label>
                  <label>
                    <span>Playstyle</span>
                    <select value={form.playstyle} onChange={(e) => updateForm("playstyle", e.target.value)}>
                      <option>Casual</option><option>Balanced</option><option>Hardcore</option>
                    </select>
                  </label>
                  <label>
                    <span>Story importance</span>
                    <select value={form.story} onChange={(e) => updateForm("story", Number(e.target.value))}>
                      <option value={1}>Nice to have</option><option value={3}>Important</option><option value={4}>Very important</option><option value={5}>Everything</option>
                    </select>
                  </label>
                  <label className="field-wide">
                    <span>Games you already love</span>
                    <input value={form.favorite} onChange={(e) => updateForm("favorite", e.target.value)} placeholder="e.g. Elden Ring, Stardew Valley" />
                  </label>
                </div>
              </div>
            )}

            {formStep === 3 && (
              <div className="form-panel">
                <div className="form-panel-title">
                  <span className="panel-icon">◎</span>
                  <div><h3>Make it fit real life.</h3><p>Game terbaik adalah game yang sempat dan mampu kamu mainkan.</p></div>
                </div>
                <div className="range-block">
                  <div><span>Maximum budget</span><strong>{form.budget >= 900000 ? "Flexible" : `Rp${Math.round(form.budget / 1000)}.000`}</strong></div>
                  <input type="range" min="0" max="900000" step="50000" value={form.budget} onChange={(e) => updateForm("budget", Number(e.target.value))} />
                  <div className="range-labels"><span>Gratis</span><span>Rp450k</span><span>Fleksibel</span></div>
                </div>
                <div className="range-block">
                  <div><span>Time available</span><strong>{form.time} hours</strong></div>
                  <input type="range" min="3" max="120" step="3" value={form.time} onChange={(e) => updateForm("time", Number(e.target.value))} />
                  <div className="range-labels"><span>One weekend</span><span>30 hours</span><span>Long haul</span></div>
                </div>
                <div className="profile-summary">
                  {formSummary.map((item) => <span key={item}>✓ {item}</span>)}
                </div>
              </div>
            )}

            <div className="form-footer">
              <button className="back-button" onClick={() => setFormStep(Math.max(1, formStep - 1))} disabled={formStep === 1}>← Back</button>
              {formStep < 3 ? (
                <button className="primary-button" onClick={() => setFormStep(formStep + 1)}>Continue <span>→</span></button>
              ) : (
                <button className="primary-button ai-button" onClick={runMatch} disabled={loading}>
                  <i>✦</i>{loading ? "Reading your profile..." : "Find my best games"}<span>→</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {(loading || recommendations.length > 0) && (
        <section className="results-section" id="results">
          <div className="results-heading">
            <p className="eyebrow"><span />Personalized by your profile</p>
            <h2>{loading ? `Reading ${games.length} games...` : "Six games. Zero guesswork."}</h2>
          </div>
          {loading ? (
            <div className="skeleton-results">
              <div className="skeleton-feature skeleton" />
              <div className="skeleton-side">
                {[0, 1, 2].map((item) => <div className="skeleton-row skeleton" key={item} />)}
              </div>
            </div>
          ) : result ? (
            <div className="result-showcase">
              <div className="result-hero" style={{ backgroundImage: `url("${result.game.hero}")` }}>
                <div className="result-shade" />
                <div className="result-score">
                  <span>Your #1 match</span>
                  <strong>{result.match}<small>%</small></strong>
                </div>
                <div className="result-main-copy">
                  <p>{result.game.genre} • {result.game.developer}</p>
                  <h3>{result.game.name}</h3>
                  <p>{result.reason}</p>
                  <div className="result-actions">
                    <Link href={`/game/${result.game.slug}`} className="primary-button">See full analysis <span>↗</span></Link>
                    <a href={result.game.trailer} target="_blank" rel="noreferrer" className="play-trailer"><i>▶</i> Trailer</a>
                  </div>
                </div>
                <div className="result-stats">
                  <div><span>Predicted FPS</span><strong>{result.fps}</strong><small>{form.resolution} • High</small></div>
                  <div><span>Finish time</span><strong>{result.game.estimatedPlaytime}h</strong><small>Main story</small></div>
                  <div><span>Difficulty</span><strong>{result.game.difficulty}</strong><small>Adaptive pace</small></div>
                </div>
              </div>
              <div className="result-list">
                {recommendations.map((item, index) => (
                  <button
                    key={item.game.slug}
                    className={activeResult === index ? "active" : ""}
                    onClick={() => setActiveResult(index)}
                  >
                    <span className="result-list-rank">0{index + 1}</span>
                    <img src={item.game.cover} alt="" loading="lazy" decoding="async" />
                    <div><strong>{item.game.name}</strong><small>{item.game.genre} • {item.fps} FPS</small></div>
                    <em>{item.match}%</em>
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </section>
      )}

      <GameRail
        eyebrow="Trending now"
        title="The games everyone is talking about."
        description="Yang lagi ramai, tetapi tetap disaring berdasarkan kualitas komunitas dan pengalaman bermain."
        items={trendingGames.slice(0, 10)}
        numbered
      />

      <section className="editorial-feature reveal">
        <div className="editorial-image">
          <img src={featuredGames[2].hero} alt={featuredGames[2].name} loading="lazy" decoding="async" />
          <div className="scan-line" />
          <span className="vertical-label">PERFORMANCE INTELLIGENCE / 03</span>
        </div>
        <div className="editorial-copy">
          <p className="eyebrow"><span />Beyond system requirements</p>
          <h2>“Can I run it?”<br /><em>is only the start.</em></h2>
          <p>
            Prediksi kami membaca GPU, CPU, RAM, resolusi, sampai target refresh rate. Hasilnya bukan sekadar yes atau no, tetapi setting dan FPS yang masuk akal.
          </p>
          <div className="metric-list">
            <div><strong>92</strong><span>estimated FPS<br />at 1080p high</span></div>
            <div><strong>16<small>GB</small></strong><span>recommended<br />memory</span></div>
            <div><strong>A</strong><span>performance<br />confidence</span></div>
          </div>
          <Link href="/game/elden-ring" className="text-button">See a full performance readout <span>↗</span></Link>
        </div>
      </section>

      <GameRail
        eyebrow="Coming soon"
        title="Worth making room for."
        description="Rilisan mendatang dari katalog contoh kami. Tambahkan ke wishlist dan cek lagi saat waktunya tiba."
        items={upcomingGames.slice(0, 10)}
      />

      <section className="compare-story reveal">
        <div className="compare-copy">
          <p className="eyebrow"><span />Decision mode</p>
          <h2>Three good games.<br />One honest answer.</h2>
          <p>Bandingkan performa, durasi, tingkat kesulitan, harga, mode bermain, dan kecocokan PC dalam satu layar yang bersih.</p>
          <Link href="/compare" className="primary-button">Compare games <span>↗</span></Link>
        </div>
        <div className="compare-stack">
          {featuredGames.slice(3, 6).map((game, index) => (
            <div className={`stack-card stack-${index + 1}`} key={game.slug}>
              <img src={game.cover} alt={game.name} loading="lazy" decoding="async" />
              <span>{game.rating}%</span>
            </div>
          ))}
          <div className="stack-center">VS</div>
        </div>
      </section>

      <section className="platform-map-section reveal">
        <div className="platform-section-heading">
          <div>
            <p className="eyebrow"><span />The platform is growing</p>
            <h2>More than a list.<br /><em>A living game system.</em></h2>
          </div>
          <p>Semua fitur membaca data internal atau penyimpanan perangkat. Tidak ada paid API yang wajib agar halaman tetap hidup.</p>
        </div>
        <div className="platform-map-grid">
          {[
            {
              href: "/rankings",
              index: "01",
              label: "Tier List & GOTY",
              metric: `${games.length} catalog records`,
              copy: "Community ratings, internal quality signals, and a separate official archive.",
            },
            {
              href: "/upcoming",
              index: "02",
              label: "Release Calendar",
              metric: `${releaseCalendar.length} tracked releases`,
              copy: "Countdowns, Most Anticipated, Hype Meter, and an upcoming watchlist.",
            },
            {
              href: "/benchmarks",
              index: "03",
              label: "Community FPS",
              metric: `${seededBenchmarks.length} benchmark reports`,
              copy: "CPU, GPU, settings, average FPS, and 1% low from real rig profiles.",
            },
            {
              href: "/mobile",
              index: "04",
              label: "Mobile Performance",
              metric: `${mobileGames.length} mobile games`,
              copy: "Android and iOS recommendations matched to chipset, RAM, and display.",
            },
            {
              href: "/discover?view=hidden",
              index: "05",
              label: "Hidden Gems",
              metric: `${hiddenGemGames.length} quiet standouts`,
              copy: "High-quality games that are not carried by trending status alone.",
            },
            {
              href: "/admin",
              index: "06",
              label: "Local Data Studio",
              metric: "CSV + JSON ready",
              copy: "Add, edit, archive, trace sources, and catch duplicates before import.",
            },
          ].map((item) => (
            <Link href={item.href} className="platform-map-card" key={item.href}>
              <span>{item.index}</span>
              <p>{item.metric}</p>
              <h3>{item.label}</h3>
              <small>{item.copy}</small>
              <i>↗</i>
            </Link>
          ))}
        </div>
      </section>

      <GameRail
        eyebrow="Zero rupiah"
        title="Great games. No checkout anxiety."
        description="Game gratis yang masih punya komunitas, progres, dan alasan kuat untuk terus dimainkan."
        items={freeGames.slice(0, 10)}
      />

      <GameRail
        eyebrow="Top rated"
        title="Loved for a reason."
        description="Klasik modern dan favorit komunitas dengan rating tertinggi di katalog."
        items={topRatedGames.slice(0, 10)}
        numbered
      />

      <section className="final-cta reveal">
        <div className="cta-grid" aria-hidden="true" />
        <p>YOUR NEXT FAVORITE GAME IS ALREADY HERE</p>
        <h2>Ready to stop<br /><em>guessing?</em></h2>
        <a href="#match" className="primary-button light-button">Build my match <span>↗</span></a>
        <div className="cta-marquee">
          <span>PLAY SOMETHING YOU&apos;LL LOVE • PLAY SOMETHING YOU&apos;LL LOVE • PLAY SOMETHING YOU&apos;LL LOVE • </span>
        </div>
      </section>
    </main>
  );
}
