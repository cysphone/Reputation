export interface IndustryBenchmarks {
  referringDomains: number;
  backlinks: number;
  domainRating: number;
  indexedPages: number;
  reviewVolume: number;
  avgRating: number;
  monthlyMentions: number;
  engagementRate: number;
}

export class IndustryBenchmarkService {
  private static benchmarks: Record<string, IndustryBenchmarks> = {
    "SaaS": {
      referringDomains: 500,
      backlinks: 10000,
      domainRating: 60,
      indexedPages: 1000,
      reviewVolume: 350,
      avgRating: 4.4,
      monthlyMentions: 500,
      engagementRate: 1.5,
    },
    "Local Business": {
      referringDomains: 35,
      backlinks: 500,
      domainRating: 15,
      indexedPages: 50,
      reviewVolume: 120,
      avgRating: 4.7,
      monthlyMentions: 30,
      engagementRate: 3.5,
    },
    "Healthcare": {
      referringDomains: 120,
      backlinks: 1500,
      domainRating: 30,
      indexedPages: 250,
      reviewVolume: 200,
      avgRating: 4.5,
      monthlyMentions: 80,
      engagementRate: 2.0,
    },
    "Legal": {
      referringDomains: 80,
      backlinks: 1000,
      domainRating: 25,
      indexedPages: 150,
      reviewVolume: 80,
      avgRating: 4.8,
      monthlyMentions: 50,
      engagementRate: 1.8,
    },
    "Finance": {
      referringDomains: 1200,
      backlinks: 35000,
      domainRating: 70,
      indexedPages: 5000,
      reviewVolume: 800,
      avgRating: 4.1,
      monthlyMentions: 1200,
      engagementRate: 1.0,
    },
    "Ecommerce": {
      referringDomains: 800,
      backlinks: 20000,
      domainRating: 55,
      indexedPages: 8000,
      reviewVolume: 1500,
      avgRating: 4.3,
      monthlyMentions: 2500,
      engagementRate: 2.2,
    },
    "Hospitality": {
      referringDomains: 150,
      backlinks: 3000,
      domainRating: 35,
      indexedPages: 400,
      reviewVolume: 1000,
      avgRating: 4.4,
      monthlyMentions: 400,
      engagementRate: 4.0,
    },
    "Education": {
      referringDomains: 400,
      backlinks: 8000,
      domainRating: 50,
      indexedPages: 3000,
      reviewVolume: 150,
      avgRating: 4.5,
      monthlyMentions: 200,
      engagementRate: 1.7,
    },
    "Agency": {
      referringDomains: 100,
      backlinks: 1200,
      domainRating: 28,
      indexedPages: 200,
      reviewVolume: 50,
      avgRating: 4.8,
      monthlyMentions: 120,
      engagementRate: 3.0,
    },
    "Real Estate": {
      referringDomains: 75,
      backlinks: 800,
      domainRating: 22,
      indexedPages: 1000,
      reviewVolume: 180,
      avgRating: 4.6,
      monthlyMentions: 90,
      engagementRate: 2.5,
    }
  };

  static getBenchmarks(industry: string | null | undefined): IndustryBenchmarks {
    const key = industry && this.benchmarks[industry] ? industry : "SaaS";
    return this.benchmarks[key];
  }

  /**
   * Normalizes a metric value on a scale of 0-100 against an industry benchmark.
   */
  static normalize(value: number, benchmark: number, scaleType: "linear" | "log" = "linear"): number {
    if (value <= 0) return 0;
    
    if (scaleType === "log") {
      const score = (Math.log10(value + 1) / Math.log10(benchmark + 1)) * 80;
      return Math.round(Math.min(Math.max(score, 0), 100));
    }
    
    // For linear: meeting the benchmark yields an 80 score. Exceeding scales to 100.
    if (value >= benchmark) {
      const excess = value - benchmark;
      const extraRatio = Math.min(excess / benchmark, 1); // cap excess scaling
      return Math.round(80 + (extraRatio * 20));
    } else {
      return Math.round((value / benchmark) * 80);
    }
  }
}
