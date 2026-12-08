import { prisma } from "../../config/prisma";
import { AppError } from "../../utils/AppError";
import { auditRepository } from "./audit.repository";
import { pagespeedService } from "./pagespeed.service";

export const auditService = {
  list: () => auditRepository.list(),
  async create(input: { companyId: string; userId?: string; url: string }) {
    const company = await prisma.company.findUnique({
      where: { id: input.companyId },
      select: { id: true },
    });
    if (!company) throw new AppError("Empresa não encontrada.", 404);
    if (!input.url.startsWith("https://") && !input.url.startsWith("http://")) {
      throw new AppError(
        "A empresa precisa ter um endereço de site válido para realizar os testes.",
        400,
      );
    }
    const scores = await pagespeedService.analyze(input.url);
    return auditRepository.createWithScores({ ...input, ...scores });
  },
};
