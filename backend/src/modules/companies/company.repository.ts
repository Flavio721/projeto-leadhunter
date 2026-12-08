import { prisma } from "../../config/prisma";

export const companyRepository = {
  list: () =>
    prisma.company.findMany({
      include: { opportunities: { orderBy: { updatedAt: "desc" }, take: 1 } },
      orderBy: { createdAt: "desc" },
    }),
  get: (id: string) =>
    prisma.company.findUnique({
      where: { id },
      include: { opportunities: { orderBy: { updatedAt: "desc" }, take: 1 } },
    }),
  create: (data: {
    name: string;
    website?: string;
    domain?: string;
    industry?: string;
  }) =>
    prisma.company.create({
      data: { ...data, hasWebsite: Boolean(data.website) },
    }),
};
