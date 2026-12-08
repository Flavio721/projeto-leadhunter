import { prisma } from "../../config/prisma";

export const auditRepository = {
  async list() {
    const audits = await prisma.audit.findMany({
      include: { company: true },
      orderBy: { createdAt: "desc" },
    });
    return audits.map((audit) => ({
      ...audit,
      companyName: audit.company.name,
      date: audit.createdAt.toISOString(),
      status: "completed" as const,
      performance: audit.performance ?? 0,
      seo: audit.seo ?? 0,
      accessibility: audit.accessibility ?? 0,
      bestPractices: audit.bestPractices ?? 0,
      issues: [],
      recommendations: [],
    }));
  },
  createWithScores(input: {
    companyId: string;
    userId?: string;
    url: string;
    performance: number;
    seo: number;
    accessibility: number;
    bestPractices: number;
  }) {
    const { companyId, userId, url, ...scores } = input;
    return prisma.$transaction(async (tx) => {
      const audit = await tx.audit.create({
        data: { companyId, userId, url, ...scores },
        include: { company: true },
      });
      await tx.company.update({
        where: { id: companyId },
        data: { ...scores, hasWebsite: true },
      });
      return {
        ...audit,
        companyName: audit.company.name,
        date: audit.createdAt.toISOString(),
        status: "completed" as const,
        issues: [],
        recommendations: [],
      };
    });
  },
};
