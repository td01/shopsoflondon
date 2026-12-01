// Receives one anonymous performance report per visit from the page (how long it took to load, frame rate, device class).
// Nothing identifying is kept: no IP address, no cookies, no user agent string. Reports are stored in Netlify Blobs.
import { getStore } from "@netlify/blobs";

const NUM = ["dpr", "dprUsed", "mem", "cores", "build", "compiled", "first", "district", "fpsMedian", "fpsLow", "samples", "quality", "tex", "heapMB"];
const STR = ["v", "tier", "gpu", "screen"];

export default async (req) => {
  if (req.method !== "POST") return new Response("", { status: 405 });
  const text = await req.text();
  if (text.length > 4000) return new Response("", { status: 413 });
  let d;
  try { d = JSON.parse(text); } catch { return new Response("", { status: 400 }); }
  const r = { at: new Date().toISOString(), mobile: !!d.mobile };
  for (const k of NUM) { const v = Number(d[k]); r[k] = Number.isFinite(v) ? Math.round(v * 100) / 100 : null; }
  for (const k of STR) r[k] = typeof d[k] === "string" ? d[k].slice(0, 90) : null;
  const store = getStore("perf");
  await store.setJSON(`${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, r);
  return new Response("", { status: 204 });
};

