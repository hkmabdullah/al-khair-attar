module.exports = ({ env }) => {
  const configured = Boolean(
    env("R2_ENDPOINT", "") &&
    env("R2_ACCESS_KEY_ID", "") &&
    env("R2_ACCESS_SECRET", "") &&
    env("R2_BUCKET", "") &&
    env("R2_PUBLIC_BASE_URL", "")
  );
  if (env("NODE_ENV", "development") === "production" && !configured) {
    throw new Error("Production Media Library requires Cloudflare R2 credentials.");
  }
  return {
    upload: configured ? {
      config: {
        provider: "aws-s3",
        providerOptions: {
          baseUrl: env("R2_PUBLIC_BASE_URL").replace(/\/+$/, ""),
          rootPath: env("R2_ROOT_PATH", "strapi"),
          s3Options: {
            credentials: {
              accessKeyId: env("R2_ACCESS_KEY_ID"),
              secretAccessKey: env("R2_ACCESS_SECRET"),
            },
            region: "auto",
            endpoint: env("R2_ENDPOINT"),
            params: { Bucket: env("R2_BUCKET"), ACL: undefined },
          },
        },
        actionOptions: {
          upload: {}, uploadStream: {}, replace: {}, replaceStream: {}, delete: {},
        },
      },
    } : {},
  };
};
