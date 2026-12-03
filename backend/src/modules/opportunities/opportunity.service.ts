import { prisma } from "../../config/prisma";
import { calculateOpportunityScore } from "./opportunity.rules";

export const opportunityService = {
  async list() {
    const opportunities = await prisma.opportunity.findMany({ include: { company: true }, orderBy: { score: "desc" } });
    return opportunities;
  },
  scoreAudit: calculateOpportunityScore,
};

