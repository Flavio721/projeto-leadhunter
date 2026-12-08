import { prisma } from "../../config/prisma";

const funnelStatuses = [
  "new",
  "first_contact",
  "responded",
  "meeting",
  "proposal",
  "negotiation",
  "won",
] as const;

export const dashboardService = {
  async summary() {
    const [companies, audits, opportunities] = await Promise.all([
      prisma.company.findMany({
        select: {
          website: true,
          hasWebsite: true,
          industry: true,
          state: true,
          createdAt: true,
        },
      }),
      prisma.audit.findMany({ select: { companyId: true } }),
      prisma.opportunity.findMany({
        select: { status: true, score: true, updatedAt: true },
      }),
    ]);

    const auditedCompanyIds = new Set(audits.map((audit) => audit.companyId));
    const countStatus = (status: string) =>
      opportunities.filter((item) => item.status === status).length;
    const monthStarts = Array.from({ length: 6 }, (_, index) => {
      const date = new Date();
      return new Date(
        Date.UTC(date.getUTCFullYear(), date.getUTCMonth() - 5 + index, 1),
      );
    });
    const monthLabel = (date: Date) =>
      new Intl.DateTimeFormat("pt-BR", {
        month: "short",
        timeZone: "UTC",
      }).format(date);
    const companiesByMonth = (month: Date) =>
      companies.filter(
        (item) =>
          item.createdAt >= month &&
          item.createdAt <
            new Date(
              Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 1),
            ),
      ).length;

    const segmentCounts = new Map<string, number>();
    for (const company of companies) {
      const segment = company.industry || "Sem segmento";
      segmentCounts.set(segment, (segmentCounts.get(segment) ?? 0) + 1);
    }

    const stageCounts = funnelStatuses.map((status) => ({
      status,
      count: countStatus(status),
    }));

    return {
      metrics: {
        total: companies.length,
        noSite: companies.filter((company) => company.hasWebsite === false)
          .length,
        analyzed: auditedCompanyIds.size,
        highPriority: opportunities.filter((item) => item.score >= 75).length,
        contacted:
          countStatus("first_contact") +
          countStatus("responded") +
          countStatus("meeting") +
          countStatus("proposal") +
          countStatus("negotiation") +
          countStatus("won"),
        negotiating: countStatus("negotiation"),
        won: countStatus("won"),
      },
      foundByPeriod: monthStarts.map((month) => ({
        label: monthLabel(month),
        value: companiesByMonth(month),
      })),
      bySegment: [...segmentCounts].map(([name, value]) => ({ name, value })),
      byState: [
        ...companies.reduce((counts, company) => {
          if (!company.state) return counts;
          counts.set(company.state, (counts.get(company.state) ?? 0) + 1);
          return counts;
        }, new Map<string, number>()),
      ].map(([name, value]) => ({ name, value })),
      dealsEvolution: monthStarts.map((month) => {
        const nextMonth = new Date(
          Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 1),
        );
        const updatedThisMonth = opportunities.filter(
          (item) => item.updatedAt >= month && item.updatedAt < nextMonth,
        );
        return {
          label: monthLabel(month),
          negotiation: updatedThisMonth.filter(
            (item) => item.status === "negotiation",
          ).length,
          won: updatedThisMonth.filter((item) => item.status === "won").length,
        };
      }),
      conversion: stageCounts.map(({ status, count }) => ({
        stage: {
          new: "Novo",
          first_contact: "Primeira mensagem",
          responded: "Respondeu",
          meeting: "Reunião marcada",
          proposal: "Proposta enviada",
          negotiation: "Negociação",
          won: "Venda concluída",
        }[status],
        value: count,
      })),
      activities: [],
    };
  },
};
