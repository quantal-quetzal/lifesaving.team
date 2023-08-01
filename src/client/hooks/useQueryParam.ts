import { useRouter } from "next/router";

type QueryParamType = "string" | "number" | "string[]" | "number[]";

const cast = <T>(value: any) => {
  return value as T extends "number"
    ? number | null
    : T extends "number[]"
    ? number[] | null
    : T extends "string[]"
    ? string[] | null
    : string | null;
};

function useQueryParam<T extends QueryParamType>(
  paramName: string,
  expectedType: T
): T extends "number"
  ? number | null
  : T extends "number[]"
  ? number[] | null
  : T extends "string[]"
  ? string[] | null
  : string | null {
  const router = useRouter();
  const rawValue = router.query[paramName];

  if (rawValue === undefined) {
    router.replace("/404");
    throw new Error("parameter not provided");
  }

  switch (expectedType) {
    case "number":
      if (!Array.isArray(rawValue) && !isNaN(Number(rawValue))) {
        return cast<T>(Number(rawValue));
      } else {
        router.replace("/404");
        throw new Error("parameter not of type number");
      }
    case "string[]":
      if (Array.isArray(rawValue)) {
        return cast<T>(rawValue);
      } else {
        router.replace("/404");
        throw new Error("parameter not of type string array");
      }
    case "number[]":
      if (
        Array.isArray(rawValue) &&
        rawValue.every((val) => !isNaN(Number(val)))
      ) {
        return cast<T>(rawValue.map(Number));
      } else {
        router.replace("/404");
        throw new Error("parameter not of type number array");
      }
    default:
      if (typeof rawValue === "string") {
        return cast<T>(rawValue);
      } else {
        router.replace("/404");
        throw new Error("parameter not of type string");
      }
  }
}

export default useQueryParam;
