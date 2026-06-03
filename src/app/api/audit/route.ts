import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma/client";
import { BrandIntelligenceService } from "@/services/BrandIntelligenceService";
import { GbpDiscoveryService } from "@/services/GbpDiscoveryService";
import { SocialDiscoveryService } from "@/services/SocialDiscoveryService";
import { SeoIntelligenceService } from "@/services/SeoIntelligenceService";
import { AiIntelligenceService } from "@/services/AiIntelligenceService";
import { GeoIntelligenceService } from "@/services/GeoIntelligenceService";
import { ReviewsTrustService } from "@/services/ReviewsTrustService";
import { BrandMentionsService } from "@/services/BrandMentionsService";
import { RiskIntelligenceService } from "@/services/RiskIntelligenceService";
import { ReputationScoreService } from "@/services/ReputationScoreService";
import { RecommendationService } from "@/services/RecommendationService";
import { CompetitorService } from "@/services/CompetitorService";
import { LocalSeoService } from "@/services/LocalSeoService";
import { PrIntelligenceService } from "@/services/PrIntelligenceService";

export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const workspaceId = searchParams.get("workspaceId");
    
    if (!workspaceId) {
      return NextResponse.json({ error: "Workspace ID is required" }, { status: 400 });
    }

    const workspace = await prisma.workspace.findUnique({
      where: { id: workspaceId }
    });

    if (!workspace) {
      return NextResponse.json({ error: "Workspace not found" }, { status: 44 });
    }

    const name = workspace.name;
    const websiteUrl = workspace.websiteUrl || "";

    // 1. Initialize deterministic Brand Intelligence crawl (Source of Truth)
    const brandIntelService = new BrandIntelligenceService();
    const brandIntel = await brandIntelService.gatherBrandIntelligence(websiteUrl || name);

    // 2. Discover Google Business Profile using Contact details (Address, Phone, Name)
    const gbpService = new GbpDiscoveryService();
    const gbpVerification = await gbpService.discoverAndVerifyGbp({
      brandName: brandIntel.brandName,
      phone: brandIntel.phone,
      address: brandIntel.address,
      website: websiteUrl
    });

    // 3. Discover social profiles based on parsed links
    const socialDiscovery = new SocialDiscoveryService(workspaceId);
    const savedProfiles = await socialDiscovery.discoverProfiles(
      brandIntel.brandName,
      websiteUrl,
      brandIntel.socialLinks
    );

    // 4. Run SEO audit (Technical sitemaps, Content headings, and Authority backlinks)
    const seoService = new SeoIntelligenceService(workspaceId);
    const seoV3 = await seoService.runSeoAudit(websiteUrl || name, workspace.industry, {
      hasRobotsTxt: brandIntel.hasRobotsTxt,
      hasSitemapXml: brandIntel.hasSitemapXml,
      hasHttps: brandIntel.hasHttps,
      hasSchema: brandIntel.hasSchema,
      brandName: brandIntel.brandName,
      valueProposition: brandIntel.valueProposition
    });

    // 5. Run AI Visibility Simulator using dynamically compiled prompt library
    const aiService = new AiIntelligenceService(workspaceId);
    const aiV3 = await aiService.runAiAudit(brandIntel.brandName, workspace.industry, brandIntel.services);

    // 6. Review Intelligence (Google, Trustpilot, Capterra discovered first)
    const reviewsService = new ReviewsTrustService(workspaceId);
    const reviewsV3 = await reviewsService.runReviewsAudit(brandIntel.brandName, workspace.industry, brandIntel.socialLinks);

    // 7. Auto-discover competitors using classified Services & Keywords
    const compService = new CompetitorService(workspaceId);
    await compService.runCompetitorAudit(brandIntel.brandName, workspace.industry, brandIntel.services, brandIntel.keywords);

    // 8. Run PR, Local and Risk audits
    const geoService = new GeoIntelligenceService(workspaceId);
    const mentionsService = new BrandMentionsService(workspaceId);
    const riskService = new RiskIntelligenceService(workspaceId);
    const localSeoService = new LocalSeoService(workspaceId);
    const prIntelligenceService = new PrIntelligenceService(workspaceId);

    const geoV3 = await geoService.runGeoAudit(websiteUrl || name, workspace.industry);
    const mentionsV3 = await mentionsService.runMentionsAudit(brandIntel.brandName, workspace.industry);
    const localSeoV3 = await localSeoService.runLocalSeoAudit(brandIntel.brandName, websiteUrl || name, workspace.location);
    const prIntelligenceV3 = await prIntelligenceService.runPrAudit(brandIntel.brandName, workspace.industry);

    const riskV3 = await riskService.runRiskAudit(brandIntel.brandName, {
      seoScore: seoV3.score,
      aiScore: aiV3.score,
      geoScore: geoV3.score,
      reviewsScore: reviewsV3.score,
      socialScore: 80, // baseline
      mentionsScore: mentionsV3.score
    });

    // 9. Score Service aggregates and saves details JSON
    const scoreService = new ReputationScoreService(workspaceId);
    await scoreService.calculateAndStoreScore({
      seo: seoV3,
      ai: aiV3,
      geo: geoV3,
      reviews: reviewsV3,
      social: { score: 80, confidence: 90, sentimentScore: 85 }, // structured social
      mentions: mentionsV3,
      risk: riskV3,
      local: localSeoV3,
      pr: prIntelligenceV3
    });

    // 10. AI Recommendation layer compiled at the final step
    const recService = new RecommendationService(workspaceId);
    await recService.generateRecommendations(brandIntel.brandName, {
      seo: seoV3.score,
      ai: aiV3.score,
      geo: geoV3.score,
      reviews: reviewsV3.score,
      social: 80,
      mentions: mentionsV3.score,
      risk: riskV3.score
    });

    // Update the workspace details (e.g. name if customized by intelligence, location)
    await prisma.workspace.update({
      where: { id: workspaceId },
      data: {
        name: brandIntel.brandName,
        industry: brandIntel.industry
      }
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Auditing background API error:", error);
    return NextResponse.json({ error: error.message || "Failed to process background audit" }, { status: 500 });
  }
}
