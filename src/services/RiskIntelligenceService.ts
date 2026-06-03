export interface RiskFactor {
  name: string;
  detected: boolean;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  description: string;
}

export class RiskIntelligenceService {
  private workspaceId: string;

  constructor(workspaceId: string) {
    this.workspaceId = workspaceId;
  }

  async runRiskAudit(brandName: string, inputs: {
    seoScore: number;
    aiScore: number;
    geoScore: number;
    reviewsScore: number;
    socialScore: number;
    mentionsScore: number;
  }): Promise<{
    score: number;
    confidence: number;
    riskLevel: "LOW" | "MODERATE" | "HIGH" | "CRITICAL";
    riskFactors: RiskFactor[];
    explainability: {
      positives: string[];
      negatives: string[];
      opportunities: string[];
    };
  }> {
    console.log(`Running Risk Audit for ${brandName}...`);
    
    const riskFactors: RiskFactor[] = [];
    
    // 1. Negative Reviews Risk
    const hasNegativeReviews = inputs.reviewsScore < 70;
    riskFactors.push({
      name: "Negative Review Velocity",
      detected: hasNegativeReviews,
      severity: inputs.reviewsScore < 50 ? "CRITICAL" : "MEDIUM",
      description: hasNegativeReviews 
        ? "We detected a concentration of negative user feedback on main review channels." 
        : "No significant negative review concentration detected."
    });

    // 2. SEO Visibility Drop Risk
    const hasSeoDrop = inputs.seoScore < 60;
    riskFactors.push({
      name: "SEO Visibility Drop",
      detected: hasSeoDrop,
      severity: "MEDIUM",
      description: hasSeoDrop
        ? "Low organic authority search listings indicate potential ranking drops."
        : "Organic search visibility is stable."
    });

    // 3. AI Visibility Drop Risk
    const hasAiDrop = inputs.aiScore < 50;
    riskFactors.push({
      name: "AI Recommendation Exclusion",
      detected: hasAiDrop,
      severity: "HIGH",
      description: hasAiDrop
        ? "The brand is frequently omitted or excluded in search engine AI overviews."
        : "Active visibility and citations detected in AI responses."
    });

    // 4. Social Backlash Risk
    const hasSocialBacklash = inputs.socialScore < 60;
    riskFactors.push({
      name: "Social Media Backlash",
      detected: hasSocialBacklash,
      severity: "HIGH",
      description: hasSocialBacklash
        ? "Aggregated sentiment indicators on social profiles have dropped below standard thresholds."
        : "Social sentiment is steady with low backlash indicators."
    });

    // 5. Brand Attacks / Negative News
    const isVulnerable = inputs.mentionsScore < 65;
    riskFactors.push({
      name: "Negative Media Coverage",
      detected: isVulnerable,
      severity: "MEDIUM",
      description: isVulnerable
        ? "Discussions on forums and news sources contain controversy keywords."
        : "Media mentions are highly positive and standard."
    });

    // Compute Risk Score: 100 is best (zero risk), 0 is worst (critical risk)
    let penalty = 0;
    riskFactors.forEach(factor => {
      if (factor.detected) {
        if (factor.severity === "CRITICAL") penalty += 30;
        else if (factor.severity === "HIGH") penalty += 20;
        else if (factor.severity === "MEDIUM") penalty += 10;
        else penalty += 5;
      }
    });

    const score = Math.max(100 - penalty, 10);
    
    let riskLevel: "LOW" | "MODERATE" | "HIGH" | "CRITICAL" = "LOW";
    if (score < 30) riskLevel = "CRITICAL";
    else if (score < 60) riskLevel = "HIGH";
    else if (score < 90) riskLevel = "MODERATE";

    // Confidence
    const confidence = 95; // Since risk factors are aggregated programmatically from active scores

    // Explainability
    const positives: string[] = [];
    const negatives: string[] = [];
    const opportunities: string[] = [];

    const activeFactors = riskFactors.filter(f => f.detected);

    if (activeFactors.length === 0) {
      positives.push("No severe active risk triggers detected; brand operates in a clean space.");
    } else {
      activeFactors.forEach(factor => {
        negatives.push(`Active Risk: ${factor.name} - ${factor.description} (Severity: ${factor.severity})`);
      });
      opportunities.push("Conduct a proactive PR campaign and address negative sentiment to clear active risk triggers.");
    }

    if (score >= 90) {
      positives.push(`Clean brand footprint. Score is in the Low Risk category (${score}/100).`);
    } else {
      opportunities.push("Configure real-time Google Alerts and social listeners to intercept criticisms early.");
    }

    return {
      score,
      confidence,
      riskLevel,
      riskFactors,
      explainability: {
        positives,
        negatives,
        opportunities
      }
    };
  }
}
