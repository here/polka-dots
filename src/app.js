import { BrowserOAuthClient } from "@atproto/oauth-client-browser";

const CLIENT_ID = "https://also.here/polka/oauth-client-metadata.json";
const COLLECTION = "here.also.polka.example";

const $ = (id) => document.getElementById(id);
// status: one line, overwritten. done: appended to the list of completed actions.
// The updates block hides itself when there is no status and no history.
const showUpdates = () => {
  $("updates").hidden = $("status").hidden && !$("history").childElementCount;
};
const log = (msg) => {
  $("status").textContent = msg;
  $("status").hidden = !msg;
  showUpdates();
};
const done = (msg) => {
  const line = document.createElement("div");
  line.className = "l";
  line.textContent = `${new Date().toLocaleTimeString()}  ${msg}`;
  $("history").append(line);
  log("");
};

// Union Station, Los Angeles
const DEFAULT_LOCATION = { lat: 34.0562, lng: -118.2365, label: "default: union station, los angeles" };

let session;
let here = null; // { lat, lng, accuracy } from the browser, once asked

// The location as a GeoJSON Point: [longitude, latitude]. atproto records can't hold floats,
// so the coordinates are strings. Written by [write location] and shown by [show geojson].
const geojsonFor = ({ lat, lng }) => ({
  $type: "community.lexicon.location.geojson",
  type: "Point",
  coordinates: [lng.toFixed(6), lat.toFixed(6)],
});

// Keep the [show geojson] block in step with the location on the map.
function showGeojson() {
  $("geojson").textContent = JSON.stringify(geojsonFor(here || DEFAULT_LOCATION), null, 2);
}

// The OpenStreetMap iframe starts empty and only loads once the app has started (startMap),
// so its tiles never compete with app.js startup (OAuth client load, session restore).
// After that, the iframe only reloads when the location actually changes.
let mapUrl = "";
let mapStarted = false;
let mapLoaded = "";
function loadMapFrame() {
  if (!mapStarted || mapUrl === mapLoaded) return;
  mapLoaded = mapUrl;
  $("map").src = mapUrl;
}
function startMap() {
  mapStarted = true;
  loadMapFrame();
}

function showMap({ lat, lng, label }) {
  const dLat = 0.006, dLng = 0.01;
  const bbox = [lng - dLng, lat - dLat, lng + dLng, lat + dLat].map((n) => n.toFixed(6)).join(",");
  mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}`;
  loadMapFrame();
  $("osm").href = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=17/${lat}/${lng}`;
  $("where").textContent = `${lat.toFixed(6)}, ${lng.toFixed(6)} (${label})`;
  showGeojson();
}

function askLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error("geolocation is not available in this browser"));
    log("asking for location...");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        here = { lat: coords.latitude, lng: coords.longitude, accuracy: coords.accuracy };
        showMap({ ...here, label: `current, ±${Math.round(here.accuracy)} m` });
        log("");
        resolve(here);
      },
      (err) => reject(new Error("location: " + err.message)),
      { enableHighAccuracy: true, timeout: 15000 },
    );
  });
}

async function xrpc(method, params, body) {
  const qs = params ? "?" + new URLSearchParams(params) : "";
  const res = await session.fetchHandler(`/xrpc/${method}${qs}`, body
    ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }
    : { method: "GET" });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${res.status} ${json.error || ""} ${json.message || ""}`.trim());
  return json;
}

async function listRecords(collection) {
  const rkeys = [];
  let cursor;
  do {
    const page = await xrpc("com.atproto.repo.listRecords",
      { repo: session.did, collection, limit: "100", ...(cursor ? { cursor } : {}) });
    for (const r of page.records) rkeys.push(r.uri.split("/").pop());
    cursor = page.cursor;
  } while (cursor);
  return rkeys;
}

function render() {
  $("signed-out").hidden = !!session;
  $("signed-in").hidden = !session;
  $("actions").hidden = !session;
  if (session) {
    $("who").textContent = session.did;
    xrpc("com.atproto.repo.describeRepo", { repo: session.did })
      .then(({ handle, handleIsCorrect }) => {
        if (handle && handleIsCorrect !== false) {
          $("who").textContent = `${handle} with ${session.did}`;
        }
      })
      .catch(() => {});
    $("browse").href = `https://pdsls.dev/at://${session.did}/${COLLECTION}`;
  }
}

