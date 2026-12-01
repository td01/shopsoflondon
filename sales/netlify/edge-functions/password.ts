// Asks for a username and password before anything on the site loads.
// The password is read from Netlify's settings when someone visits, so it never appears in the build.
// Set SITE_PASSWORD (and optionally SITE_USER, default "client") in Netlify's environment variables,
// with the Functions scope included.

function same(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

export default async (request, context) => {
  const user = Netlify.env.get("SITE_USER") || "client";
  const pass = Netlify.env.get("SITE_PASSWORD");
  if (!pass) {
    return new Response("This site isn't set up yet.", { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  const auth = request.headers.get("authorization") || "";
  if (auth.startsWith("Basic ")) {
    try {
      const raw = atob(auth.slice(6));
      const i = raw.indexOf(":");
      if (i > -1 && same(raw.slice(0, i), user) && same(raw.slice(i + 1), pass)) return context.next();
    } catch (_) {}
  }
  return new Response("Password required.", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="GO SHOP", charset="UTF-8"', "Cache-Control": "no-store" },
  });
};

export const config = { path: "/*" };
