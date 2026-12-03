import { prisma } from "../../config/prisma";

export const auditRepository = {
  list: () => prisma.audit.findMany({ include: { company: true }, orderBy: { createdAt: "desc" } }),
  create: (data: { companyId: string; userId?: string; url: string }) => prisma.audit.create({ data }),
};

