// Private dashboard of the anonymous tap counts: open shopsoflondon.com/stats and enter the password.
// The password is the STATS_KEY environment variable in Netlify (Site configuration → Environment variables, Functions scope).
// After signing in, a cookie that only this page can read keeps you signed in for 30 days on that browser.
import { getStore } from "@netlify/blobs";

const enc = new TextEncoder();
const sha = async (s) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode("sol-stats:" + s)))).map((b) => b.toString(16).padStart(2, "0")).join("");
const same = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const inc = (m, k) => { if (k) m.set(k, (m.get(k) || 0) + 1); };
const top = (m, n) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);
const fmt = (n) => Number(n).toLocaleString("en-GB");
const H = { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
const COOKIE = "sol_stats";

const CSS = `:root{--bg:#0c0e14;--panel:#141722;--panel2:#191d2a;--line:#252a38;--fg:#f1eee6;--mut:#9a9890;--acc:#eace28;--acc2:rgba(234,206,40,.16);color-scheme:dark}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}
main{max-width:1120px;margin:0 auto;padding:28px max(16px,env(safe-area-inset-left)) 64px max(16px,env(safe-area-inset-right))}
header{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;margin-bottom:22px}
.brand{display:flex;flex-direction:column;gap:2px}.brand b{font-size:13px;letter-spacing:.16em;text-transform:uppercase;color:var(--acc)}.brand h1{margin:0;font-size:26px;letter-spacing:-.01em}
.seg{display:inline-flex;flex-wrap:wrap;background:var(--panel);border:1px solid var(--line);border-radius:999px;padding:3px}.seg a{color:var(--mut);text-decoration:none;font-weight:600;font-size:13px;padding:6px 14px;border-radius:999px}.seg a.on{background:var(--acc);color:#16130a}
.out{color:var(--mut);font-size:13px;margin-left:12px}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin-bottom:14px}
.kpi{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:16px 18px}.kpi .l{color:var(--mut);font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase}.kpi .v{font-size:30px;font-weight:750;letter-spacing:-.02em;margin-top:4px;font-variant-numeric:tabular-nums}.kpi .s{color:var(--mut);font-size:12.5px}
.kpi.hero{background:linear-gradient(135deg,#1d1a0b,#141722 70%);border-color:#3a3313}.kpi.hero .v{color:var(--acc)}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}@media(max-width:820px){.grid{grid-template-columns:minmax(0,1fr)}}
.card{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:18px 18px 14px;min-width:0}.card.wide{grid-column:1/-1}
.card h2{margin:0 0 2px;font-size:15px}.card .sub{color:var(--mut);font-size:12.5px;margin-bottom:12px}
.chart{position:relative}.chart svg{display:block;width:100%;height:180px;overflow:visible}
.chart svg{height:158px}.yl span{position:absolute;left:0;transform:translateY(-120%);font-size:11px;color:#6f7486;background:var(--panel);padding:0 4px 0 0}.xl{position:relative;height:18px;margin-top:6px}.xl span{position:absolute;transform:translateX(-50%);font-size:11px;color:#6f7486;white-space:nowrap}.xl span:first-child{transform:none}@media(max-width:600px){.xl span:nth-child(even){display:none}}
.tip{position:absolute;pointer-events:none;background:#0b0d13;border:1px solid var(--line);border-radius:8px;padding:6px 9px;font-size:12px;white-space:nowrap;transform:translate(-50%,-110%);opacity:0;transition:opacity .1s;z-index:2;box-shadow:0 6px 20px rgba(0,0,0,.5)}.tip b{font-variant-numeric:tabular-nums}
.bars{display:grid;gap:7px}.row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 12px;align-items:center;font-size:13.5px}.row .n{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.row .c{color:var(--mut);font-variant-numeric:tabular-nums;font-weight:600}
.row .t{grid-column:1/-1;height:6px;background:var(--panel2);border-radius:999px;overflow:hidden}.row .t i{display:block;height:100%;background:var(--acc);border-radius:999px}
.empty{color:var(--mut);font-size:13.5px;padding:14px 0}
.split{display:flex;height:12px;border-radius:999px;overflow:hidden;background:var(--panel2);margin:10px 0 8px;gap:2px}.split i{display:block;height:100%}.split i:first-child{background:var(--acc)}.split i:last-child{background:#6f7486}
.leg{display:flex;gap:16px;font-size:12.5px;color:var(--mut)}.leg span:before{content:"";display:inline-block;width:9px;height:9px;border-radius:3px;margin-right:6px;vertical-align:-1px;background:var(--acc)}.leg span+span:before{background:#6f7486}
footer{color:var(--mut);font-size:12.5px;margin-top:22px}
.login{min-height:100vh;display:grid;place-items:center;padding:16px}.box{width:min(380px,100%);background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:28px}.box b{font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:var(--acc)}.box h1{margin:6px 0 18px;font-size:22px}
.box input{width:100%;font:inherit;font-size:16px;color:var(--fg);background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:12px}.box input:focus{outline:2px solid var(--acc);outline-offset:1px}
.box button{margin-top:12px;width:100%;font:inherit;font-weight:800;font-size:15px;padding:12px;border:0;border-radius:999px;background:var(--acc);color:#16130a;cursor:pointer}.err{color:#ff8a7a;font-size:13px;margin-top:10px}`;

const page = (title, body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex"><title>${title}</title><style>${CSS}</style></head><body>${body}</body></html>`;

const loginPage = (err) => page("Stats · Shops of London", `<div class="login"><form class="box" method="POST" action="/stats"><b>Shops of London</b><h1>Stats</h1>
<input type="password" name="password" placeholder="Password" autocomplete="current-password" autofocus required aria-label="Password">
<button type="submit">Open dashboard</button>${err ? `<div class="err">${esc(err)}</div>` : ""}</form></div>`);

const bars = (m, n, empty) => {
  const t = top(m, n);
  if (!t.length) return `<div class="empty">${empty}</div>`;
  const max = t[0][1];
  return `<div class="bars">${t.map(([k, v]) => `<div class="row"><span class="n" title="${esc(k)}">${esc(k)}</span><span class="c">${fmt(v)}</span><span class="t"><i style="width:${Math.max(2, (100 * v) / max).toFixed(1)}%"></i></span></div>`).join("")}</div>`;
};

const RANGES = [["7", "7 days", 7], ["30", "30 days", 30], ["90", "90 days", 90], ["365", "Year", 365], ["all", "All time", 0]];
const dayStr = (t) => new Date(t).toISOString().slice(0, 10);
const addObj = (o, k, n = 1) => { if (k) o[k] = (o[k] || 0) + n; };

// one day's counts, from the raw events; finished days are saved as a small summary so long ranges stay quick
const dayAgg = async (raw, roll, day, today) => {
  if (day !== today) { const c = await roll.get(day, { type: "json" }).catch(() => null); if (c && c.v2) return c; }
  const { blobs } = await raw.list({ prefix: day + "/" });
  const A = { v2: 1, v: 0, m: 0, deep: 0, o: 0, rep: 0, sh: 0, refs: {}, srcs: {}, shops: {}, hosts: {}, streets: {}, shares: {} };
  for (let i = 0; i < blobs.length && i < 20000; i += 50) {
    const part = await Promise.all(blobs.slice(i, i + 50).map((b) => raw.get(b.key, { type: "json" }).catch(() => null)));
    for (const r of part) {
      if (!r) continue;
      if (r.e === "visit") { A.v++; if (r.m) A.m++; if (r.deep) A.deep++; addObj(A.refs, r.ref || "Direct or unknown"); if (r.src) addObj(A.srcs, r.src + (r.cmp ? " · " + r.cmp : "")); }
      else if (r.e === "out") { A.o++; addObj(A.shops, r.shop || "Other link"); addObj(A.hosts, r.host); }
      else if (r.e === "street") addObj(A.streets, r.name || r.st);
      else if (r.e === "share") { A.sh++; addObj(A.shares, r.shop); }
      else if (r.e === "report") A.rep++;
    }
  }
  if (day !== today) await roll.setJSON(day, A).catch(() => {});
  return A;
};

const chart = (buckets, unit) => {
  const W = 1000, Hh = 158, max = Math.max(1, ...buckets.map((b) => b.v));
  const bw = W / buckets.length, gap = Math.min(4, bw * 0.25);
  const nice = max <= 4 ? max : Math.ceil(max / 4) * 4;
  const y = (v) => Hh - (v / nice) * (Hh - 8);
  const grid = [0, 0.5, 1].map((f) => `<line x1="0" x2="${W}" y1="${y(nice * f)}" y2="${y(nice * f)}" stroke="#252a38" stroke-width="1" vector-effect="non-scaling-stroke"/>`).join("");
  const ylab = [1, 0.5].map((f) => `<span style="top:${(y(nice * f) / Hh) * 100}%">${fmt(Math.round(nice * f))}</span>`).join("");
  const rects = buckets.map((b, i) => {
    const h = Math.max(b.v ? 3 : 0, Hh - y(b.v));
    return `<g data-t="${esc(b.tip)}" data-v="${b.v}" data-o="${b.o}"><rect x="${i * bw}" y="0" width="${bw}" height="${Hh}" fill="transparent"/><rect x="${i * bw + gap / 2}" y="${Hh - h}" width="${Math.max(1, bw - gap)}" height="${h}" rx="${Math.min(4, Math.max(0, (bw - gap) / 2))}" fill="#eace28"/></g>`;
  }).join("");
  const step = Math.max(1, Math.ceil(buckets.length / 7));
  const labels = buckets.map((b, i) => (i % step === 0) ? `<span style="left:${((i * bw + bw / 2) / W) * 100}%">${esc(b.lab)}</span>` : "").join("");
  return `<div class="chart" id="dc"><svg viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="none" role="img" aria-label="Visits per ${unit}">${grid}${rects}</svg><div class="yl">${ylab}</div><div class="xl">${labels}</div><div class="tip" id="tip"></div></div>
<script>(function(){var c=document.getElementById('dc'),t=document.getElementById('tip');c.addEventListener('pointermove',function(e){var g=e.target.closest('g[data-t]');if(!g){t.style.opacity=0;return}var r=c.getBoundingClientRect(),b=g.getBoundingClientRect();t.innerHTML=g.dataset.t+'<br><b>'+Number(g.dataset.v).toLocaleString('en-GB')+'</b> visits · <b>'+Number(g.dataset.o).toLocaleString('en-GB')+'</b> shop taps';t.style.left=Math.min(r.width-70,Math.max(70,b.left-r.left+b.width/2))+'px';t.style.top=(e.clientY-r.top)+'px';t.style.opacity=1});c.addEventListener('pointerleave',function(){t.style.opacity=0})})();</script>`;
};

const dashboard = async (rk) => {
  const R = RANGES.find((r) => r[0] === rk) || RANGES[1];
  const raw = getStore("taps"), roll = getStore("taps-daily");
  const today = dayStr(Date.now());
  const { directories = [] } = await raw.list({ directories: true }).catch(() => ({ directories: [] }));
  const have = directories.map((d) => d.replace(/\/$/, "")).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort();
  const first = R[2] ? dayStr(Date.now() - (R[2] - 1) * 864e5) : (have[0] || today);
  const want = have.filter((d) => d >= first && d <= today);
  const aggs = new Map();
  for (let i = 0; i < want.length; i += 8) { const part = await Promise.all(want.slice(i, i + 8).map((d) => dayAgg(raw, roll, d, today))); part.forEach((a, j) => aggs.set(want[i + j], a)); }
  // totals
  const T = { v: 0, m: 0, deep: 0, o: 0, rep: 0, sh: 0 }, M = { refs: new Map(), srcs: new Map(), shops: new Map(), hosts: new Map(), streets: new Map(), shares: new Map() };
  for (const a of aggs.values()) { for (const k in T) T[k] += a[k] || 0; for (const k in M) for (const [n, c] of Object.entries(a[k] || {})) M[k].set(n, (M[k].get(n) || 0) + c); }
  // chart buckets: days up to 3 months, then weeks, then months
  const nDays = Math.round((Date.parse(today) - Date.parse(first)) / 864e5) + 1;
  const unit = nDays <= 92 ? "day" : nDays <= 731 ? "week" : "month";
  const buckets = [], idx = new Map();
  const keyOf = (d) => { if (unit === "day") return d; const t = new Date(d + "T00:00:00Z"); if (unit === "month") return d.slice(0, 7); const wd = (t.getUTCDay() + 6) % 7; return dayStr(t.getTime() - wd * 864e5); };
  const lab = (k) => unit === "month" ? new Date(k + "-01T00:00:00Z").toLocaleDateString("en-GB", { month: "short", year: "2-digit", timeZone: "UTC" }) : new Date(k + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
  const tip = (k) => unit === "day" ? new Date(k + "T00:00:00Z").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }) : unit === "week" ? "Week of " + lab(k) : new Date(k + "-01T00:00:00Z").toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
  for (let t = Date.parse(first); t <= Date.parse(today); t += 864e5) { const d = dayStr(t), k = keyOf(d); if (!idx.has(k)) { idx.set(k, buckets.length); buckets.push({ k, v: 0, o: 0, lab: lab(k), tip: tip(k) }); } const a = aggs.get(d); if (a) { buckets[idx.get(k)].v += a.v; buckets[idx.get(k)].o += a.o; } }
  const visits = T.v, mobile = T.m, outs = T.o, reports = T.rep, deep = T.deep, sharesN = T.sh;
  const { refs, srcs, shops, hosts, streets, shares } = M;
  const since = new Date(first + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const periodTxt = R[2] ? `Last ${R[2] === 365 ? "12 months" : R[2] + " days"}` : `All time, since ${since}`;
  const pm = visits ? Math.round((100 * mobile) / visits) : 0;
  const tab = (n, l) => `<a href="/stats?range=${n}" class="${n === R[0] ? "on" : ""}">${l}</a>`;
  const updated = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  return page("Stats · Shops of London", `<main>
<header><div class="brand"><b>Shops of London</b><h1>Stats</h1></div><div><span class="seg">${RANGES.map((r) => tab(r[0], r[1])).join("")}</span><a class="out" href="/stats?logout=1">Sign out</a></div></header>
<section class="kpis">
<div class="kpi hero"><div class="l">Taps to shop websites</div><div class="v">${fmt(outs)}</div><div class="s">${visits ? (outs / visits).toFixed(2) : "0.00"} per visit</div></div>
<div class="kpi"><div class="l">Visits to the 3D</div><div class="v">${fmt(visits)}</div><div class="s">${deep} opened from a shared link</div></div>
<div class="kpi"><div class="l">Shops shared</div><div class="v">${fmt(sharesN)}</div><div class="s">via the Share button</div></div>
<div class="kpi"><div class="l">Problem reports</div><div class="v">${fmt(reports)}</div><div class="s">report forms opened</div></div>
</section>
<section class="grid">
<div class="card wide"><h2>Visits per ${unit}</h2><div class="sub">${periodTxt} · hover a bar for shop taps</div>${chart(buckets, unit)}</div>
<div class="card"><h2>Most-tapped shops</h2><div class="sub">Taps through to a shop’s website</div>${bars(shops, 12, "No shop taps yet.")}</div>
<div class="card"><h2>Where visitors came from</h2><div class="sub">The site a visit arrived from</div>${bars(refs, 10, "No visits yet.")}
<h2 style="margin-top:20px">Phones and computers</h2><div class="split" role="img" aria-label="${pm}% on phones"><i style="width:${pm}%"></i><i style="width:${100 - pm}%"></i></div><div class="leg"><span>Phones ${pm}%</span><span>Computers ${visits ? 100 - pm : 0}%</span></div></div>
<div class="card"><h2>Streets walked</h2><div class="sub">Visits that reached each street</div>${bars(streets, 12, "No streets walked yet.")}</div>
<div class="card"><h2>Shop websites</h2><div class="sub">Where the taps went</div>${bars(hosts, 12, "No shop taps yet.")}</div>
<div class="card"><h2>Campaign links</h2><div class="sub">Visits from links tagged with utm_source</div>${bars(srcs, 8, "None yet. Add ?utm_source=instagram to links you post to see them here.")}</div>
<div class="card"><h2>Most-shared shops</h2><div class="sub">Shared from the shop card</div>${bars(shares, 8, "No shares yet.")}</div>
</section>
<footer>Anonymous counts from the 3D page, with no cookies or personal data. Updated ${updated}. Earnings are in your Sovrn and Awin dashboards.</footer>
</main>`);
};

export default async (req) => {
  const want = Netlify.env.get("STATS_KEY");
  if (!want) return new Response(page("Stats", `<div class="login"><div class="box"><b>Shops of London</b><h1>Stats not set up</h1><p class="err">Add STATS_KEY in Netlify’s environment variables, then redeploy.</p></div></div>`), { status: 503, headers: H });
  const token = await sha(want);
  const url = new URL(req.url);
  const cookieAttrs = "Path=/stats; HttpOnly; Secure; SameSite=Strict";
  if (url.searchParams.get("logout")) return new Response(null, { status: 303, headers: { Location: "/stats", "Set-Cookie": `${COOKIE}=; ${cookieAttrs}; Max-Age=0`, "Cache-Control": "no-store" } });
  if (req.method === "POST") {
    const f = await req.formData().catch(() => null);
    const pw = f ? String(f.get("password") || "") : "";
    if (pw && same(await sha(pw), token)) return new Response(null, { status: 303, headers: { Location: "/stats", "Set-Cookie": `${COOKIE}=${token}; ${cookieAttrs}; Max-Age=2592000`, "Cache-Control": "no-store" } });
    await new Promise((r) => setTimeout(r, 600));
    return new Response(loginPage("That password didn’t match."), { status: 401, headers: H });
  }
  const ck = (req.headers.get("cookie") || "").split(/;\s*/).find((c) => c.startsWith(COOKIE + "="));
  const val = ck ? ck.slice(COOKIE.length + 1) : "";
  const keyQ = url.searchParams.get("key");
  if (keyQ && same(await sha(keyQ), token)) return new Response(null, { status: 303, headers: { Location: "/stats", "Set-Cookie": `${COOKIE}=${token}; ${cookieAttrs}; Max-Age=2592000`, "Cache-Control": "no-store" } });
  if (!val || !same(val, token)) return new Response(loginPage(""), { status: 200, headers: H });
  const rk = url.searchParams.get("range") || url.searchParams.get("days") || "30";
  return new Response(await dashboard(rk), { headers: H });
};

export const config = { path: "/stats" };
