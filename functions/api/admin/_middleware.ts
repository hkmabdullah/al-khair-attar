interface Env {
  ACCESS_TEAM_DOMAIN?: string;
  ACCESS_AUD?: string;
}

type AccessClaims = {
  iss?: string;
  aud?: string | string[];
  exp?: number;
  nbf?: number;
  email?: string;
};

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });

function decodeBase64Url(value: string): Uint8Array {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "="));
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function decodeJsonPart<T>(value: string): T {
  return JSON.parse(new TextDecoder().decode(decodeBase64Url(value))) as T;
}

export const onRequest: PagesFunction<Env> = async ({ request, env, next }) => {
  const configuredDomain = env.ACCESS_TEAM_DOMAIN?.trim();
  const audience = env.ACCESS_AUD?.trim();

  // Fail closed: never allow admin APIs to run without an explicit Access setup.
  if (!configuredDomain || !audience) {
    return json({ error: "Admin authentication is not configured." }, 503);
  }

  let issuer: string;
  try {
    const parsed = new URL(
      configuredDomain.includes("://") ? configuredDomain : `https://${configuredDomain}`,
    );
    if (parsed.protocol !== "https:" || parsed.pathname !== "/" || parsed.search || parsed.hash) {
      return json({ error: "Invalid Access configuration." }, 503);
    }
    issuer = parsed.origin;
  } catch {
    return json({ error: "Invalid Access configuration." }, 503);
  }

  const token = request.headers.get("cf-access-jwt-assertion");
  if (!token) return json({ error: "Authentication required." }, 401);

  try {
    const parts = token.split(".");
    if (parts.length !== 3) return json({ error: "Invalid authentication token." }, 401);

    const header = decodeJsonPart<{ alg?: string; kid?: string }>(parts[0]);
    const claims = decodeJsonPart<AccessClaims>(parts[1]);
    if (header.alg !== "RS256" || !header.kid) {
      return json({ error: "Unsupported authentication token." }, 401);
    }

    const now = Math.floor(Date.now() / 1000);
    const tokenAudiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
    if (
      claims.iss !== issuer ||
      !tokenAudiences.includes(audience) ||
      typeof claims.exp !== "number" ||
      claims.exp <= now ||
      (typeof claims.nbf === "number" && claims.nbf > now + 60) ||
      typeof claims.email !== "string" ||
      !claims.email.includes("@")
    ) {
      return json({ error: "Authentication token is not valid for this application." }, 401);
    }

    const certsResponse = await fetch(`${issuer}/cdn-cgi/access/certs`, {
      headers: { accept: "application/json" },
    });
    if (!certsResponse.ok) {
      return json({ error: "Unable to verify administrator identity." }, 503);
    }

    const certs = (await certsResponse.json()) as { keys?: JsonWebKey[] };
    const jwk = certs.keys?.find((key) => (key as JsonWebKey & { kid?: string }).kid === header.kid);
    if (!jwk) return json({ error: "Authentication signing key not found." }, 401);

    const publicKey = await crypto.subtle.importKey(
      "jwk",
      jwk,
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["verify"],
    );
    const valid = await crypto.subtle.verify(
      "RSASSA-PKCS1-v1_5",
      publicKey,
      decodeBase64Url(parts[2]),
      new TextEncoder().encode(`${parts[0]}.${parts[1]}`),
    );
    if (!valid) return json({ error: "Authentication token signature is invalid." }, 401);

    const headers = new Headers(request.headers);
    // This header is overwritten only after cryptographic verification.
    headers.set("x-al-khair-authenticated-user", claims.email);
    return next(new Request(request, { headers }));
  } catch {
    return json({ error: "Administrator authentication could not be verified." }, 401);
  }
};
