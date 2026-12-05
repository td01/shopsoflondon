// A private summary of the anonymous tap counts: open shopsoflondon.com/stats?key=YOUR-KEY
// Set STATS_KEY in Netlify (Site configuration → Environment variables, with the Functions scope).
import { getStore } from "@netlify/blobs";

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const top = (m, n = 25) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);
const inc = (m, k) => { if (k) m.set(k, (m.get(k) || 0) + 1); };

export default async (req) => {
  const want = Netlify.env.get("STATS_KEY");
  const key = new URL(req.url).searchParams.get("key") || "";
  if (!want || key !== want) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  const days = Math.min(90, Math.max(1, Number(new URL(req.url).searchParams.get("days")) || 30));
  const store = getStore("taps");
  const since = new Date(Date.now() - days * 864e5).toISOString().slice(0, 10);
  const keys = [];
  let cursor;
  for (let d = new Date(since); d <= new Date(); d = new Date(d.getTime() + 864e5)) {
    const { blobs } = await store.list({ prefix: d.toISOString().slice(0, 10) + "/" });
    for (const b of blobs) keys.push(b.key);
  }
  const rows = [];
  const CH = 50;
  for (let i = 0; i < keys.length && i < 20000; i += CH) {
    const part = await Promise.all(keys.slice(i, i + CH).map((k) => store.get(k, { type: "json" }).then((r) => r && { ...r, day: k.slice(0, 10) }).catch(() => null)));
    rows.push(...part.filter(Boolean));
  }
  const byDay = new Map(), refs = new Map(), srcs = new Map(), shops = new Map(), hosts = new Map(), streets = new Map(), shares = new Map();
  let visits = 0, mobile = 0, outs = 0, reports = 0, deep = 0;
  for (const r of rows) {
    if (r.e === "visit") { visits++; if (r.m) mobile++; if (r.deep) deep++; inc(byDay, r.day); inc(refs, r.ref || "(direct or unknown)"); if (r.src) inc(srcs, r.src + (r.cmp ? " · " + r.cmp : "")); }
    else if (r.e === "out") { outs++; inc(shops, r.shop ? r.shop + (r.st ? " (" + r.st + ")" : "") : "(other link)"); inc(hosts, r.host); }
    else if (r.e === "street") inc(streets, r.name || r.st);
    else if (r.e === "share") inc(shares, r.shop);
    else if (r.e === "report") reports++;
  }
  const table = (title, m, n) => `<h2>${title}</h2>${m.size ? `<table>${top(m, n).map(([k, v]) => `<tr><td>${esc(k)}</td><td>${v}</td></tr>`).join("")}</table>` : `<p class="m">None yet.</p>`}`;
  const dayRows = [...byDay.entries()].sort().reverse().map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join("");
  const html = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Stats · Shops of London</title>
<style>body{margin:0;background:#0e1018;color:#efece4;font:15px/1.5 system-ui,sans-serif}main{max-width:820px;margin:0 auto;padding:28px 18px 60px}h1{margin:0 0 4px}h2{font-size:17px;margin:28px 0 8px;color:#eace28}.m{color:#a3a19b}
.k{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}.k div{background:#171a25;border:1px solid #262a36;border-radius:12px;padding:12px 16px;min-width:130px}.k b{display:block;font-size:26px}
table{width:100%;border-collapse:collapse}td{padding:6px 8px;border-bottom:1px solid #262a36}td:last-child{text-align:right;font-variant-numeric:tabular-nums;width:80px}a{color:#eace28}</style>
<main><h1>Shops of London · last ${days} days</h1><p class="m">Anonymous counts from the 3D page. No cookies or personal data. Earnings are in your Sovrn and Awin dashboards. Change the period: <a href="?key=${esc(key)}&days=7">7</a> · <a href="?key=${esc(key)}&days=30">30</a> · <a href="?key=${esc(key)}&days=90">90 days</a></p>
<div class="k"><div><b>${visits}</b>visits to the 3D</div><div><b>${visits ? Math.round((100 * mobile) / visits) : 0}%</b>on phones</div><div><b>${outs}</b>taps to shop websites</div><div><b>${visits ? (outs / visits).toFixed(2) : "0"}</b>shop taps per visit</div><div><b>${deep}</b>arrived by a shared link</div><div><b>${reports}</b>problem reports opened</div></div>
${table("Most-tapped shops", shops, 40)}${table("Shop websites", hosts, 25)}${table("Where visitors came from", refs, 20)}${table("Campaign links (utm_source)", srcs, 20)}${table("Streets walked", streets, 40)}${table("Shops shared", shares, 20)}
<h2>Visits per day</h2>${dayRows ? `<table>${dayRows}</table>` : `<p class="m">None yet.</p>`}</main>`;
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
};

export const config = { path: "/stats" };
