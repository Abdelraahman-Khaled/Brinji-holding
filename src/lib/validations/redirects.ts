import { z } from "zod";
import { destinationAddress, destinationError, REDIRECT_CODES, sourceError, sourcePath } from "@/lib/redirect-path";
import { optionalText } from "./common";

const address = z.string().trim().max(1000, { error: "This address is too long" });

export const redirectSchema = z
  .object({
    source: address,
    statusCode: z.enum(REDIRECT_CODES),
    /** Ignored for 410 */
    destination: address,
    enabled: z.boolean(),
    note: optionalText(200),
  })
  .superRefine((v, ctx) => {
    const source = sourceError(v.source);
    if (source) ctx.addIssue({ code: "custom", path: ["source"], message: source });
    if (v.statusCode === "410") return;
    const destination = destinationError(v.destination);
    if (destination) ctx.addIssue({ code: "custom", path: ["destination"], message: destination });
  })
  .transform((v) => ({
    ...v,
    source: sourcePath(v.source),
    destination: v.statusCode === "410" ? "" : destinationAddress(v.destination),
  }));
export type RedirectInput = z.input<typeof redirectSchema>;
