// Receives anonymous tap counts from the 3D page: a visit (and where it came from), streets walked,
// taps through to a shop's website, shares and problem reports.
// Nothing identifying is kept: no IP address, no cookies, no user agent string. Stored in Netlify Blobs, one small record per event.
import { getStore } from "@netlify/blobs";

const EVENTS = new Set(["visit", "street", "out", "share", "report"]);
const STR = { ref: 80, src: 40, cmp: 40, host: 80, shop: 80, st: 12, name: 60, via: 24 };

export default async (req) => {
  if (req.method !== "POST") return new Response("", { status: 405 });
  const text = await req.text();
  if (text.length > 2000) return new Response("", { status: 413 });
  let d;
  try { d = JSON.parse(text); } catch { return new Response("", { status: 400 }); }
  if (!d || !EVENTS.has(d.e)) return new Response("", { status: 400 });
  const r = { e: d.e, m: d.m ? 1 : 0 };
  for (const k in STR) if (typeof d[k] === "string" && d[k]) r[k] = d[k].slice(0, STR[k]);
  if (d.deep) r.deep = 1;
  if (d.lite) r.lite = Number(d.lite) || 0;
  const now = new Date();
  const day = now.toISOString().slice(0, 10);
  await getStore("taps").setJSON(`${day}/${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`, r);
  return new Response("", { status: 204 });
};
