import { useRouter } from "next/router";

export const useShopSlug = () => {
  const {
    query: { shopSlug },
  } = useRouter();

  return `${shopSlug}`;
};
