import { prisma } from "../../config/prisma";

export const companyRepository = {
  list: () => prisma.company.findMany({ orderBy: { createdAt: "desc" } }),
  create: (data: { name: string; website?: string; domain?: string; industry?: string }) => prisma.company.create({ data }),
};

