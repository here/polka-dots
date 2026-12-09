import { BrowserOAuthClient } from "@atproto/oauth-client-browser";

const CLIENT_ID = "https://also.here/polka/oauth-client-metadata.json";
const COLLECTION = "here.also.polka.example";
const NAMESPACE = "here.also.polka.";

const $ = (id) => document.getElementById(id);
// status: one line, overwritten. done: appended to the list of completed actions.
const log = (msg) => { $("status").textContent = msg; };
const done = (msg) => {
  log("");
  $("history").append(`${new Date().toLocaleTimeString()}  ${msg}\n`);
};

let session;
let pending = null; // [{ collection, rkey }] waiting for confirmation

async function xrpc(method, params, body) {
  const qs = params ? "?" + new URLSearchParams(params) : "";
  const res = await session.fetchHandler(`/xrpc/${method}${qs}`, body
    ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }
    : { method: "GET" });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${res.status} ${json.error || ""} ${json.message || ""}`.trim());
  return json;
}

async function listNamespaceRecords() {
  const { collections = [] } = await xrpc("com.atproto.repo.describeRepo", { repo: session.did });
  const records = [];
  for (const collection of collections.filter((c) => c.startsWith(NAMESPACE))) {
    let cursor;
    do {
      const page = await xrpc("com.atproto.repo.listRecords",
        { repo: session.did, collection, limit: "100", ...(cursor ? { cursor } : {}) });
      for (const r of page.records) records.push({ collection, rkey: r.uri.split("/").pop() });
      cursor = page.cursor;
    } while (cursor);
  }
  return records;
}

function resetDelete() {
  pending = null;
  $("delete").textContent = `delete all records in ${NAMESPACE}*`;
  $("cancel").hidden = true;
}

function render() {
  $("signed-out").hidden = !!session;
  $("signed-in").hidden = !session;
  if (session) {
    $("who").textContent = session.did;
    xrpc("com.atproto.repo.describeRepo", { repo: session.did })
      .then(({ handle, handleIsCorrect }) => {
        if (handle && handleIsCorrect !== false) $("who").textContent = `${handle} with ${session.did}`;
      })
      .catch(() => {});
    $("browse").href = `https://pdsls.dev/at://${session.did}/${COLLECTION}`;
  }
}

async function main() {
  if (location.origin !== new URL(CLIENT_ID).origin) {
    log("open https://also.here/polka/ to sign in");
    return;
  }
  const client = await BrowserOAuthClient.load({
    clientId: CLIENT_ID,
    handleResolver: "https://bsky.social",
  });

  const result = await client.init();
  session = result?.session;
  render();

  $("login").onsubmit = async (e) => {
    e.preventDefault();
    const handle = $("handle").value.trim();
    if (!handle) return;
    log("redirecting...");
    try {
      await client.signIn(handle);
    } catch (err) {
      log("sign in failed: " + err.message);
    }
  };

  $("write").onclick = async () => {
    log("writing...");
    const res = await session.fetchHandler("/xrpc/com.atproto.repo.createRecord", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        repo: session.did,
        collection: COLLECTION,
        record: { $type: COLLECTION, createdAt: new Date().toISOString() },
      }),
    });
    const body = await res.json();
    if (res.ok) done("wrote " + body.uri);
    else log("error: " + JSON.stringify(body));
  };

  $("delete").onclick = async () => {
    try {
      if (!pending) {
        log("counting records...");
        const records = await listNamespaceRecords();
        if (!records.length) { log(`no records in ${NAMESPACE}*`); return; }
        const counts = {};
        for (const r of records) counts[r.collection] = (counts[r.collection] || 0) + 1;
        pending = records;
        $("delete").textContent = `confirm: delete ${records.length} records`;
        $("cancel").hidden = false;
        log(Object.entries(counts).map(([c, n]) => `${c}: ${n}`).join("\n"));
        return;
      }
      const records = pending;
      resetDelete();
      for (let i = 0; i < records.length; i += 100) {
        log(`deleting ${i + 1}-${Math.min(i + 100, records.length)} of ${records.length}...`);
        await xrpc("com.atproto.repo.applyWrites", null, {
          repo: session.did,
          writes: records.slice(i, i + 100).map(({ collection, rkey }) =>
            ({ $type: "com.atproto.repo.applyWrites#delete", collection, rkey })),
        });
      }
      done(`deleted ${records.length} records in ${NAMESPACE}*`);
    } catch (err) {
      resetDelete();
      const scope = /403|scope|Forbidden/i.test(err.message)
        ? "\nmissing permission: sign out and sign in again to grant delete access" : "";
      log("error: " + err.message + scope);
    }
  };

  $("cancel").onclick = () => { resetDelete(); log("cancelled"); };

  $("logout").onclick = async () => {
    await session.signOut();
    session = undefined;
    render();
    log("signed out");
  };
}

main().catch((err) => log("error: " + err.message));
