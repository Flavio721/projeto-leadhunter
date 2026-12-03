import { env } from "../../config/env";

export const pagespeedService = {
  async analyze(url: string): Promise<{ performance?: number; seo?: number; accessibility?: number }> {
    if (!env.PAGESPEED_API_KEY) throw new Error("PAGESPEED_API_KEY não configurada");
    const endpoint = new URL("https://www.googleapis.com/pagespeedonline/v5/runPagespeed");
    endpoint.searchParams.set("url", url);
    endpoint.searchParams.set("key", env.PAGESPEED_API_KEY);
    for (const category of ["PERFORMANCE", "SEO", "ACCESSIBILITY"]) endpoint.searchParams.append("category", category);
    const response = await fetch(endpoint);
    if (!response.ok) throw new Error("Falha ao consultar PageSpeed Insights");
    const data = await response.json() as { lighthouseResult?: { categories?: Record<string, { score?: number }> } };
    const categories = data.lighthouseResult?.categories ?? {};
    return {
      performance: Math.round((categories.performance?.score ?? 0) * 100),
      seo: Math.round((categories.seo?.score ?? 0) * 100),
      accessibility: Math.round((categories.accessibility?.score ?? 0) * 100),
    };
  },
};

