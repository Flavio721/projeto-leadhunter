import { auditRepository } from "./audit.repository";
import { pagespeedService } from "./pagespeed.service";

export const auditService = {
  list: () => auditRepository.list(),
  async create(input: { companyId: string; userId?: string; url: string }) {
    const scores = await pagespeedService.analyze(input.url);
    return auditRepository.create({ ...input, ...scores });
  },
};

