module.exports = ({ env }) => {
  const r2Config = {
    endpoint: env("R2_ENDPOINT", ""),
    accessKeyId: env("R2_ACCESS_KEY_ID", ""),
    secretAccessKey: env("R2_ACCESS_SECRET", ""),
    bucket: env("R2_BUCKET", ""),
    publicBaseUrl: env("R2_PUBLIC_BASE_URL", ""),
  };

  const configured = Object.values(r2Config).every(Boolean);
  const isBuild = env("STRAPI_BUILD", "false") === "true";

  // Strapi loads plugin config during the admin build. Do not require secrets
  // at build time; enforce them when the production server starts instead.
  if (env("NODE_ENV", "development") === "production" && !configured && !isBuild) {
    throw new Error(
      "Cloudflare R2 is not configured. Set R2_ACCESS_KEY_ID and R2_ACCESS_SECRET in Render Environment before starting the CMS."
    );
  }

  if (!configured) return { upload: {} };

  return {
    upload: {
      config: {
        provider: "aws-s3",
        providerOptions: {
          baseUrl: r2Config.publicBaseUrl.replace(/\\/+$/, ""),
          rootPath: env("R2_ROOT_PATH", "strapi"),
          s3Options: {
            credentials: {
              accessKeyId: r2Config.accessKeyId,
              secretAccessKey: r2Config.secretAccessKey,
            },
            region: "auto",
            endpoint: r2Config.endpoint,
            params: {
              Bucket: r2Config.bucket,
              ACL: undefined,
            },
          },
        },
        actionOptions: {
          upload: {},
          uploadStream: {},
          replace: {},
          replaceStream: {},
          delete: {},
        },
      },
    },
  };
};
