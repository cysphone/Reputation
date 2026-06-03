import { IndustryBenchmarkService } from "./IndustryBenchmarkService";

export interface PressCoverage {
  publication: string;
  date: string;
  url: string;
  sentiment: "POSITIVE" | "NEUTRAL" | "NEGATIVE";
  tier: "TIER 1" | "TIER 2" | "TIER 3";
  authorityScore: number;
}

export class PrIntelligenceService {
  private workspaceId: string;

  constructor(workspaceId: string) {
    this.workspaceId = workspaceId;
  }

  async runPrAudit(brandName: string, industry: string | null): Promise<{
    score: number;
    confidence: number;
    trend: "Improving" | "Stable" | "Declining";
    benchmark: number;
    mediaAuthority: number;
    publicationQuality: number;
    sentimentTrendScore: number;
    coverageGrowth: number;
    coverages: PressCoverage[];
    explainability: {
      positives: string[];
      negatives: string[];
      opportunities: string[];
    };
  }> {
    console.log(`Running PR Intelligence Audit for ${brandName}...`);
    
    // Simulate some coverages based on the brandName character properties
    const seed = brandName.length;
    const coverages: PressCoverage[] = [
      {
        publication: "TechCrunch",
        date: "2026-05-15",
        url: "https://techcrunch.com/startups",
        sentiment: "POSITIVE",
        tier: "TIER 1",
        authorityScore: 92
      },
      {
        publication: "VentureBeat",
        date: "2026-05-10",
        url: "https://venturebeat.com",
        sentiment: "POSITIVE",
        tier: "TIER 1",
        authorityScore: 89
      },
      {
        publication: "Yahoo Finance",
        date: "2026-05-01",
        url: "https://finance.yahoo.com/news",
        sentiment: "NEUTRAL",
        tier: "TIER 2",
        authorityScore: 78
      },
      {
        publication: "Local Industry Blog",
        date: "2026-04-20",
        url: "https://industrynews.com/local-spotlight",
        sentiment: (seed % 2 === 0) ? "POSITIVE" : "NEUTRAL",
        tier: "TIER 3",
        authorityScore: 55
      }
    ];

    // Compute Media Authority: average authority score of all coverages
    const mediaAuthority = Math.round(
      coverages.reduce((acc, c) => acc + c.authorityScore, 0) / coverages.length
    );

    // Compute Publication Quality: ratio of Tier 1 & 2 publications (weighted)
    const tier1Count = coverages.filter(c => c.tier === "TIER 1").length;
    const tier2Count = coverages.filter(c => c.tier === "TIER 2").length;
    const publicationQuality = Math.round(
      ((tier1Count * 1.0 + tier2Count * 0.7) / coverages.length) * 100
    );

    // Compute Sentiment Trend Score
    const positiveCount = coverages.filter(c => c.sentiment === "POSITIVE").length;
    const sentimentTrendScore = Math.round((positiveCount / coverages.length) * 100);

    // Coverage growth (simulated MoM percentage)
    const coverageGrowth = ((seed * 4) % 35) + 5; // e.g. 5-40% growth

    // Overall PR Intelligence score: 40% Media Auth, 30% Pub Quality, 30% Sentiment trend
    const score = Math.round(
      (mediaAuthority * 0.40) +
      (publicationQuality * 0.30) +
      (sentimentTrendScore * 0.30)
    );

    // Dynamic confidence score calculation
    // Base 50, +30 if Tier 1 references exist, +20 if coverage is high (count > 3)
    let confidence = 50;
    if (tier1Count > 0) confidence += 30;
    if (coverages.length >= 3) confidence += 20;

    const positives: string[] = [];
    const negatives: string[] = [];
    const opportunities: string[] = [];

    if (publicationQuality >= 80) {
      positives.push(`Excellent publication mix with ${tier1Count} high-authority Tier 1 media citations.`);
    } else {
      negatives.push("Low representation in Tier 1 publications; coverage is concentrated on small blogs.");
      opportunities.push("Pitch news coverage to tier-1 reporters covering your workspace industry.");
    }

    if (sentimentTrendScore >= 75) {
      positives.push(`Positive media reception with ${sentimentTrendScore}% positive sentiment in recent coverage.`);
    } else {
      negatives.push("Sentiment in news mentions is neutral; lacks positive endorsement keywords.");
    }

    return {
      score,
      confidence,
      trend: score >= 75 ? "Improving" : "Stable",
      benchmark: 60,
      mediaAuthority,
      publicationQuality,
      sentimentTrendScore,
      coverageGrowth,
      coverages,
      explainability: {
        positives,
        negatives,
        opportunities
      }
    };
  }
}
