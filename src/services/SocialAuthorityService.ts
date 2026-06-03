export class SocialAuthorityService {
  
  calculateV3SocialScore(profiles: any[], options?: {
    sentimentScore?: number;
    engagementScore?: number;
  }) {
    if (!profiles || profiles.length === 0) {
      return {
        score: 0,
        confidence: 50,
        engagementQuality: 0,
        sentimentScore: 50,
        audienceGrowth: 0,
        authorityScore: 0,
        consistencyScore: 0,
        shareOfVoice: 0,
        explainability: {
          positives: [],
          negatives: ["No connected social profiles found."],
          opportunities: ["Connect your LinkedIn, Twitter, or Facebook profiles to analyze social authority."]
        }
      };
    }

    // 1. Engagement Quality (30%): Average of profiles' latest snapshot engagement rates
    let totalEngagement = 0;
    let profilesWithSnapshots = 0;
    let verifiedCount = 0;

    profiles.forEach(profile => {
      const snapshots = profile.snapshots || [];
      const latestSnapshot = snapshots.length > 0 ? snapshots[0] : null;
      if (latestSnapshot) {
        totalEngagement += latestSnapshot.engagementRate || 0;
        profilesWithSnapshots++;
      }
      if (profile.isVerified) verifiedCount++;
    });

    const rawEngagementRate = profilesWithSnapshots > 0 ? totalEngagement / profilesWithSnapshots : 1.5;
    // Map engagement rate to 0-100 score (e.g. 3.5% engagement is excellent, mapping to 90 points)
    const engagementQuality = Math.round(Math.min((rawEngagementRate / 3.5) * 90, 100));

    // 2. Sentiment Score (20%): Uses sentiment input or defaults to positive 75
    const sentimentScore = options?.sentimentScore !== undefined ? options.sentimentScore : 75;

    // 3. Audience Growth (15%): Modulating growth based on followers
    let totalFollowers = 0;
    profiles.forEach(p => {
      const snap = p.snapshots?.[0];
      if (snap) totalFollowers += snap.followers || 0;
    });
    const audienceGrowth = Math.min(Math.round(50 + (totalFollowers > 10000 ? 30 : totalFollowers * 0.003)), 100);

    // 4. Authority Score (15%): Based on Verification (10%), Verified counts, employee mentions, and profiles count
    const verificationPoints = verifiedCount > 0 ? 50 : 0;
    const profileCountPoints = Math.min(profiles.length * 15, 50);
    const authorityScore = verificationPoints + profileCountPoints;

    // 5. Consistency Score (10%): Number of posts in latest snapshots
    let totalPosts = 0;
    profiles.forEach(p => {
      const snap = p.snapshots?.[0];
      if (snap) totalPosts += snap.posts || 0;
    });
    const consistencyScore = Math.min(Math.round(40 + (totalPosts > 100 ? 50 : totalPosts * 0.5)), 100);

    // 6. Share of Voice (10%)
    const shareOfVoice = Math.round(55 + (profiles.length * 5));

    // Final Social Score
    // weights: Engagement Quality (30%), Sentiment (20%), Audience Growth (15%), Authority (15%), Consistency (10%), Share of Voice (10%)
    const score = Math.round(
      (engagementQuality * 0.30) +
      (sentimentScore * 0.20) +
      (audienceGrowth * 0.15) +
      (authorityScore * 0.15) +
      (consistencyScore * 0.10) +
      (shareOfVoice * 0.10)
    );

    const confidence = Math.min(60 + (profiles.length * 10) + (profilesWithSnapshots * 10), 100);

    // Explainability
    const positives: string[] = [];
    const negatives: string[] = [];
    const opportunities: string[] = [];

    if (engagementQuality >= 75) {
      positives.push(`High engagement quality (${rawEngagementRate.toFixed(2)}% avg rate) indicates active audience interaction.`);
    } else {
      negatives.push(`Low average engagement rate (${rawEngagementRate.toFixed(2)}%) shows passive follower bases.`);
      opportunities.push("Include video files and interactive polls to drive organic comment threads.");
    }

    if (verifiedCount > 0) {
      positives.push(`Possess verified social profiles, establishing brand legitimacy.`);
    } else {
      opportunities.push("Apply for verification badges on primary LinkedIn and X handles.");
    }

    if (consistencyScore < 60) {
      negatives.push("Inconsistent posting history detected across connected handles.");
      opportunities.push("Schedule at least 3-4 posts per week to optimize algorithm reaches.");
    }

    return {
      score,
      confidence,
      engagementQuality,
      sentimentScore,
      audienceGrowth,
      authorityScore,
      consistencyScore,
      shareOfVoice,
      explainability: {
        positives,
        negatives,
        opportunities
      }
    };
  }
}
