import { SocialRepository } from "@/repositories/SocialRepository";

export class SocialScoreService {
  private repository: SocialRepository;

  constructor(workspaceId: string) {
    this.repository = new SocialRepository(workspaceId);
  }

  async calculateAndSaveScore(metrics: {
    engagementScore: number;
    sentimentScore: number;
    authorityScore: number;
    consistencyScore: number;
    growthScore: number;
    postingScore: number;
    competitiveScore: number;
  }) {
    // Social Reputation Score Formula
    // Engagement Score × 25%
    // Sentiment Score × 20%
    // Authority Score × 15%
    // Brand Consistency Score × 10%
    // Audience Growth Score × 10%
    // Posting Consistency Score × 10%
    // Competitive Position Score × 10%

    const overallScore = Math.round(
      metrics.engagementScore * 0.25 +
      metrics.sentimentScore * 0.20 +
      metrics.authorityScore * 0.15 +
      metrics.consistencyScore * 0.10 +
      metrics.growthScore * 0.10 +
      metrics.postingScore * 0.10 +
      metrics.competitiveScore * 0.10
    );

    return await this.repository.saveMetric({
      overallScore,
      ...metrics
    });
  }
}
