"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { games, genres } from "@/data/games";
import { cpuCount, gpuCount } from "@/data/hardware";

type AdminView = "games" | "import" | "sources";

type AdminGameRecord = {
  id: string;
  name: string;
  developer: string;
  publisher: string;
  genre: string;
  releaseDate: string;
  platforms: string[];
  trailer: string;
  sourceType: "manual" | "steam" | "rawg" | "community";
  sourceId: string;
  lastUpdated: string;
  archived: boolean;
};

const emptyRecord: Omit<AdminGameRecord, "id" | "lastUpdated" | "archived"> = {
  name: "",
  developer: "",
  publisher: "",
  genre: "Action",
  releaseDate: "",
  platforms: ["PC"],
  trailer: "",
  sourceType: "manual",
  sourceId: "",
};

const normalizeImportedRecord = (
  input: Record<string, unknown>,
  index: number,
): AdminGameRecord => ({
  id: String(input.id || `import-${Date.now()}-${index}`),
  name: String(input.name || input.title || "").trim(),
  developer: String(input.developer || "Unknown").trim(),
  publisher: String(input.publisher || input.developer || "Unknown").trim(),
  genre: String(input.genre || "Other").trim(),
  releaseDate: String(input.releaseDate || input.release_date || "TBA").trim(),
  platforms: Array.isArray(input.platforms)
    ? input.platforms.map(String)
    : String(input.platforms || "PC").split(/[|,]/).map((item) => item.trim()),
  trailer: String(input.trailer || "").trim(),
  sourceType: ["steam", "rawg", "community"].includes(String(input.sourceType))
    ? (String(input.sourceType) as AdminGameRecord["sourceType"])
    : "manual",
  sourceId: String(input.sourceId || input.source_id || "").trim(),
  lastUpdated: new Date().toISOString().slice(0, 10),
  archived: Boolean(input.archived),
});

const parseCsv = (value: string) => {
  const lines = value.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return [];
  const headers = lines[0].split(",").map((header) => header.trim());
  return lines.slice(1).map((line) =>
    line.split(",").reduce<Record<string, string>>((record, cell, index) => {
      record[headers[index]] = cell.trim();
      return record;
    }, {}),
  );
};

