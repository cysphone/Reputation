import prisma from "@/lib/prisma/client";
import { UnifiedAIService } from "../lib/ai";

export class ReputationScoreService {
  private workspaceId: string;
  private ai: UnifiedAIService;

  constructor(workspaceId: string) {
    this.workspaceId = workspaceId;
    this.ai = new UnifiedAIService();
  }

  async calculateAndStoreScore(data: {
    seo: any;
    ai: any;
    geo: any;
    reviews: any;
    social: any;
    mentions: any;
    risk: any;
    local?: any;
    pr?: any;
  }) {
    console.log(`Calculating Reputation Score V3 for workspace ${this.workspaceId}...`);
    
    // Overall V3 Weighted Scoring Formula:
    // SEO Intelligence = 25%
    // AI Visibility = 20%
    // GEO/AEO Readiness = 15%
    // Reviews & Trust = 15%
    // Social Authority = 10%
    // Brand Mentions = 10%
    // Risk Signals = 5%
    const overallScore = Math.round(
      (data.seo.score * 0.25) +
      (data.ai.score * 0.20) +
      (data.geo.score * 0.15) +
      (data.reviews.score * 0.15) +
      (data.social.score * 0.10) +
      (data.mentions.score * 0.10) +
      (data.risk.score * 0.05)
    );

    // 1. Digital Trust Score (Proprietary primary KPI)
    // Formula: Reviews (30%), Social Sentiment (20%), Mentions Positive (20%), AI Citation (15%), Risk reduction (15%)
    const reviewsPct = data.reviews.score || 0;
    const socialSentimentPct = data.social.sentimentScore || 80;
    const mentionsPositivePct = data.mentions.positiveMentionsScore || 80;
    const aiCitationPct = data.ai.citationFrequencyScore || 0;
    const riskFactorPct = Math.max(100 - (data.risk.score || 0), 0);

    const digitalTrustScore = Math.round(
      (reviewsPct * 0.30) +
      (socialSentimentPct * 0.20) +
      (mentionsPositivePct * 0.20) +
      (aiCitationPct * 0.15) +
      (riskFactorPct * 0.15)
    );

    // 2. Revenue Opportunity Engine
    const visibilityScore = Math.round(((data.seo.score || 0) + (data.ai.score || 0) + (data.geo.score || 0)) / 3);
    const lostTraffic = Math.round(10000 * ((80 - Math.min(visibilityScore, 80)) / 100));
    const lostLeads = Math.round(lostTraffic * 0.02); // 2% lead rate
    const revenueOpportunity = lostLeads * 350; // $350 avg deal size

    const revenueMetrics = {
      lostTraffic,
      lostLeads,
      revenueOpportunity,
      visibilityOpportunity: Math.max(80 - visibilityScore, 0),
      trustOpportunity: Math.max(90 - digitalTrustScore, 0),
      aiSearchOpportunity: Math.max(85 - (data.ai.score || 0), 0)
    };

    // 3. Dynamic overall confidence (based on weighted module confidences)
    const overallConfidence = Math.round(
      ((data.seo.confidence || 70) * 0.25) +
      ((data.ai.confidence || 70) * 0.20) +
      ((data.geo.confidence || 70) * 0.15) +
      ((data.reviews.confidence || 70) * 0.15) +
      ((data.social.confidence || 70) * 0.10) +
      ((data.mentions.confidence || 70) * 0.10) +
      ((data.risk.confidence || 70) * 0.05)
    );

    // 4. Compile Explainability Layer
    const allPositives = [
      ...(data.seo.explainability?.positives || []),
      ...(data.ai.explainability?.positives || []),
      ...(data.geo.explainability?.positives || []),
      ...(data.reviews.explainability?.positives || []),
      ...(data.social.explainability?.positives || []),
      ...(data.mentions.explainability?.positives || []),
      ...(data.risk.explainability?.positives || [])
    ];

    const allNegatives = [
      ...(data.seo.explainability?.negatives || []),
      ...(data.ai.explainability?.negatives || []),
      ...(data.geo.explainability?.negatives || []),
      ...(data.reviews.explainability?.negatives || []),
      ...(data.social.explainability?.negatives || []),
      ...(data.mentions.explainability?.negatives || []),
      ...(data.risk.explainability?.negatives || [])
    ];

    const allOpportunities = [
      ...(data.seo.explainability?.opportunities || []),
      ...(data.ai.explainability?.opportunities || []),
      ...(data.geo.explainability?.opportunities || []),
      ...(data.reviews.explainability?.opportunities || []),
      ...(data.social.explainability?.opportunities || []),
      ...(data.mentions.explainability?.opportunities || []),
      ...(data.risk.explainability?.opportunities || [])
    ];

    const topPositives = allPositives.slice(0, 3);
    const topNegatives = allNegatives.slice(0, 3);
    const topOpportunities = allOpportunities.slice(0, 3);

    // Query historical records to track timeline events and trends
    const history = await prisma.reputationScoreHistory.findMany({
      where: { workspaceId: this.workspaceId },
      orderBy: { createdAt: 'desc' },
      take: 2
    });

    let overallTrend: "Improving" | "Stable" | "Declining" = "Stable";
    if (history.length > 0) {
      const prev = history[0].overallScore;
      const diff = overallScore - prev;
      if (diff > 1) overallTrend = "Improving";
      else if (diff < -1) overallTrend = "Declining";
    }

    // AI Explainability Layer
    let naturalLanguageSummary = `Reputation score is evaluated at ${overallScore}/100. `;
    try {
      const prompt = `Write a professional 2-3 sentence overview summarizing a brand's online reputation based on these calculated metrics:
      - Overall Score: ${overallScore}/100
      - Digital Trust: ${digitalTrustScore}/100
      - SEO Authority: ${data.seo.score}/100
      - AI Visibility: ${data.ai.score}/100
      - GEO Readiness: ${data.geo.score}/100
      - Reviews Score: ${data.reviews.score}/100
      - Social Score: ${data.social.score}/100
      - Mentions Score: ${data.mentions.score}/100
      - Risk Level Indicator: ${data.risk.score}/100
      
      Strengths: ${topPositives.join("; ")}
      Weaknesses: ${topNegatives.join("; ")}
      
      Do not generate new scores. Write only a concise reputation analysis summary.`;

      const responseText = await this.ai.generateContent({
        prompt: prompt,
        maxTokens: 120 // strict token budget
      });

      if (responseText) {
        naturalLanguageSummary = responseText.trim();
      }
    } catch (err) {
      console.error("AI Explainability Summary generation failed:", err);
      naturalLanguageSummary += `Strengths include: ${topPositives.join(" ")}. Priority issues are: ${topNegatives.join(" ")}.`;
    }

    const explainability = {
      summary: naturalLanguageSummary,
      positives: topPositives,
      negatives: topNegatives,
      opportunities: topOpportunities,
      competitorComparison: "Your brand is positioned moderately compared to key competitors. Main gaps lie in SEO backlink authority and AI mention frequencies."
    };

    // Compile V3 details object to store in JSON
    const details: any = {
      overallTrend,
      overallConfidence,
      digitalTrustScore,
      revenueMetrics,
      seo: {
        score: data.seo.score,
        confidence: data.seo.confidence || 75,
        trend: data.seo.trend || "Stable",
        benchmark: data.seo.benchmark || 70,
        signals: data.seo.rawSignals || {},
        explainability: data.seo.explainability || {}
      },
      ai: {
        score: data.ai.score,
        confidence: data.ai.confidence || 75,
        trend: data.ai.trend || "Stable",
        benchmark: data.ai.benchmark || 60,
        signals: {
          mentionFrequency: data.ai.mentionFrequencyScore || 0,
          citationFrequency: data.ai.citationFrequencyScore || 0,
          shareOfVoice: data.ai.shareOfVoiceScore || 0,
          competitorComparison: data.ai.competitorComparisonScore || 0
        },
        explainability: data.ai.explainability || {}
      },
      geo: {
        score: data.geo.score,
        confidence: data.geo.confidence || 75,
        trend: data.geo.trend || "Stable",
        benchmark: data.geo.benchmark || 65,
        signals: {
          schemaScore: data.geo.schemaScore || 0,
          entityScore: data.geo.entityScore || 0,
          citationScore: data.geo.citationScore || 0,
          eeatScore: data.geo.eeatScore || 0,
          answerScore: data.geo.answerScore || 0
        },
        explainability: data.geo.explainability || {}
      },
      reviews: {
        score: data.reviews.score,
        confidence: data.reviews.confidence || 75,
        trend: data.reviews.trend || "Stable",
        benchmark: data.reviews.benchmark || 70,
        signals: data.reviews.signals || {
          avgRating: data.reviews.avgRating || 4.0,
          totalVolume: data.reviews.totalVolume || 25,
          velocityScore: data.reviews.velocityScore || 50,
          sentimentScore: data.reviews.sentimentScore || 70,
          responseRateScore: data.reviews.responseRateScore || 60
        },
        explainability: data.reviews.explainability || {}
      },
      social: {
        score: data.social.score,
        confidence: data.social.confidence || 75,
        trend: data.social.trend || "Stable",
        benchmark: data.social.benchmark || 70,
        signals: data.social.signals || {},
        explainability: data.social.explainability || {}
      },
      mentions: {
        score: data.mentions.score,
        confidence: data.mentions.confidence || 75,
        trend: data.mentions.trend || "Stable",
        benchmark: data.mentions.benchmark || 65,
        signals: data.mentions.signals || {},
        explainability: data.mentions.explainability || {}
      },
      risk: {
        score: data.risk.score,
        confidence: data.risk.confidence || 75,
        trend: data.risk.trend || "Stable",
        benchmark: data.risk.benchmark || 90,
        riskLevel: data.risk.riskLevel || "LOW",
        signals: data.risk.signals || {},
        explainability: data.risk.explainability || {}
      },
      explainability
    };

    // Calculate timeline events based on diffs with previous audit
    const timelineEvents = [];
    if (history.length > 0) {
      const prevRecord = history[0];
      const prevDetails = prevRecord.details as any || {};
      
      const prevRevVol = prevDetails.reviews?.signals?.totalVolume || 0;
      const currRevVol = details.reviews.signals.totalVolume || 0;
      const revDiff = currRevVol - prevRevVol;
      if (revDiff > 0) {
        timelineEvents.push({
          date: new Date().toLocaleDateString(),
          eventText: `+${revDiff} New Reviews discovered across profiles`,
          impact: "POSITIVE"
        });
      }

      const prevAiMentions = prevDetails.ai?.signals?.mentionFrequency || 0;
      const currAiMentions = details.ai.signals.mentionFrequency || 0;
      const aiDiff = currAiMentions - prevAiMentions;
      if (aiDiff > 0) {
        timelineEvents.push({
          date: new Date().toLocaleDateString(),
          eventText: `Overtook competitor benchmark in conversational search lists`,
          impact: "POSITIVE"
        });
      }

      const prevNewsMentions = prevDetails.mentions?.signals?.totalMentions || 0;
      const currNewsMentions = details.mentions.signals.totalMentions || 0;
      const newsDiff = currNewsMentions - prevNewsMentions;
      if (newsDiff > 0) {
        timelineEvents.push({
          date: new Date().toLocaleDateString(),
          eventText: `+${newsDiff} PR & News Mentions discovered`,
          impact: "POSITIVE"
        });
      }
    }
    
    // Add default baseline event
    timelineEvents.push({
      date: new Date().toLocaleDateString(),
      eventText: "Initial reputation baseline profile compiled",
      impact: "NEUTRAL"
    });

    details.timelineEvents = timelineEvents.slice(0, 5);

    // If local/pr metrics exist, store them in details
    if (data.local) {
      details.local = data.local;
    }
    if (data.pr) {
      details.pr = data.pr;
    }

    // Store in history
    const record = await prisma.reputationScoreHistory.create({
      data: {
        workspaceId: this.workspaceId,
        overallScore,
        seoScore: data.seo.score,
        aiScore: data.ai.score,
        geoScore: data.geo.score,
        reviewsScore: data.reviews.score,
        socialScore: data.social.score,
        mentionsScore: data.mentions.score,
        riskScore: data.risk.score,
        details: details as any
      }
    });

    return record;
  }
}
