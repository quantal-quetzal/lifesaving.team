/**
 * Run `build` or `dev` with `SKIP_ENV_VALIDATION` to skip env validation. This is especially useful
 * for Docker builds.
 */
await import("./src/env.mjs");

/** @type {import("next").NextConfig} */
const config = {
  reactStrictMode: true,
  async rewrites() {
    const rebuild = "https://lifesaving-rebuild.vercel.app";
    return [
      { source: "/qr", destination: rebuild + "/qr" },
      {
        source: "/s/:code([a-f0-9]{12})",
        destination: rebuild + "/s/:code",
      },
      {
        source: "/rebuild-assets/:path*",
        destination: rebuild + "/rebuild-assets/:path*",
      },
    ];
  },
  env: {
    NEXT_PUBLIC_URL: process.env.URL ?? "",
  },
  bundlePagesRouterDependencies: true,
  serverExternalPackages: ["mjml"],

  /**
   * If you have `experimental: { appDir: true }` set, then you must comment the below `i18n` config
   * out.
   *
   * @see https://github.com/vercel/next.js/issues/41980
   */
  // i18n: {
  //   locales: ["en"],
  //   defaultLocale: "en",
  // },
};
export default config;
