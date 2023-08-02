import { env } from "@/env.mjs";

export const BASE_URL =
  env.NEXT_PUBLIC_VERCEL_ENV === "production"
    ? "https://lifesaving.team"
    : "https://lifesaving-team.vercel.app";
