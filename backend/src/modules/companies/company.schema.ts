import { z } from "zod";

export const createCompanySchema = z.object({
  body: z.object({
    name: z.string().min(1),
    website: z.string().url().optional(),
    domain: z.string().optional(),
    industry: z.string().optional(),
  }),
});
