import { DurableObject } from "cloudflare:workers";

const PORT = 1337;
const INACTIVITY_TIMEOUT_MS = 10 * 60 * 1000;

export class StrapiContainer extends DurableObject {
  starting;

  constructor(ctx, env) {
    super(ctx, env);
    if (ctx.container.running) {
      void ctx.blockConcurrencyWhile(() =>
        ctx.container.setInactivityTimeout(INACTIVITY_TIMEOUT_MS)
      );
    }
  }

  async startAndWaitForPort() {
    const container = this.ctx.container;
    if (!container.running) {
      const required = [
        "DATABASE_HOST", "DATABASE_NAME", "DATABASE_USERNAME", "DATABASE_PASSWORD",
        "APP_KEYS", "API_TOKEN_SALT", "ADMIN_JWT_SECRET", "TRANSFER_TOKEN_SALT",
        "ENCRYPTION_KEY", "R2_ENDPOINT", "R2_ACCESS_KEY_ID", "R2_ACCESS_SECRET",
        "R2_PUBLIC_BASE_URL"
      ];
      const missing = required.filter((key) => !this.env[key]);
      if (missing.length) throw new Error("Missing CMS secrets: " + missing.join(", "));

      container.start({
        image: container.images.base,
        instance: "standard-3",
        enableInternet: true,
        env: {
          NODE_ENV: "production",
          HOST: "0.0.0.0",
          PORT: String(PORT),
          PUBLIC_URL: this.env.PUBLIC_URL || "https://cms.alkhairattars.com",
          DATABASE_CLIENT: "postgres",
          DATABASE_HOST: this.env.DATABASE_HOST,
          DATABASE_PORT: String(this.env.DATABASE_PORT || "5432"),
          DATABASE_NAME: this.env.DATABASE_NAME,
          DATABASE_USERNAME: this.env.DATABASE_USERNAME,
          DATABASE_PASSWORD: this.env.DATABASE_PASSWORD,
          DATABASE_SSL: String(this.env.DATABASE_SSL || "true"),
          DATABASE_SSL_REJECT_UNAUTHORIZED: String(this.env.DATABASE_SSL_REJECT_UNAUTHORIZED || "true"),
          DATABASE_SCHEMA: this.env.DATABASE_SCHEMA || "public",
          DATABASE_POOL_MIN: String(this.env.DATABASE_POOL_MIN || "2"),
          DATABASE_POOL_MAX: String(this.env.DATABASE_POOL_MAX || "10"),
          APP_KEYS: this.env.APP_KEYS,
          API_TOKEN_SALT: this.env.API_TOKEN_SALT,
          ADMIN_JWT_SECRET: this.env.ADMIN_JWT_SECRET,
          TRANSFER_TOKEN_SALT: this.env.TRANSFER_TOKEN_SALT,
          ENCRYPTION_KEY: this.env.ENCRYPTION_KEY,
          STORE_SYNC_WEBHOOK_SECRET: this.env.STORE_SYNC_WEBHOOK_SECRET || "",
          R2_ENDPOINT: this.env.R2_ENDPOINT,
          R2_ACCESS_KEY_ID: this.env.R2_ACCESS_KEY_ID,
          R2_ACCESS_SECRET: this.env.R2_ACCESS_SECRET,
          R2_BUCKET: this.env.R2_BUCKET || "alkhair-store-media",
          R2_PUBLIC_BASE_URL: this.env.R2_PUBLIC_BASE_URL,
          R2_ROOT_PATH: this.env.R2_ROOT_PATH || "strapi"
        }
      });
    }

    await container.setInactivityTimeout(INACTIVITY_TIMEOUT_MS);
    const port = container.getTcpPort(PORT);
    let lastError;
    for (let attempt = 0; attempt < 100; attempt++) {
      try {
        const response = await port.fetch("http://container/admin", {
          signal: AbortSignal.timeout(1500),
          redirect: "manual"
        });
        await response.body?.cancel();
        if (response.status === 200 || (response.status >= 300 && response.status < 400)) return;
        throw new Error("Unexpected CMS readiness status " + response.status);
      } catch (error) {
        lastError = error;
        await scheduler.wait(300);
      }
    }
    throw new Error("Strapi did not become ready on port 1337", { cause: lastError });
  }

  async fetch(request) {
    this.starting ??= this.startAndWaitForPort().finally(() => {
      this.starting = undefined;
    });
    await this.starting;
    const url = new URL(request.url);
    url.protocol = "http:";
    url.host = "container";
    const forwarded = new Request(url, request);
    forwarded.headers.delete("host");
    forwarded.headers.set("x-forwarded-host", new URL(request.url).host);
    forwarded.headers.set("x-forwarded-proto", "https");
    return this.ctx.container.getTcpPort(PORT).fetch(forwarded);
  }
}

export default {
  fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/_cms-health") {
      return Response.json({ service: "alkhair-strapi-cms", status: "worker-ready" });
    }
    return ctx.exports.StrapiContainer.getByName("alkhair-strapi-singleton").fetch(request);
  }
};