// Show any uncaught error in the status line instead of failing silently.
addEventListener("error", (e) => log("error: " + e.message));
addEventListener("unhandledrejection", (e) => log("error: " + (e.reason?.message || e.reason)));

async function main() {
  log(""); // clear the "loading app.js..." message from index.html
  render(); // show the sign-in form right away, even if the OAuth client fails to load
  showMap(DEFAULT_LOCATION);
  $("ask").onclick = () => askLocation().catch((err) => log("error: " + err.message));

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

  $("signed-out").onsubmit = async (e) => {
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

  $("write-location").onclick = async () => {
    try {
      // the location shown on the map: the browser's, or the Union Station default
      const pos = here || DEFAULT_LOCATION;
      log("writing location...");
      const body = await xrpc("com.atproto.repo.createRecord", null, {
        repo: session.did,
        collection: COLLECTION,
        record: {
          $type: COLLECTION,
          createdAt: new Date().toISOString(),
          // atproto records can't hold floats, so coordinates are strings
          location: {
            $type: "community.lexicon.location.geo",
            latitude: pos.lat.toFixed(6),
            longitude: pos.lng.toFixed(6),
          },
          // the same point as a GeoJSON Point: [longitude, latitude], also as strings
          geojson: geojsonFor(pos),
        },
      });
      done(`wrote location ${pos.lat.toFixed(6)}, ${pos.lng.toFixed(6)} ${body.uri}`);
    } catch (err) {
      log("error: " + err.message);
    }
  };

  // createdAt plus only the GeoJSON Point for the location on the map (no community.lexicon.location.geo)
  $("write-geojson").onclick = async () => {
    try {
      const pos = here || DEFAULT_LOCATION;
      log("writing geojson...");
      const body = await xrpc("com.atproto.repo.createRecord", null, {
        repo: session.did,
        collection: COLLECTION,
        record: {
          $type: COLLECTION,
          createdAt: new Date().toISOString(),
          geojson: geojsonFor(pos),
        },
      });
      done(`wrote geojson ${pos.lat.toFixed(6)}, ${pos.lng.toFixed(6)} ${body.uri}`);
    } catch (err) {
      log("error: " + err.message);
    }
  };

  $("show-geojson").onclick = () => {
    const show = $("geojson").hidden;
    $("geojson").hidden = !show;
    $("show-geojson").textContent = show ? "[hide geojson]" : "[show geojson]";
  };

  $("delete").onclick = async () => {
    try {
      log("removing...");
      const rkeys = await listRecords(COLLECTION);
      for (let i = 0; i < rkeys.length; i += 100) {
        log(`removing ${i + 1}-${Math.min(i + 100, rkeys.length)} of ${rkeys.length}...`);
        await xrpc("com.atproto.repo.applyWrites", null, {
          repo: session.did,
          writes: rkeys.slice(i, i + 100).map((rkey) =>
            ({ $type: "com.atproto.repo.applyWrites#delete", collection: COLLECTION, rkey })),
        });
      }
      done(`removed ${rkeys.length} records from ${COLLECTION}`);
    } catch (err) {
      const scope = /403|scope|Forbidden/i.test(err.message)
        ? "\nmissing permission: sign out and sign in again to grant delete access" : "";
      log("error: " + err.message + scope);
    }
  };

  $("logout").onclick = async () => {
    await session.signOut();
    session = undefined;
    render();
    log("signed out");
  };
}

main()
  .catch((err) => log("error: " + err.message))
  .finally(startMap);
// Don't hold the map back if sign-in setup is slow (for example a slow network to the PDS).
setTimeout(startMap, 3000);
