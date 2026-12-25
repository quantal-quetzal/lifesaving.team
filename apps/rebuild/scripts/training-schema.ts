import { writeFileSync } from "node:fs";
import { z } from "zod";
import { contract } from "../src/features/training/library/contract";
writeFileSync(
  new URL("../../../docs/training-import/schema.v2.json", import.meta.url),
  JSON.stringify(
    z.toJSONSchema(contract, { target: "draft-2020-12", reused: "ref" }),
    null,
    2,
  ) + "\n",
);
