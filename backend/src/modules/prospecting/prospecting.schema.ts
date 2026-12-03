import { z } from "zod";

/** O middleware validate espera as propriedades agrupadas em `body`. */
export const searchSchema = z.object({
  body: z.object({
    segment: z.string().trim().min(2),
    state: z.string().trim().length(2).transform((value) => value.toUpperCase()),
    city: z.string().trim().optional(),
    cnae: z.string().trim().optional(),
    limit: z.coerce.number().int().min(1).max(200).default(50),
  }),
});

export const importSearchSchema = z.object({
  body: z.object({
    searchId: z.string().min(1),
    companies: z.array(z.object({
      name: z.string().min(1),
      cnpj: z.string().optional(),
      segment: z.string().min(1),
      city: z.string().min(1),
      state: z.string().length(2),
      website: z.string().url().nullable(),
    })).max(200),
  }),
});

export type SearchInput = z.infer<typeof searchSchema>["body"];
export type SearchImportInput = z.infer<typeof importSearchSchema>["body"];
