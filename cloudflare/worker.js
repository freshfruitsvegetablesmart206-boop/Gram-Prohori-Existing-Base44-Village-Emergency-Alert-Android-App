/**
 * Gram Prohori emergency push gateway for Cloudflare Workers.
 *
 * Required Worker secrets:
 *   FIREBASE_SERVICE_ACCOUNT_JSON  Full service-account JSON (never commit this)
 * Required vars:
 *   FIREBASE_PROJECT_ID            gen-lang-client-0432524673
 *   FIRESTORE_DATABASE_ID          ai-studio-f94c887e-3d83-4cd3-ab0b-bd17f25e7e50
 *
 * Android active members must subscribe to the FCM topic "gram_prohori_active".
 * This endpoint verifies Firebase ID tokens and checks the member + alert in
 * Firestore before sending a data-only high-priority FCM topic message.
 */
const TOPIC = "gram_prohori_active";
const GOOGLE_JWKS =
  "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const FCM_SCOPE = "https://www.googleapis.com/auth/firebase.messaging";
const FIRESTORE_SCOPE = "https://www.googleapis.com/auth/datastore";
let jwksCache = null;
let oauthCache = null;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}
function b64urlDecode(input) {
  const s = input.replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(s.padEnd(Math.ceil(s.length / 4) * 4, "="));
  return Uint8Array.from(raw, c => c.charCodeAt(0));
}
function parseJwt(token) {
  const parts = token.split(".");
  if (parts.length !== 3) throw new Error("Malformed Firebase ID token");
  return {
    header: JSON.parse(new TextDecoder().decode(b64urlDecode(parts[0]))),
    payload: JSON.parse(new TextDecoder().decode(b64urlDecode(parts[1]))),
    signed: new TextEncoder().encode(parts[0] + "." + parts[1]),
    signature: b64urlDecode(parts[2]),
  };
}
async function getJwks() {
  if (jwksCache && jwksCache.until > Date.now()) return jwksCache.keys;
  const r = await fetch(GOOGLE_JWKS);
  if (!r.ok) throw new Error("Unable to load Google token verification keys");
  const data = await r.json();
  jwksCache = { keys: data.keys, until: Date.now() + 50 * 60 * 1000 };
  return data.keys;
}
async function verifyFirebaseIdToken(token, projectId) {
  const jwt = parseJwt(token);
  const p = jwt.payload;
  if (jwt.header.alg !== "RS256" || !jwt.header.kid) throw new Error("Invalid token algorithm");
  if (p.aud !== projectId || p.iss !== `https://securetoken.google.com/${projectId}`) {
    throw new Error("Token audience/issuer mismatch");
  }
  if (typeof p.sub !== "string" || !p.sub || p.sub.length > 128) throw new Error("Invalid token subject");
  const now = Math.floor(Date.now() / 1000);
  if (!Number.isFinite(p.exp) || p.exp <= now || !Number.isFinite(p.iat) || p.iat > now + 60) {
    throw new Error("Expired or invalid token time");
  }
  if (p.email_verified !== true) throw new Error("Email verification required");
  const keys = await getJwks();
  const jwk = keys.find(k => k.kid === jwt.header.kid);
  if (!jwk) throw new Error("Unknown Firebase signing key");
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const valid = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, jwt.signature, jwt.signed);
  if (!valid) throw new Error("Firebase ID token signature invalid");
  return p;
}
function pemToBytes(pem) {
  const body = pem.replace(/-----BEGIN PRIVATE KEY-----|-----END PRIVATE KEY-----|\s/g, "");
  const raw = atob(body);
  return Uint8Array.from(raw, c => c.charCodeAt(0));
}
async function getGoogleAccessToken(serviceAccount) {
  if (oauthCache && oauthCache.until > Date.now() + 60_000) return oauthCache.token;
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: "RS256", typ: "JWT" };
  const claims = {
    iss: serviceAccount.client_email,
    scope: FCM_SCOPE + " " + FIRESTORE_SCOPE,
    aud: TOKEN_URL,
    iat: now,
    exp: now + 3600,
  };
  const enc = obj => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(obj))))
    .replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
  const unsigned = enc(header) + "." + enc(claims);
  const key = await crypto.subtle.importKey(
    "pkcs8", pemToBytes(serviceAccount.private_key),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]
  );
  const sig = new Uint8Array(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(unsigned)));
  const signature = btoa(String.fromCharCode(...sig)).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
  const assertion = unsigned + "." + signature;
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }),
  });
  const result = await response.json();
  if (!response.ok || !result.access_token) throw new Error("Google OAuth token request failed");
  oauthCache = { token: result.access_token, until: Date.now() + (result.expires_in || 3600) * 1000 };
  return result.access_token;
}
async function firestoreGet(projectId, databaseId, path, accessToken) {
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/${encodeURIComponent(databaseId)}/documents/${path}`;
  const r = await fetch(url, { headers: { authorization: `Bearer ${accessToken}` } });
  if (r.status === 404) return null;
  const data = await r.json();
  if (!r.ok) throw new Error("Firestore read failed: " + (data.error?.message || r.status));
  return data;
}
function fieldString(doc, key) {
  return doc?.fields?.[key]?.stringValue ?? "";
}
export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, {
      status: 204,
      headers: {
        "access-control-allow-origin": "*",
        "access-control-allow-methods": "GET, POST, OPTIONS",
        "access-control-allow-headers": "Authorization, Content-Type",
        "access-control-max-age": "86400",
      },
    });
    const url = new URL(request.url);
    if (request.method === "GET" && url.pathname === "/health") {
      const configured = Boolean(
        env.FIREBASE_PROJECT_ID &&
        env.FIRESTORE_DATABASE_ID &&
        env.FIREBASE_SERVICE_ACCOUNT_JSON
      );
      return json({
        service: "gram-prohori-push",
        status: configured ? "configured" : "missing-config",
        topic: TOPIC,
      });
    }
    if (request.method !== "POST" || url.pathname !== "/v1/alerts") {
      return json({ error: "Not found" }, 404);
    }
    try {
      if (!env.FIREBASE_PROJECT_ID || !env.FIRESTORE_DATABASE_ID || !env.FIREBASE_SERVICE_ACCOUNT_JSON) {
        return json({ error: "Worker secrets/configuration are incomplete" }, 503);
      }
      const auth = request.headers.get("authorization") || "";
      const match = auth.match(/^Bearer\s+(.+)$/i);
      if (!match) return json({ error: "Firebase sign-in required" }, 401);
      const claims = await verifyFirebaseIdToken(match[1], env.FIREBASE_PROJECT_ID);
      const body = await request.json();
      const alertId = typeof body.alertId === "string" ? body.alertId : "";
      if (!/^[A-Za-z0-9_-]{1,128}$/.test(alertId)) return json({ error: "Invalid alertId" }, 400);

      const serviceAccount = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT_JSON);
      if (serviceAccount.project_id !== env.FIREBASE_PROJECT_ID) {
        return json({ error: "Service account project mismatch" }, 500);
      }
      const accessToken = await getGoogleAccessToken(serviceAccount);
      const [member, alert] = await Promise.all([
        firestoreGet(env.FIREBASE_PROJECT_ID, env.FIRESTORE_DATABASE_ID, `members/${encodeURIComponent(claims.sub)}`, accessToken),
        firestoreGet(env.FIREBASE_PROJECT_ID, env.FIRESTORE_DATABASE_ID, `alerts/${encodeURIComponent(alertId)}`, accessToken),
      ]);
      if (!member || fieldString(member, "status") !== "active") {
        return json({ error: "Only active approved members may send alerts" }, 403);
      }
      if (!alert || fieldString(alert, "status") !== "active" ||
          fieldString(alert, "reporterUid") !== claims.sub ||
          fieldString(alert, "communityId") !== "gram_prohori_bd") {
        return json({ error: "Alert not found or reporter mismatch" }, 403);
      }
      const dataFields = alert.fields || {};
      const value = (key, fallback = "") => {
        const f = dataFields[key] || {};
        return f.stringValue ?? (f.integerValue !== undefined ? String(f.integerValue) :
          (f.doubleValue !== undefined ? String(f.doubleValue) :
          (f.booleanValue !== undefined ? String(f.booleanValue) : fallback)));
      };
      const fcmResponse = await fetch(
        `https://fcm.googleapis.com/v1/projects/${encodeURIComponent(env.FIREBASE_PROJECT_ID)}/messages:send`,
        {
          method: "POST",
          headers: { authorization: `Bearer ${accessToken}`, "content-type": "application/json" },
          body: JSON.stringify({
            message: {
              topic: TOPIC,
              data: {
                alertId,
                type: value("type", "MEDICAL_OTHER"),
                reporterName: value("reporterName"),
                village: value("village"),
                ward: value("ward"),
                latitude: value("latitude", "0"),
                longitude: value("longitude", "0"),
                hasGpsFix: value("hasGpsFix", "false"),
                createdAtMs: String(Date.now()),
              },
              android: { priority: "high", ttl: "120s" },
            },
          }),
        }
      );
      const fcmResult = await fcmResponse.json();
      if (!fcmResponse.ok) {
        console.error("FCM send failed", fcmResponse.status, fcmResult);
        return json({ error: "FCM rejected the message", details: fcmResult.error?.message || "" }, 502);
      }
      return json({ ok: true, alertId, messageId: fcmResult.name || null });
    } catch (error) {
      console.error("Push gateway error", error?.message || error);
      return json({ error: "Push gateway request failed", details: String(error?.message || error) }, 500);
    }
  },
};
