import { BrowserOAuthClient } from "@atproto/oauth-client-browser";

const CLIENT_ID = "https://also.here/polka/oauth-client-metadata.json";
const COLLECTION = "here.also.polka.example";

const $ = (id) => document.getElementById(id);
const log = (msg) => { $("log").textContent = msg; };

let session;

function render() {
  $("signed-out").hidden = !!session;
  $("signed-in").hidden = !session;
  if (session) {
    $("who").textContent = session.did;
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
    log(res.ok ? "wrote " + body.uri : "error: " + JSON.stringify(body));
  };

  $("logout").onclick = async () => {
    await session.signOut();
    session = undefined;
    render();
    log("signed out");
  };
}

main().catch((err) => log("error: " + err.message));
