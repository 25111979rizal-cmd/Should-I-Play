"use client";

import { useState } from "react";
import { mobileChipsets, mobileGames } from "@/data/mobile";

export default function MobileExperience() {
  const [chipset, setChipset] = useState("Snapdragon 8 Gen 2");
  const [ram, setRam] = useState(8);
  const [refreshRate, setRefreshRate] = useState(120);
  const [platform, setPlatform] = useState<"Android" | "iOS">("Android");
  const [genre, setGenre] = useState("All genres");

  const availableChipsets = mobileChipsets.filter((item) => item.platform === platform);
  const selectedDevice =
    availableChipsets.find((item) => item.name === chipset) ?? availableChipsets[0];
  const genres = Array.from(new Set(mobileGames.map((game) => game.genre))).sort();

  const results = mobileGames
    .filter(
      (game) =>
        game.platforms.includes(platform) &&
        (genre === "All genres" || game.genre === genre),
    )
    .map((game) => {
      const ramBonus = ram >= 12 ? 7 : ram >= 8 ? 3 : ram < 6 ? -12 : 0;
      const fps = Math.round(
        Math.max(
          20,
          Math.min(
            refreshRate,
            28 + (selectedDevice?.score ?? 3) * 16 - game.performanceTier * 12 + ramBonus,
          ),
        ),
      );
      const compatibility =
        fps >= 55 ? "Excellent" : fps >= 40 ? "Good" : fps >= 28 ? "Playable" : "Limited";
      return { game, fps, compatibility };
    })
    .sort((a, b) => b.fps - a.fps || b.game.rating - a.game.rating);

  const switchPlatform = (nextPlatform: "Android" | "iOS") => {
    const firstChipset = mobileChipsets.find((item) => item.platform === nextPlatform);
    setPlatform(nextPlatform);
    if (firstChipset) setChipset(firstChipset.name);
  };

  return (
    <main className="platform-page mobile-page">
      <section className="platform-hero mobile-hero">
        <div>
          <p className="eyebrow"><span />Mobile discovery foundation</p>
          <h1>Small screen.<br /><em>Serious game picks.</em></h1>
          <p>
            Pilih chipset, RAM, dan refresh rate. Semua prediksi membaca dataset
            perangkat serta game mobile internal, tanpa paid benchmark API.
          </p>
        </div>
        <div className="mobile-device-art" aria-hidden="true">
          <div className="phone-frame">
            <span>SHOULD I PLAY?</span>
            <strong>{selectedDevice?.gpu}</strong>
            <i />
            <b>{results[0]?.fps ?? 60} FPS</b>
            <small>{platform} performance profile</small>
          </div>
          <div className="device-orbit" />
        </div>
      </section>

      <section className="mobile-checker">
        <div className="platform-section-heading">
          <div>
            <p className="eyebrow"><span />Device performance</p>
            <h2>Tell us what&apos;s<br />inside your phone.</h2>
          </div>
          <div className="mobile-platform-toggle">
            <button className={platform === "Android" ? "active" : ""} onClick={() => switchPlatform("Android")}>
              Android
            </button>
            <button className={platform === "iOS" ? "active" : ""} onClick={() => switchPlatform("iOS")}>
              iOS
            </button>
          </div>
        </div>

        <div className="mobile-rig glass">
          <label>
            <span>Chipset</span>
            <select value={selectedDevice?.name} onChange={(event) => setChipset(event.target.value)}>
              {availableChipsets.map((item) => (
                <option key={item.name} value={item.name}>{item.name} • {item.gpu}</option>
              ))}
            </select>
          </label>
          <label>
            <span>RAM</span>
            <select value={ram} onChange={(event) => setRam(Number(event.target.value))}>
              {[4, 6, 8, 12, 16, 24].map((value) => <option value={value} key={value}>{value} GB</option>)}
            </select>
          </label>
          <label>
            <span>Display</span>
            <select value={refreshRate} onChange={(event) => setRefreshRate(Number(event.target.value))}>
              {[60, 90, 120, 144, 165].map((value) => <option value={value} key={value}>{value} Hz</option>)}
            </select>
          </label>
          <label>
            <span>Genre</span>
            <select value={genre} onChange={(event) => setGenre(event.target.value)}>
              <option>All genres</option>
              {genres.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
        </div>
      </section>

      <section className="mobile-results">
        <div className="platform-section-heading">
          <div>
            <p className="eyebrow"><span />Estimated performance</p>
            <h2>{results.length} games matched<br />to this device.</h2>
          </div>
          <p>Estimasi awal. Patch, thermal throttling, storage, dan mode daya dapat mengubah hasil nyata.</p>
        </div>

        <div className="mobile-game-grid">
          {results.map(({ game, fps, compatibility }, index) => (
            <article key={game.name}>
              <div className={`mobile-game-mark mobile-mark-${(index % 5) + 1}`}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <strong>{game.name.slice(0, 1)}</strong>
                <small>{game.platforms.join(" + ")}</small>
              </div>
              <p>{game.genre} • {game.sizeGb} GB</p>
              <h3>{game.name}</h3>
              <div className="mobile-performance-row">
                <strong>{fps}<small>FPS</small></strong>
                <span className={`compatibility-${compatibility.toLowerCase()}`}>{compatibility}</span>
              </div>
              <footer>
                <span>{game.rating}% rating</span>
                <span>{game.multiplayer ? "Multiplayer" : "Singleplayer"}</span>
                <span>{game.difficulty}</span>
              </footer>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
