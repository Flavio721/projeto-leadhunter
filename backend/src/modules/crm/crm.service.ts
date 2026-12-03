import { prisma } from "../../config/prisma";

export const crmService = {
  listOpportunities: () => prisma.opportunity.findMany({ include: { company: true }, orderBy: { updatedAt: "desc" } }),
};

