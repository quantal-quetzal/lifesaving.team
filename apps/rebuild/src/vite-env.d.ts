/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_DATA_MODE?: "demo" | "convex";
  readonly VITE_CONVEX_URL: string;
}
