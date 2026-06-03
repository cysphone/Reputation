"use server";

import { redirect } from "next/navigation";
import prisma from "@/lib/prisma/client";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { SeoIntelligenceService } from "@/services/SeoIntelligenceService";
import { AiIntelligenceService } from "@/services/AiIntelligenceService";
import { GeoIntelligenceService } from "@/services/GeoIntelligenceService";
import { CompetitorService } from "@/services/CompetitorService";
import { RecommendationService } from "@/services/RecommendationService";
import { ReputationScoreService } from "@/services/ReputationScoreService";
import { ReviewsTrustService } from "@/services/ReviewsTrustService";
import { BrandMentionsService } from "@/services/BrandMentionsService";
import { RiskIntelligenceService } from "@/services/RiskIntelligenceService";
import { SocialDiscoveryService } from "@/services/SocialDiscoveryService";
import { SocialMetricsService } from "@/services/SocialMetricsService";
import { SocialAuthorityService } from "@/services/SocialAuthorityService";
import { LocalSeoService } from "@/services/LocalSeoService";
import { PrIntelligenceService } from "@/services/PrIntelligenceService";

export async function createWorkspace(data: {
  businessName: string;
  websiteUrl: string;
  industry: string;
  competitors: string;
  location: string;
}) {
  try {
    const { userId } = await auth();

    if (!userId) {
      throw new Error("Unauthorized");
    }

  // 1. Verify user exists in our DB (synced via webhook)
  // If not, we might need to wait for webhook or create them inline
  let dbUser = await prisma.user.findUnique({
    where: { clerkId: userId }
  });

  if (!dbUser) {
    // Fallback if webhook hasn't fired yet
    dbUser = await prisma.user.create({
      data: {
        clerkId: userId,
        email: `pending-${userId}@webhook.com`, // Will be updated by webhook
      }
    });
  }

  // 2. Create the Workspace
  const workspace = await prisma.workspace.create({
    data: {
      name: data.businessName,
      websiteUrl: data.websiteUrl,
      industry: data.industry,
      location: data.location,
      members: {
        create: {
          userId: dbUser.id,
          role: "OWNER",
        }
      }
    }
  });

  // 3. Create competitors
  if (data.competitors) {
    const competitorList = data.competitors.split(",").map(c => c.trim()).filter(Boolean);
    await prisma.competitor.createMany({
      data: competitorList.map(name => ({
        name,
        websiteUrl: "", // Can be enriched later
        workspaceId: workspace.id,
      }))
    });
  }

    revalidatePath("/");
    // We cannot call redirect inside try/catch because redirect throws an error internally in Next.js
  } catch (error) {
    console.error("CREATE WORKSPACE ERROR:", error);
    throw new Error("Failed to create workspace");
  }
  
  redirect("/overview");
}

export async function analyzeBrand(formData: FormData) {
  const query = formData.get("query") as string;
  
  if (!query || query.trim() === "") {
    throw new Error("Query is required");
  }
  
  let workspaceId = "";
  
  try {
    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");
    
    let dbUser = await prisma.user.findUnique({
      where: { clerkId: userId }
    });

    if (!dbUser) {
      dbUser = await prisma.user.create({
        data: { clerkId: userId, email: `pending-${userId}@webhook.com` }
      });
    }
    
    // Determine if it's a URL or Brand Name roughly
    let websiteUrl = "";
    let name = query;
    if (query.includes(".") && !query.includes(" ")) {
      websiteUrl = query.startsWith("http") ? query : `https://${query}`;
    }
    
    // Create the Workspace
    const workspace = await prisma.workspace.create({
      data: {
        name,
        websiteUrl,
        members: {
          create: {
            userId: dbUser.id,
            role: "OWNER",
          }
        }
      }
    });
    
    workspaceId = workspace.id;
    
    // Auto-identify default competitor model to ensure competitor screen functions
    await prisma.competitor.create({
      data: {
        name: "Competitor A",
        websiteUrl: "",
        workspaceId
      }
    });
    
  } catch (error) {
    console.error("ANALYZE BRAND ERROR:", error);
    throw new Error("Failed to analyze brand");
  }
  
  revalidatePath("/");
  redirect(`/overview?workspace=${workspaceId}&audit=true`);
}
