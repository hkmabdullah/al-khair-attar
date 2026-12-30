module.exports = ({ env }) => {
  const webhookSecret = env("STORE_SYNC_WEBHOOK_SECRET", "");
  return {
    host: env("HOST", "0.0.0.0"),
    port: env.int("PORT", 1337),
    url: env("PUBLIC_URL", "http://localhost:1337"),
    app: { keys: env.array("APP_KEYS") },
    webhooks: {
      defaultHeaders: webhookSecret
        ? { Authorization: "Bearer " + webhookSecret }
        : {},
    },
  };
};
