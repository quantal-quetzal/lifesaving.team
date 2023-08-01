import { useRouter } from "next/router";
import { useEffect, useState } from "react";

export const useStringQueryParam = (name: string) => {
  const router = useRouter();
  const [value, setValue] = useState<string | undefined>(
    router.query[name] as string | undefined
  );

  // Whenever the router's query changes, update the local state
  useEffect(() => {
    setValue(router.query[name] as string | undefined);
  }, [router.query]);

  return {
    setValue: (value?: string | undefined) => {
      setValue(value); // update the local state
      if (!value) delete router.query[name];
      else router.query[name] = value + "";
      router.push(router);
    },
    getValue: () => {
      return value;
    },
  };
};

export const useBooleanQueryParam = (name: string) => {
  const router = useRouter();

  return {
    setValue: (value: boolean) => {
      if (value) router.query[name] = value + "";
      else delete router.query[name];
      router.push(router);
    },
    getValue: () => {
      return Boolean(router.query[name]);
    },
  };
};
