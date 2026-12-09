export default {
  async fetch(req) {
    const url = new URL(req.url);
    const path = url.pathname.replace(/^\/polka/, "/polka-dots");
    const upstream = new URL(path + url.search, "https://here.github.io");
    return fetch(upstream, { method: req.method, headers: { "User-Agent": req.headers.get("User-Agent") || "" }, redirect: "follow" });
  },
};
