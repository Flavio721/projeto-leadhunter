import { prisma } from "../../config/prisma";

export const companyRepository = {
  list: () => prisma.company.findMany({ orderBy: { createdAt: "desc" } }),
  get: (id: string) => prisma.company.findUnique({ where: { id } }),
  create: (data: { name: string; website?: string; domain?: string; industry?: string }) => prisma.company.create({ data: { ...data, hasWebsite: Boolean(data.website) } }),
};

