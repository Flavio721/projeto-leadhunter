import { prisma } from "../../config/prisma";

export const companyRepository = {
  list: () => prisma.company.findMany({ orderBy: { createdAt: "desc" } }),
  get: (id: string) => prisma.company.findUnique({ where: { id } }),
  create: (data: { name: string; website?: string; domain?: string; industry?: string }) => prisma.company.create({ data }),
  importMany: (companies: Array<{ name: string; website: string | null; segment: string }>) =>
    prisma.company.createMany({
      data: companies.map((company) => ({
        name: company.name,
        website: company.website ?? undefined,
        domain: company.website ? new URL(company.website).hostname : undefined,
        industry: company.segment,
      })),
      // Domínio é único no banco; repetir um resultado não deve cancelar a importação inteira.
      skipDuplicates: true,
    }),
};

