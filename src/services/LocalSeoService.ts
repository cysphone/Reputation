import { IndustryBenchmarkService } from "./IndustryBenchmarkService";

export interface DirectoryCitation {
  directory: string;
  napStatus: "MATCHED" | "MISMATCHED" | "MISSING";
  details: string;
}

export class LocalSeoService {
  private workspaceId: string;

  constructor(workspaceId: string) {
    this.workspaceId = workspaceId;
  }

  async runLocalSeoAudit(brandName: string, domain: string, location: string | null): Promise<{
    score: number;
    confidence: number;
    trend: "Improving" | "Stable" | "Declining";
    benchmark: number;
    gbpCompleteness: number;
    napConsistency: number;
    localVisibilityTrend: string;
    citations: DirectoryCitation[];
    explainability: {
      positives: string[];
      negatives: string[];
      opportunities: string[];
    };
  }> {
    console.log(`Running Local SEO Audit for ${brandName} in ${location || "Global"}...`);

    // 1. Calculate GBP Completeness Score (Simulated checklist based on brand metadata)
    const seed = brandName.length;
    const hasHours = seed % 2 === 0;
    const hasPhotos = seed % 3 !== 0;
    const hasDescription = seed % 4 !== 0;
    const hasCategory = true;
    
    let gbpPoints = 0;
    if (hasHours) gbpPoints += 25;
    if (hasPhotos) gbpPoints += 25;
    if (hasDescription) gbpPoints += 25;
    if (hasCategory) gbpPoints += 25;
    const gbpCompleteness = gbpPoints;

    // 2. NAP Consistency Score across major directories
    const directories = ["Google Maps", "Yelp", "Bing Maps", "Apple Maps", "Foursquare"];
    const citations: DirectoryCitation[] = directories.map((dir, idx) => {
      // Simulate NAP matching status based on brand name characters
      const statusSeed = (seed + idx) % 5;
      let status: "MATCHED" | "MISMATCHED" | "MISSING" = "MATCHED";
      let details = "Name, Address, and Phone match perfectly.";
      
      if (statusSeed === 1) {
        status = "MISMATCHED";
        details = "Phone number mismatch detected (old format vs new format).";
      } else if (statusSeed === 2) {
        status = "MISSING";
        details = "No verified profile found in this directory.";
      }
      
      return {
        directory: dir,
        napStatus: status,
        details
      };
    });

    const matchedCount = citations.filter(c => c.napStatus === "MATCHED").length;
    const napConsistency = Math.round((matchedCount / citations.length) * 100);

    // 3. Overall Local SEO score (50% GBP, 50% NAP Consistency)
    const score = Math.round((gbpCompleteness * 0.5) + (napConsistency * 0.5));
    
    // Dynamic confidence score calculation
    // Base 40, +30 if location is configured, +30 if data is complete (matched > 3)
    let confidence = 40;
    if (location) confidence += 30;
    if (matchedCount >= 3) confidence += 30;

    const positives: string[] = [];
    const negatives: string[] = [];
    const opportunities: string[] = [];

    if (gbpCompleteness >= 75) {
      positives.push("Google Business Profile is well-optimized with active categories and descriptions.");
    } else {
      negatives.push("Google Business Profile is missing critical elements like business hours or photos.");
      opportunities.push("Fill out Google Business Profile hours and upload at least 5 high-resolution photos.");
    }

    if (napConsistency >= 80) {
      positives.push(`Excellent NAP consistency of ${napConsistency}% across top local citation networks.`);
    } else {
      negatives.push(`Critical NAP discrepancies detected on Yelp or Apple Maps, reducing local crawl trust.`);
      opportunities.push("Standardize phone numbers and addresses across Foursquare, Yelp, and Apple Maps.");
    }

    return {
      score,
      confidence,
      trend: score >= 75 ? "Improving" : "Stable",
      benchmark: 75,
      gbpCompleteness,
      napConsistency,
      localVisibilityTrend: "Stable local search dominance",
      citations,
      explainability: {
        positives,
        negatives,
        opportunities
      }
    };
  }
}
