import { useRouter } from "next/router";

export const useShopPathname = () => {
  const {
    basePath,
    query: { shopSlug },
  } = useRouter();

  return `${basePath}/shop/${shopSlug}`;
};
