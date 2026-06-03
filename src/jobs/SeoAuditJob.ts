import { SeoIntelligenceService } from "@/services/SeoIntelligenceService";
import prisma from "@/lib/prisma/client";

/**
 * Queue-ready Job Handler
 * This is designed to be easily moved into an Inngest or Upstash QStash worker.
 */
export const runBackgroundSeoAudit = async (workspaceId: string, domain: string) => {
  try {
    const workspace = await prisma.workspace.findUnique({
      where: { id: workspaceId },
      select: { industry: true }
    });
    const service = new SeoIntelligenceService(workspaceId);
    
    // Perform long-running audit (e.g. hitting SerpAPI)
    const result = await service.runSeoAudit(domain, workspace?.industry || "SaaS");
    
    // Trigger notification or real-time event via Pusher/Sockets here
    console.log(`[JOB SUCCESS] SEO Audit completed for workspace ${workspaceId}`);
    
    return result;
  } catch (error) {
    console.error(`[JOB FAILED] SEO Audit failed for workspace ${workspaceId}`, error);
    throw error;
  }
};
