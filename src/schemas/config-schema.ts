import { z } from "zod";

export const ConfigSchema = z.object({
  start: z.number().int().min(0),
  end: z.number().int().min(0),
  prize: z.string().optional(),
  show_history: z.boolean(),
}).refine(({ start, end }) => start <= end, {
  path: ["end"],
  message: "Last number harus lebih besar atau sama dengan start number.",
});

export type ConfigSchemaType = z.infer<typeof ConfigSchema>;
