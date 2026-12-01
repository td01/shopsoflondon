// A simple page summarising the anonymous performance reports: /perf-summary (behind the site password).
import { getStore } from "@netlify/blobs";

const med = (a) => { const b = a.filter((x) => x != null).sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : null; };
const pct = (a, f) => { const b = a.filter((x) => x != null); return b.length ? Math.round((100 * b.filter(f).length) / b.length) : null; };
const esc = (s) => String(s ?? "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

export default async () => {
  const store = getStore("perf");
  const { blobs } = await store.list();
  const keys = blobs.map((b) => b.key).sort().slice(-1000);
  const rows = (await Promise.all(keys.map((k) => store.get(k, { type: "json" }).catch(() => null)))).filter(Boolean);
  const groups = { all: rows, high: rows.filter((r) => r.tier === "high"), mid: rows.filter((r) => r.tier === "mid"), low: rows.filter((r) => r.tier === "low") };
  const line = (name, g) => {
    const s = (k) => g.map((r) => r[k]);
    const sec = (v) => (v == null ? "–" : (v / 1000).toFixed(1) + " s");
    return `<tr><td>${name}</td><td>${g.length}</td><td>${sec(med(s("first")))}</td><td>${sec(med(s("district")))}</td><td>${med(s("fpsMedian")) ?? "–"}</td><td>${med(s("fpsLow")) ?? "–"}</td><td>${pct(s("fpsMedian"), (v) => v >= 30) ?? "–"}%</td><td>${med(s("quality")) ?? "–"}</td></tr>`;
  };
  const gpus = {};
  rows.forEach((r) => { const k = r.gpu || "hidden"; gpus[k] = (gpus[k] || 0) + 1; });
  const top = Object.entries(gpus).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, n]) => `<tr><td>${esc(k)}</td><td>${n}</td></tr>`).join("");
  const html = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Performance reports</title>
<style>body{font:15px/1.45 system-ui,sans-serif;margin:0;padding:24px max(16px,env(safe-area-inset-left));background:#f6f4ef;color:#1d1d1f}table{border-collapse:collapse;margin:12px 0 28px}td,th{padding:6px 12px;border-bottom:1px solid #ddd;text-align:left}th{font-size:12px;text-transform:uppercase;letter-spacing:.04em;color:#666}</style>
<h1>Performance reports</h1><p>${rows.length} visits (latest 1,000). Times are from opening the page; frame rates are the median of each visit.</p>
<table><tr><th>Devices</th><th>Visits</th><th>First view</th><th>All streets</th><th>Frame rate</th><th>Slowest 10%</th><th>Visits ≥30 fps</th><th>Quality steps</th></tr>
${line("All", groups.all)}${line("High (dedicated graphics)", groups.high)}${line("Mid (laptops, integrated)", groups.mid)}${line("Low (phones)", groups.low)}</table>
<h2>Graphics chips seen</h2><table><tr><th>GPU</th><th>Visits</th></tr>${top}</table>`;
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
};

export const config = { path: "/perf-summary" };
