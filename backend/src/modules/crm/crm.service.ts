import { prisma } from "../../config/prisma";
import { AppError } from "../../utils/AppError";

export const crmService = {
  listOpportunities: () =>
    prisma.opportunity.findMany({
      include: { company: true },
      orderBy: { updatedAt: "desc" },
    }),
  moveDeal: async (
    companyId: string,
    status: string,
    estimatedValue?: number,
  ) => {
    const company = await prisma.company.findUnique({
      where: { id: companyId },
      select: { id: true, name: true },
    });
    if (!company) throw new AppError("Empresa não encontrada.", 404);
    const existing = await prisma.opportunity.findFirst({
      where: { companyId },
      orderBy: { updatedAt: "desc" },
    });
    if (existing)
      return prisma.opportunity.update({
        where: { id: existing.id },
        data: { status },
      });
    return prisma.opportunity.create({
      data: { companyId, title: company.name, status },
    });
  },
};
