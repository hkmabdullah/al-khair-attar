interface Env {
  ACCESS_TEAM_DOMAIN?: string;
  ACCESS_AUD?: string;
}

type AccessJwtPayload = {
  iss?: string;
  aud?: string | string[];
  exp?: number;
  nbf?: number;
};

const unauthorized = () =>
  new Response(JSON.stringify({ error: "Authentication required" }), {
    status: 401,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });

const unavailable = () =>
  new Response(JSON.stringify({ error: "Admin authentication is not configured" }), {
    status: 503,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });

function decodeBase64Url(value: string): Uint8Array {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

function decodeJsonPart<T>(value: string): T {
  return JSON.parse(new TextDecoder().decode(decodeBase64Url(value))) as T;
}

async function verifyAccessJwt(
  token: string,
  teamDomain: string,
  audience: string,
): Promise<boolean> {
  const parts = token.split(".");
  if (parts.length !== 3) return false;

  try {
    const header = decodeJsonPart<{ alg?: string; kid?: string }>(parts[0]);
    const payload = decodeJsonPart<AccessJwtPayload>(parts[1]);
    if (header.alg !== "RS256" || !header.kid) return false;

    const issuer = `https://${teamDomain}`;
    const now = Math.floor(Date.now() / 1000);
    if (payload.iss !== issuer || !payload.exp || payload.exp <= now) return false;
    if (payload.nbf && payload.nbf > now) return false;

    const audiences = Array.isArray(payload.aud)
      ? payload.aud
      : typeof payload.aud === "string"
        ? [payload.aud]
        : [];
    if (!audiences.includes(audience)) return false;

    const jwksResponse = await fetch(`${issuer}/cdn-cgi/access/certs`, {
      headers: { accept: "application/json" },
      cf: { cacheTtl: 300, cacheEverything: true },
    } as RequestInit);
    if (!jwksResponse.ok) return false;

    const jwks = (await jwksResponse.json()) as {
      keys?: Array<JsonWebKey & { kid?: string; alg?: string; use?: string }>;
    };
    const jwk = jwks.keys?.find((key) => key.kid === header.kid);
    if (!jwk || jwk.kty !== "RSA" || (jwk.use && jwk.use !== "sig")) return false;

    const publicKey = await crypto.subtle.importKey(
      "jwk",
      jwk,
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["verify"],
    );
    const signedContent = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
    return crypto.subtle.verify(
      "RSASSA-PKCS1-v1_5",
      publicKey,
      decodeBase64Url(parts[2]),
      signedContent,
    );
  } catch {
    return false;
  }
}

/**
 * Protect every admin API request with a cryptographically verified
 * Cloudflare Access JWT. Missing configuration fails closed (503).
 */
export const onRequest: PagesFunction<Env> = async (context) => {
  const pathname = new URL(context.request.url).pathname;
  if (!pathname.startsWith("/api/admin/")) return context.next();

  const rawDomain = context.env.ACCESS_TEAM_DOMAIN?.trim();
  const audience = context.env.ACCESS_AUD?.trim();
  if (!rawDomain || !audience) return unavailable();

  const teamDomain = rawDomain
    .replace(/^https?:\/\//i, "")
    .replace(/\/$/, "");
  if (!teamDomain || teamDomain.includes("/")) return unavailable();

  const token = context.request.headers.get("Cf-Access-Jwt-Assertion");
  if (!token || !(await verifyAccessJwt(token, teamDomain, audience))) {
    return unauthorized();
  }

  return context.next();
};
