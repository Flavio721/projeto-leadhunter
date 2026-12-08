import { env } from "../../config/env";
import { AppError } from "../../utils/AppError";

export const pagespeedService = {
  async analyze(
    url: string,
  ): Promise<{
    performance: number;
    seo: number;
    accessibility: number;
    bestPractices: number;
  }> {
    const endpoint = new URL(
      "https://www.googleapis.com/pagespeedonline/v5/runPagespeed",
    );
    endpoint.searchParams.set("url", url);
    if (env.PAGESPEED_API_KEY)
      endpoint.searchParams.set("key", env.PAGESPEED_API_KEY);
    for (const category of [
      "PERFORMANCE",
      "SEO",
      "ACCESSIBILITY",
      "BEST_PRACTICES",
    ])
      endpoint.searchParams.append("category", category);
    let response: Response;
    let data: {
      lighthouseResult?: { categories?: Record<string, { score?: number }> };
    };
    try {
      response = await fetch(endpoint, { signal: AbortSignal.timeout(45_000) });
      data = (await response.json()) as typeof data;
    } catch {
      throw new AppError(
        "Não foi possível conectar ao PageSpeed Insights. Tente novamente.",
        502,
      );
    }
    if (!response.ok)
      throw new AppError(
        "O PageSpeed Insights não conseguiu analisar este site.",
        502,
      );
    const categories = data.lighthouseResult?.categories ?? {};
    return {
      performance: Math.round((categories.performance?.score ?? 0) * 100),
      seo: Math.round((categories.seo?.score ?? 0) * 100),
      accessibility: Math.round((categories.accessibility?.score ?? 0) * 100),
      bestPractices: Math.round(
        (categories["best-practices"]?.score ?? 0) * 100,
      ),
    };
  },
};
