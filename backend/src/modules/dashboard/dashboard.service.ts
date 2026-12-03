import { prisma } from "../../config/prisma";

export const dashboardService = {
  async summary() {
    const [companies, audits, opportunities] = await Promise.all([
      prisma.company.count(), prisma.audit.count(), prisma.opportunity.count(),
    ]);
    return { companies, audits, opportunities };
  },
};