export default function AdminExperience() {
  const [view, setView] = useState<AdminView>("games");
  const [records, setRecords] = useState<AdminGameRecord[]>([]);
  const [form, setForm] = useState(emptyRecord);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [importValue, setImportValue] = useState("");
  const [importMessage, setImportMessage] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        setRecords(JSON.parse(localStorage.getItem("sip-admin-games") || "[]"));
      } catch {
        setRecords([]);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const saveRecords = (next: AdminGameRecord[]) => {
    setRecords(next);
    localStorage.setItem("sip-admin-games", JSON.stringify(next));
  };

  const submitGame = (event: FormEvent) => {
    event.preventDefault();
    const nextRecord: AdminGameRecord = {
      ...form,
      id: editingId ?? `manual-${Date.now()}`,
      lastUpdated: new Date().toISOString().slice(0, 10),
      archived: false,
    };
    const next = editingId
      ? records.map((record) => (record.id === editingId ? { ...record, ...nextRecord } : record))
      : [nextRecord, ...records];
    saveRecords(next);
    setForm(emptyRecord);
    setEditingId(null);
  };

  const editRecord = (record: AdminGameRecord) => {
    setForm({
      name: record.name,
      developer: record.developer,
      publisher: record.publisher,
      genre: record.genre,
      releaseDate: record.releaseDate,
      platforms: record.platforms,
      trailer: record.trailer,
      sourceType: record.sourceType,
      sourceId: record.sourceId,
    });
    setEditingId(record.id);
    window.scrollTo({ top: 420, behavior: "smooth" });
  };

  const archiveRecord = (id: string) => {
    saveRecords(
      records.map((record) =>
        record.id === id ? { ...record, archived: !record.archived } : record,
      ),
    );
  };

  const importRecords = () => {
    try {
      const parsed = importValue.trim().startsWith("[")
        ? (JSON.parse(importValue) as Record<string, unknown>[])
        : parseCsv(importValue);
      const normalized = parsed
        .map(normalizeImportedRecord)
        .filter((record) => record.name);
      const existingNames = new Set(
        [...games.map((game) => game.name), ...records.map((record) => record.name)]
          .map((name) => name.toLowerCase()),
      );
      const unique = normalized.filter(
        (record) => !existingNames.has(record.name.toLowerCase()),
      );
      const duplicates = normalized.length - unique.length;
      saveRecords([...unique, ...records]);
      setImportMessage(`${unique.length} imported • ${duplicates} duplicates skipped`);
      if (unique.length) setImportValue("");
    } catch {
      setImportMessage("Format belum valid. Cek kembali header CSV atau struktur JSON.");
    }
  };

  const sourceSummary = useMemo(
    () =>
      records.reduce<Record<string, number>>((summary, record) => {
        summary[record.sourceType] = (summary[record.sourceType] ?? 0) + 1;
        return summary;
      }, {}),
    [records],
  );

  return (
    <main className="platform-page admin-page">
      <section className="platform-hero admin-hero">
        <div>
          <p className="eyebrow"><span />Local data studio</p>
          <h1>Own the catalog.<br /><em>Trace every source.</em></h1>
          <p>
            Tambah, edit, arsipkan, dan import data tanpa membuat website
            bergantung pada API eksternal. Perubahan studio ini tersimpan di
            perangkat pemilik.
          </p>
        </div>
        <div className="admin-health glass">
          <span>CATALOG HEALTH</span>
          <div><strong>{games.length + records.length}</strong><small>game records</small></div>
          <div><strong>{cpuCount + gpuCount}</strong><small>hardware records</small></div>
          <div><strong>0</strong><small>paid API calls</small></div>
          <p><i /> Static core available</p>
        </div>
      </section>

      <nav className="platform-tabs" aria-label="Admin data views">
        {[
          ["games", "Game Records"],
          ["import", "Bulk Import"],
          ["sources", "Data Sources"],
        ].map(([id, label]) => (
          <button
            className={view === id ? "active" : ""}
            key={id}
            onClick={() => setView(id as AdminView)}
          >
            {label}
          </button>
        ))}
      </nav>

      {view === "games" && (
        <section className="admin-games-section">
          <div className="platform-section-heading">
            <div>
              <p className="eyebrow"><span />Manual editor</p>
              <h2>Add once.<br />Read internally.</h2>
            </div>
            <p>{records.length} local records • {records.filter((record) => record.archived).length} archived</p>
          </div>

          <div className="admin-games-layout">
            <form className="admin-form glass" onSubmit={submitGame}>
              <div className="admin-form-title">
                <span>{editingId ? "EDIT RECORD" : "NEW GAME"}</span>
                <strong>{editingId ? "Update local record" : "Add to local catalog"}</strong>
              </div>
              <label>
                <span>Name</span>
                <input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
              </label>
              <div className="admin-form-pair">
                <label>
                  <span>Developer</span>
                  <input required value={form.developer} onChange={(event) => setForm({ ...form, developer: event.target.value })} />
                </label>
                <label>
                  <span>Publisher</span>
                  <input required value={form.publisher} onChange={(event) => setForm({ ...form, publisher: event.target.value })} />
                </label>
              </div>
              <div className="admin-form-pair">
                <label>
                  <span>Genre</span>
                  <select value={form.genre} onChange={(event) => setForm({ ...form, genre: event.target.value })}>
                    {genres.map((genre) => <option key={genre}>{genre}</option>)}
                  </select>
                </label>
                <label>
                  <span>Release date</span>
                  <input value={form.releaseDate} placeholder="YYYY-MM-DD or TBA" onChange={(event) => setForm({ ...form, releaseDate: event.target.value })} />
                </label>
              </div>
              <label>
                <span>Platforms</span>
                <input
                  value={form.platforms.join(", ")}
                  placeholder="PC, PlayStation, Xbox"
                  onChange={(event) => setForm({
                    ...form,
                    platforms: event.target.value.split(",").map((item) => item.trim()).filter(Boolean),
                  })}
                />
              </label>
              <label>
                <span>Trailer URL</span>
                <input type="url" value={form.trailer} onChange={(event) => setForm({ ...form, trailer: event.target.value })} />
              </label>
              <div className="admin-form-pair">
                <label>
                  <span>Source type</span>
                  <select
                    value={form.sourceType}
                    onChange={(event) => setForm({ ...form, sourceType: event.target.value as AdminGameRecord["sourceType"] })}
                  >
                    <option value="manual">Manual</option>
                    <option value="steam">Steam public</option>
                    <option value="rawg">RAWG optional</option>
                    <option value="community">Community</option>
                  </select>
                </label>
                <label>
                  <span>Source ID</span>
                  <input value={form.sourceId} onChange={(event) => setForm({ ...form, sourceId: event.target.value })} />
                </label>
              </div>
              <button className="primary-button" type="submit">
                {editingId ? "Save changes" : "Add game"} <span>↗</span>
              </button>
            </form>

            <div className="admin-records">
              {records.length ? records.map((record) => (
                <article className={record.archived ? "archived" : ""} key={record.id}>
                  <div>
                    <span>{record.genre} • {record.sourceType}</span>
                    <h3>{record.name}</h3>
                    <p>{record.developer} • {record.releaseDate || "TBA"} • {record.platforms.join(" / ")}</p>
                  </div>
                  <small>Updated {record.lastUpdated}</small>
                  <div>
                    <button onClick={() => editRecord(record)}>Edit</button>
                    <button onClick={() => archiveRecord(record.id)}>
                      {record.archived ? "Restore" : "Archive"}
                    </button>
                  </div>
                </article>
              )) : (
                <div className="platform-empty compact-empty">
                  <span>No local changes</span>
                  <h3>The shipped catalog stays untouched.</h3>
                  <p>Tambahkan record baru atau gunakan bulk import.</p>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {view === "import" && (
        <section className="admin-import-section">
          <div className="platform-section-heading">
            <div>
              <p className="eyebrow"><span />CSV / JSON</p>
              <h2>Bring data in.<br />Leave duplicates out.</h2>
            </div>
            <p>Import diproses di browser. Secret API key tidak pernah dibutuhkan atau disimpan di frontend.</p>
          </div>
          <div className="import-layout">
            <div className="import-guide glass">
              <span>SUPPORTED FIELDS</span>
              <code>name, developer, publisher, genre, releaseDate, platforms, sourceType, sourceId</code>
              <p>CSV memakai baris pertama sebagai header. JSON memakai array of objects.</p>
              <button onClick={() => setImportValue(
                "name,developer,publisher,genre,releaseDate,platforms,sourceType,sourceId\nExample Game,Studio Name,Publisher Name,Action,2027-03-12,PC,manual,",
              )}>
                Use CSV template
              </button>
            </div>
            <div className="import-editor">
              <textarea
                value={importValue}
                onChange={(event) => setImportValue(event.target.value)}
                placeholder="Paste CSV or JSON here..."
                spellCheck={false}
              />
              <div>
                <span>{importMessage || "Duplicate names are skipped automatically."}</span>
                <button className="primary-button" onClick={importRecords} disabled={!importValue.trim()}>
                  Validate & import <span>↗</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {view === "sources" && (
        <section className="admin-sources-section">
          <div className="platform-section-heading">
            <div>
              <p className="eyebrow"><span />Source policy</p>
              <h2>Free-first.<br />Fallback always ready.</h2>
            </div>
          </div>
          <div className="source-tier-grid">
            {[
              ["Tier A", "Internal database", `${games.length + records.length} game records`, "Primary runtime source"],
              ["Tier A", "Community data", `${sourceSummary.community ?? 0} local records`, "Votes, hype, benchmarks"],
              ["Tier B", "Steam public services", `${games.length} source IDs`, "Metadata acquisition only"],
              ["Tier B", "RAWG free tier", `${sourceSummary.rawg ?? 0} imported records`, "Optional, cached, attributed"],
              ["Tier C", "Manual admin data", `${sourceSummary.manual ?? 0} local records`, "Final editorial control"],
              ["Reference", "SteamDB", "0 automated requests", "Manual verification only"],
            ].map(([tier, name, metric, note]) => (
              <article key={name}>
                <span>{tier}</span>
                <h3>{name}</h3>
                <strong>{metric}</strong>
                <p>{note}</p>
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
