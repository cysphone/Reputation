import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma/client";
import { UnifiedAIService } from "@/lib/ai";

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { query, workspaceId } = await req.json();
    if (!query || !workspaceId) {
      return NextResponse.json({ error: "Query and Workspace ID are required" }, { status: 400 });
    }

    // 1. Fetch workspace metrics and competitor profiles
    const workspace = await prisma.workspace.findUnique({
      where: { id: workspaceId },
      include: {
        scoreHistory: { orderBy: { createdAt: 'desc' }, take: 1 },
        competitors: { include: { metrics: { orderBy: { createdAt: 'desc' }, take: 1 } } }
      }
    });

    if (!workspace) {
      return NextResponse.json({ error: "Workspace not found" }, { status: 44 });
    }

    const latestHistory = workspace.scoreHistory[0];
    const details = latestHistory?.details as any || {};

    const overallScore = latestHistory?.overallScore || 0;
    const digitalTrust = details.digitalTrustScore || 0;
    const seoScore = latestHistory?.seoScore || 0;
    const aiScore = latestHistory?.aiScore || 0;
    const geoScore = latestHistory?.geoScore || 0;
    const reviewsScore = latestHistory?.reviewsScore || 0;
    const socialScore = latestHistory?.socialScore || 0;
    const mentionsScore = latestHistory?.mentionsScore || 0;
    const riskScore = latestHistory?.riskScore || 0;

    // 2. Prepare competitors text
    const competitorListText = workspace.competitors.map(c => {
      const m = c.metrics[0];
      const score = m ? Math.round((m.seoAuthority + m.aiVisibility + m.geoScore) / 3) : 50;
      return `- Competitor "${c.name}" (website: ${c.websiteUrl || "N/A"}): Overall Score approx ${score}/100 (SEO ${m?.seoAuthority || 0}, AI ${m?.aiVisibility || 0}, GEO ${m?.geoScore || 0})`;
    }).join("\n");

    // 3. System context prompt
    const systemPrompt = `You are the BrandScope AI Copilot, a conversational intelligence expert for a Bloomberg-style Brand Reputation and AI search dashboard.
    You answer questions from executives about their brand metrics.
    
    Here is the live data for the brand "${workspace.name}" (Industry: ${workspace.industry || "General"}):
    - Overall Reputation Score: ${overallScore}/100
    - Digital Trust Score: ${digitalTrust}/100
    - SEO Intelligence: ${seoScore}/100
    - AI Visibility Score: ${aiScore}/100
    - GEO/AEO Readiness: ${geoScore}/100
    - Review Intelligence: ${reviewsScore}/100
    - Social Authority: ${socialScore}/100
    - Brand Mentions: ${mentionsScore}/100
    - Risk Signal Score: ${riskScore}/100 (where 0 is lowest risk, 100 is critical risk)
    
    Competitors registered in this workspace:
    ${competitorListText || "No competitors registered."}
    
    CRITICAL RULES:
    1. NEVER answer generically. Always quote the specific metrics of ${workspace.name} or its competitors.
    2. Focus on actionable insights to close gaps (e.g. if AI Visibility is low, mention structured schema, citation rates, or competitor benchmarks).
    3. Keep responses concise and highly professional (under 4 sentences). Do not include markdown code block syntax.`;

    const ai = new UnifiedAIService();
    const reply = await ai.generateContent({
      prompt: query,
      systemInstruction: systemPrompt,
      maxTokens: 150 // Keep response compact and cheap
    });

    return NextResponse.json({ reply });
  } catch (error: any) {
    console.error("Copilot error:", error);
    return NextResponse.json({ error: error.message || "Failed to process Copilot query" }, { status: 500 });
  }
}
