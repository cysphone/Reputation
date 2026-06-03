import * as dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import prisma from "./prisma/client";
import { SeoIntelligenceService } from "../services/SeoIntelligenceService";
import { AiIntelligenceService } from "../services/AiIntelligenceService";
import { GeoIntelligenceService } from "../services/GeoIntelligenceService";
import { ReviewsTrustService } from "../services/ReviewsTrustService";
import { BrandMentionsService } from "../services/BrandMentionsService";
import { RiskIntelligenceService } from "../services/RiskIntelligenceService";
import { SocialAuthorityService } from "../services/SocialAuthorityService";
import { ReputationScoreService } from "../services/ReputationScoreService";

async function testV3Engine() {
  console.log("=== Testing Reputation Engine V3 Services ===");
  const brandName = "GoogleTest";
  const domain = "google.com";
  const industry = "SaaS";
  
  // Create temporary workspace to respect foreign key constraint
  let workspace;
  try {
    workspace = await prisma.workspace.create({
      data: {
        name: brandName,
        websiteUrl: domain,
        industry: industry
      }
    });
  } catch (err) {
    console.error("Failed to create temporary workspace in Postgres:", err);
    return;
  }

  const workspaceId = workspace.id;
  console.log(`Created temporary workspace: ${workspaceId}`);
  
  const seoService = new SeoIntelligenceService(workspaceId);
  const aiService = new AiIntelligenceService(workspaceId);
  const geoService = new GeoIntelligenceService(workspaceId);
  const reviewsService = new ReviewsTrustService(workspaceId);
  const socialService = new SocialAuthorityService();
  const mentionsService = new BrandMentionsService(workspaceId);
  const riskService = new RiskIntelligenceService(workspaceId);
  const scoreService = new ReputationScoreService(workspaceId);

  try {
    // 1. Test SEO V3
    console.log("\n1. Running SEO V3 Audit...");
    const seoRes = await seoService.runSeoAudit(domain, industry);
    console.log("SEO Score:", seoRes.score);
    console.log("SEO Confidence:", seoRes.confidence);
    console.log("SEO Raw Signals:", seoRes.rawSignals);

    // 2. Test AI V3
    console.log("\n2. Running AI Visibility V3 Audit...");
    const aiRes = await aiService.runAiAudit(brandName, industry);
    console.log("AI Score:", aiRes.score);
    console.log("AI Confidence:", aiRes.confidence);
    console.log("AI Mentions Count:", aiRes.mentionFrequencyScore);

    // 3. Test GEO V3
    console.log("\n3. Running GEO V3 Audit...");
    const geoRes = await geoService.runGeoAudit(domain, industry);
    console.log("GEO Score:", geoRes.score);
    console.log("GEO Confidence:", geoRes.confidence);

    // 4. Test Reviews V3
    console.log("\n4. Running Reviews V3 Audit...");
    const reviewsRes = await reviewsService.runReviewsAudit(brandName, industry);
    console.log("Reviews Score:", reviewsRes.score);
    console.log("Reviews Confidence:", reviewsRes.confidence);
    console.log("Reviews Rating:", reviewsRes.avgRating);
    console.log("Reviews Volume:", reviewsRes.totalVolume);

    // 5. Test Social V3
    console.log("\n5. Running Social V3 Score Calculation...");
    const socialRes = socialService.calculateV3SocialScore([
      { id: "p1", platform: "LINKEDIN", isVerified: true, snapshots: [{ followers: 12000, posts: 50, engagementRate: 2.5 }] }
    ]);
    console.log("Social Score:", socialRes.score);
    console.log("Social Confidence:", socialRes.confidence);

    // 6. Test Mentions V3
    console.log("\n6. Running Mentions V3 Audit...");
    const mentionsRes = await mentionsService.runMentionsAudit(brandName, industry);
    console.log("Mentions Score:", mentionsRes.score);
    console.log("Mentions Confidence:", mentionsRes.confidence);
    console.log("Mentions Growth:", mentionsRes.mentionGrowth);

    // 7. Test Risk V3
    console.log("\n7. Running Risk V3 Audit...");
    const riskRes = await riskService.runRiskAudit(brandName, {
      seoScore: seoRes.score,
      aiScore: aiRes.score,
      geoScore: geoRes.score,
      reviewsScore: reviewsRes.score,
      socialScore: socialRes.score,
      mentionsScore: mentionsRes.score
    });
    console.log("Risk Score:", riskRes.score);
    console.log("Risk Confidence:", riskRes.confidence);
    console.log("Risk Level:", riskRes.riskLevel);

    // 8. Test Overall calculations and storing
    console.log("\n8. Storing V3 overall score and details in DB...");
    const record = await scoreService.calculateAndStoreScore({
      seo: seoRes,
      ai: aiRes,
      geo: geoRes,
      reviews: reviewsRes,
      social: socialRes,
      mentions: mentionsRes,
      risk: riskRes
    });
    console.log("Stored record ID:", record.id);
    console.log("Stored V3 Details overallTrend:", (record.details as any)?.overallTrend);
    console.log("Stored V3 Details explainability summary:", (record.details as any)?.explainability?.summary);
    
    console.log("\n=== SUCCESS: All V3 scoring modules and storing logic ran correctly ===");
  } catch (err) {
    console.error("\n=== ERROR: V3 Scoring module failed ===", err);
  } finally {
    // Delete temporary workspace
    console.log(`\nDeleting temporary workspace: ${workspaceId}`);
    try {
      await prisma.workspace.delete({ where: { id: workspaceId } });
      console.log("Temporary workspace deleted.");
    } catch (cleanupErr) {
      console.error("Cleanup failed:", cleanupErr);
    }
  }
}

testV3Engine();
