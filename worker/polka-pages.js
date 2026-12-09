// Serves https://also.here/polka* from the GitHub Pages site https://here.github.io/polka-dots/.
export default {
  async fetch(req) {
    const url = new URL(req.url);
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
