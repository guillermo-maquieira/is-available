import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { nameProblem } from "./subdomain";
import { probeSubdomain } from "./subdomain.server";

export const checkSubdomain = createServerFn({ method: "GET" })
  .inputValidator((input) =>
    z
      .object({ name: z.string().refine((name) => nameProblem(name) === null, "Invalid name") })
      .parse(input),
  )
  .handler(async ({ data }) => ({ status: await probeSubdomain(data.name) }));
