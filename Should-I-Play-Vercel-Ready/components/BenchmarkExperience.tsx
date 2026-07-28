"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  benchmarkGameOptions,
  seededBenchmarks,
  type BenchmarkReport,
} from "@/data/benchmarks";
import { cpuGroups, gpuGroups, ramOptions, resolutionOptions } from "@/data/hardware";
import { getGameBySlug } from "@/data/games";

type BenchmarkForm = Omit<BenchmarkReport, "id" | "verified" | "submittedAt">;

const defaultForm: BenchmarkForm = {
  gameSlug: "cyberpunk-2077",
  cpu: "Intel Core i5-12400F",
  gpu: "NVIDIA GeForce RTX 3060 12GB",
  ram: 16,
  resolution: "1920×1080 (1080p)",
  preset: "High",
  upscaling: "Off",
  frameGeneration: false,
  averageFps: 60,
  onePercentLow: 46,
};

export default function BenchmarkExperience() {
  const [form, setForm] = useState<BenchmarkForm>(defaultForm);
  const [localReports, setLocalReports] = useState<BenchmarkReport[]>([]);
  const [filterGame, setFilterGame] = useState("All games");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        setLocalReports(JSON.parse(localStorage.getItem("sip-benchmarks") || "[]"));
      } catch {
        setLocalReports([]);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const allReports = useMemo(
    () => [...localReports, ...seededBenchmarks],
    [localReports],
  );

  const visibleReports = useMemo(
    () =>
      allReports
        .filter((report) => filterGame === "All games" || report.gameSlug === filterGame)
        .slice(0, 14),
    [allReports, filterGame],
  );

  const verifiedCount = allReports.filter((report) => report.verified).length;
  const averageReportedFps = Math.round(
    allReports.reduce((total, report) => total + report.averageFps, 0) /
      Math.max(1, allReports.length),
  );

  const updateForm = <K extends keyof BenchmarkForm>(
    key: K,
    value: BenchmarkForm[K],
  ) => setForm((current) => ({ ...current, [key]: value }));

  const submitBenchmark = (event: FormEvent) => {
    event.preventDefault();
    const report: BenchmarkReport = {
      ...form,
      id: `local-${Date.now()}`,
      verified: false,
      submittedAt: new Date().toISOString().slice(0, 10),
    };
    const next = [report, ...localReports].slice(0, 100);
    setLocalReports(next);
    localStorage.setItem("sip-benchmarks", JSON.stringify(next));
    setSubmitted(true);
    window.setTimeout(() => setSubmitted(false), 2200);
  };

  return (
    <main className="platform-page benchmark-page">
      <section className="platform-hero benchmark-hero">
        <div>
          <p className="eyebrow"><span />Community performance lab</p>
          <h1>Real rigs.<br /><em>More honest frames.</em></h1>
          <p>
            Laporan FPS komunitas membangun dataset benchmark milik Should I
            Play sendiri. Data eksternal tidak dipanggil saat halaman dibuka.
          </p>
        </div>
        <div className="benchmark-pulse glass">
          <span>DATASET PULSE</span>
          <div><strong>{allReports.length}</strong><small>reports</small></div>
          <div><strong>{verifiedCount}</strong><small>verified</small></div>
          <div><strong>{averageReportedFps}</strong><small>avg FPS</small></div>
          <p><i /> Internal + device-local reports</p>
        </div>
      </section>

      <section className="benchmark-explorer">
        <div className="platform-section-heading">
          <div>
            <p className="eyebrow"><span />Benchmark explorer</p>
            <h2>See what players<br />actually reported.</h2>
          </div>
          <label className="platform-select">
            <span>Game</span>
            <select value={filterGame} onChange={(event) => setFilterGame(event.target.value)}>
              <option>All games</option>
              {benchmarkGameOptions.map((game) => (
                <option value={game.slug} key={game.slug}>{game.name}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="benchmark-table-wrap glass">
          <div className="benchmark-table benchmark-table-head">
            <span>Game / Rig</span>
            <span>Settings</span>
            <span>Average</span>
            <span>1% Low</span>
            <span>Status</span>
          </div>
          {visibleReports.map((report) => {
            const game = getGameBySlug(report.gameSlug);
            return (
              <article className="benchmark-table" key={report.id}>
                <div>
                  <strong>{game?.name ?? report.gameSlug}</strong>
                  <small>{report.cpu} • {report.gpu} • {report.ram} GB</small>
                </div>
                <div>
                  <strong>{report.preset} • {report.resolution.split(" ")[0]}</strong>
                  <small>{report.upscaling}{report.frameGeneration ? " + Frame Gen" : ""}</small>
                </div>
                <strong className="benchmark-fps">{report.averageFps}<small>FPS</small></strong>
                <strong>{report.onePercentLow}<small>FPS</small></strong>
                <span className={report.verified ? "report-status verified" : "report-status pending"}>
                  {report.verified ? "✓ Verified" : "Pending review"}
                </span>
              </article>
            );
          })}
        </div>
      </section>

      <section className="benchmark-submit-section" id="submit-fps">
        <div className="benchmark-submit-copy">
          <p className="eyebrow"><span />Submit your FPS</p>
          <h2>One report makes<br />the next estimate better.</h2>
          <p>
            Laporan baru divalidasi sebelum menjadi acuan global. Pada versi ini,
            kiriman tersimpan di perangkat agar tetap bekerja tanpa akun atau API
            berbayar.
          </p>
          <div className="benchmark-rules">
            <span>01</span><p>Gunakan average FPS dari sesi minimal 10 menit.</p>
            <span>02</span><p>Masukkan preset dan upscaling yang benar.</p>
            <span>03</span><p>1% low tidak boleh lebih tinggi dari average FPS.</p>
          </div>
        </div>

        <form className="benchmark-form glass" onSubmit={submitBenchmark}>
          <div className="benchmark-form-title">
            <span>NEW REPORT</span>
            <strong>{submitted ? "Saved locally ✓" : "Share a clean benchmark"}</strong>
          </div>
          <div className="benchmark-form-grid">
            <label>
              <span>Game</span>
              <select value={form.gameSlug} onChange={(event) => updateForm("gameSlug", event.target.value)}>
                {benchmarkGameOptions.map((game) => (
                  <option value={game.slug} key={game.slug}>{game.name}</option>
                ))}
              </select>
            </label>
            <label>
              <span>CPU</span>
              <select value={form.cpu} onChange={(event) => updateForm("cpu", event.target.value)}>
                {cpuGroups.map((group) => (
                  <optgroup label={group.label} key={group.label}>
                    {group.options.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}
                  </optgroup>
                ))}
              </select>
            </label>
            <label>
              <span>GPU</span>
              <select value={form.gpu} onChange={(event) => updateForm("gpu", event.target.value)}>
                {gpuGroups.map((group) => (
                  <optgroup label={group.label} key={group.label}>
                    {group.options.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}
                  </optgroup>
                ))}
              </select>
            </label>
            <label>
              <span>RAM</span>
              <select value={form.ram} onChange={(event) => updateForm("ram", Number(event.target.value))}>
                {ramOptions.map((ram) => <option value={ram} key={ram}>{ram} GB</option>)}
              </select>
            </label>
            <label>
              <span>Resolution</span>
              <select value={form.resolution} onChange={(event) => updateForm("resolution", event.target.value)}>
                {resolutionOptions.map((resolution) => <option key={resolution}>{resolution}</option>)}
              </select>
            </label>
            <label>
              <span>Preset</span>
              <select
                value={form.preset}
                onChange={(event) => updateForm("preset", event.target.value as BenchmarkForm["preset"])}
              >
                <option>Low</option><option>Medium</option><option>High</option><option>Ultra</option>
              </select>
            </label>
            <label>
              <span>Upscaling</span>
              <select
                value={form.upscaling}
                onChange={(event) => updateForm("upscaling", event.target.value as BenchmarkForm["upscaling"])}
              >
                <option>Off</option><option>DLSS</option><option>FSR</option><option>XeSS</option>
              </select>
            </label>
            <label className="benchmark-check">
              <input
                type="checkbox"
                checked={form.frameGeneration}
                onChange={(event) => updateForm("frameGeneration", event.target.checked)}
              />
              <span>Frame Generation enabled</span>
            </label>
            <label>
              <span>Average FPS</span>
              <input
                type="number"
                min="10"
                max="999"
                required
                value={form.averageFps}
                onChange={(event) => updateForm("averageFps", Number(event.target.value))}
              />
            </label>
            <label>
              <span>1% Low</span>
              <input
                type="number"
                min="5"
                max={form.averageFps}
                required
                value={form.onePercentLow}
                onChange={(event) => updateForm("onePercentLow", Number(event.target.value))}
              />
            </label>
          </div>
          <button className="primary-button" type="submit">
            Submit benchmark <span>↗</span>
          </button>
        </form>
      </section>
    </main>
  );
}
