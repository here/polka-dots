// NOT IN USE: this worker is no longer deployed for also.here/polka*. also.here/polka is now served by a worker
// managed by the also.here root project. Kept for reference and possible future use.
// Serves https://also.here/polka* from the GitHub Pages site https://here.github.io/polka-dots/.
export default {
  async fetch(req) {
    const url = new URL(req.url);
    // /polka must redirect to /polka/ or relative URLs like app.js resolve to /app.js (404).
    if (url.pathname === "/polka") {
      return Response.redirect(`${url.origin}/polka/${url.search}`, 301);
    }
    const path = url.pathname.replace(/^\/polka/, "/polka-dots");
    const upstream = new URL(path + url.search, "https://here.github.io");
    const res = await fetch(upstream, {
      method: req.method,
      headers: { "User-Agent": req.headers.get("User-Agent") || "" },
      redirect: "follow",
    });
    const out = new Response(res.body, res);
    // no-transform: stop Cloudflare from injecting the cloudflareinsights beacon.
    // Short max-age so browsers pick up new deploys quickly.
    out.headers.set("Cache-Control", "public, max-age=60, no-transform");
    return out;
  },
};
