import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import prisma from "@/lib/prisma/client";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Swords, Trophy, Activity, Globe, ArrowUpRight, ArrowDownRight, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export default async function CompetitorsPage({ searchParams }: { searchParams: Promise<{ workspace?: string }> }) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const user = await prisma.user.findUnique({
    where: { clerkId: userId },
    include: { workspaces: { include: { workspace: true } } }
  });

  if (!user || user.workspaces.length === 0) redirect("/onboarding");

  const resolvedParams = await searchParams;
  const activeWorkspaceParam = resolvedParams?.workspace;
  let activeWorkspace = user.workspaces[0].workspace;
  
  if (activeWorkspaceParam) {
    const found = user.workspaces.find((w: any) =>
  w.workspace.id === activeWorkspaceParam
);
    if (found) activeWorkspace = found.workspace;
  }

  // Fetch Competitor data
  const competitors = await prisma.competitor.findMany({
    where: { workspaceId: activeWorkspace.id },
    include: {
      metrics: { orderBy: { createdAt: 'desc' }, take: 1 }
    }
  });

  // Fetch Brand metrics for comparison
  const latestHistory = await prisma.reputationScoreHistory.findFirst({
    where: { workspaceId: activeWorkspace.id },
    orderBy: { createdAt: 'desc' }
  });

  const details = latestHistory?.details as any || {};
  const brandSeo = latestHistory?.seoScore || 50;
  const brandAi = latestHistory?.aiScore || 50;
  const brandGeo = latestHistory?.geoScore || 50;
  const brandOverall = latestHistory?.overallScore || 50;

  // Extract base counts from brand signals for comparison
  const brandRefDomains = details.seo?.signals?.referringDomains || 150;
  const brandReviews = details.reviews?.signals?.totalVolume || 80;
  const brandAiCitations = Math.round((details.ai?.signals?.citationFrequency || 20) * 0.4);
  const brandMediaMentions = details.mentions?.signals?.totalMentions || 25;
  const brandEngagement = Math.round(details.social?.signals?.engagementQuality || 60);

  const hasCompetitors = competitors.length > 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-foreground flex items-center gap-2">
          <Swords className="h-6 w-6 text-primary" />
          Competitor Reverse Engineering
        </h2>
        <p className="text-xs text-muted-foreground mt-1">
          Perform delta gap audits and check exactly what metrics are needed to outrank and outshine direct brand rivals.
        </p>
      </div>

      {!hasCompetitors ? (
        <Card className="border-dashed border-2 bg-muted/20">
          <CardContent className="h-64 flex flex-col items-center justify-center text-center p-6">
            <h3 className="text-sm font-semibold mb-2 text-foreground">No Competitor Data Available</h3>
            <p className="text-xs text-muted-foreground max-w-md">
              We haven't gathered competitor intelligence for this brand yet. Try running an audit from the dashboard header.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          
          {/* Delta Gap List */}
          <div className="grid gap-6 md:grid-cols-2">
            {competitors.map((competitor) => {
              const metrics = competitor.metrics[0];
              if (!metrics) return null;

              // Reverse engineering estimations based on competitor metrics score
              const compRefDomains = Math.round(metrics.domainStrength * 8.5) + 80;
              const compReviews = Math.round(metrics.geoScore * 3.5) + 30;
              const compAiCitations = Math.round(metrics.aiVisibility * 0.4) + 5;
              const compMediaMentions = Math.round(metrics.seoAuthority * 0.3) + 12;
              const compEngagement = Math.round(metrics.geoScore * 0.8) + 10;

              // Compute deltas
              const refDomainsDelta = compRefDomains - brandRefDomains;
              const reviewsDelta = compReviews - brandReviews;
              const aiCitationsDelta = compAiCitations - brandAiCitations;
              const mediaMentionsDelta = compMediaMentions - brandMediaMentions;
              const engagementDelta = compEngagement - brandEngagement;

              const overallCompScore = Math.round((metrics.seoAuthority + metrics.aiVisibility + metrics.geoScore) / 3);
              const gap = brandOverall - overallCompScore;
              const isAhead = gap >= 0;

              return (
                <Card key={competitor.id} className="border-border bg-card overflow-hidden">
                  <CardHeader className="pb-3 border-b border-border/50 bg-muted/10">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-base font-semibold text-foreground flex items-center gap-2">
                          <Globe className="h-4 w-4 text-muted-foreground" />
                          {competitor.name}
                        </CardTitle>
                        <CardDescription className="text-[10px] mt-0.5">{competitor.websiteUrl || "Auto-identified"}</CardDescription>
                      </div>
                      <span className={cn(
                        "text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1",
                        isAhead ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"
                      )}>
                        {isAhead ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
                        {isAhead ? `${Math.abs(gap)} pts Ahead` : `${Math.abs(gap)} pts Behind`}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-4 space-y-4">
                    <div className="text-xs font-semibold text-foreground">"Why Competitor Wins" Delta Gaps:</div>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="p-3 border border-border rounded-lg bg-muted/10">
                        <span className="text-muted-foreground block text-[10px] uppercase">Referring Domains</span>
                        <span className={cn("font-bold text-sm block mt-1", refDomainsDelta > 0 ? "text-warning" : "text-success")}>
                          {refDomainsDelta > 0 ? `+${refDomainsDelta} needed` : "Overtaken"}
                        </span>
                      </div>
                      <div className="p-3 border border-border rounded-lg bg-muted/10">
                        <span className="text-muted-foreground block text-[10px] uppercase">Reviews Count</span>
                        <span className={cn("font-bold text-sm block mt-1", reviewsDelta > 0 ? "text-warning" : "text-success")}>
                          {reviewsDelta > 0 ? `+${reviewsDelta} needed` : "Overtaken"}
                        </span>
                      </div>
                      <div className="p-3 border border-border rounded-lg bg-muted/10">
                        <span className="text-muted-foreground block text-[10px] uppercase">AI Citations</span>
                        <span className={cn("font-bold text-sm block mt-1", aiCitationsDelta > 0 ? "text-warning" : "text-success")}>
                          {aiCitationsDelta > 0 ? `+${aiCitationsDelta} needed` : "Overtaken"}
                        </span>
                      </div>
                      <div className="p-3 border border-border rounded-lg bg-muted/10">
                        <span className="text-muted-foreground block text-[10px] uppercase">Media Mentions</span>
                        <span className={cn("font-bold text-sm block mt-1", mediaMentionsDelta > 0 ? "text-warning" : "text-success")}>
                          {mediaMentionsDelta > 0 ? `+${mediaMentionsDelta} needed` : "Overtaken"}
                        </span>
                      </div>
                    </div>

                    {/* Action recommendations to close gaps */}
                    <div className="pt-3 border-t border-border space-y-2 text-xs">
                      <div className="font-semibold text-foreground flex items-center gap-1">
                        <Sparkles className="h-3.5 w-3.5 text-primary" />
                        Overtake Playbook:
                      </div>
                      <ul className="list-inside list-disc text-muted-foreground space-y-1.5 leading-relaxed">
                        {refDomainsDelta > 0 && (
                          <li>Acquire <span className="font-bold text-foreground">+{refDomainsDelta} Referring Domains</span> by targeting high-authority directories.</li>
                        )}
                        {reviewsDelta > 0 && (
                          <li>Gather <span className="font-bold text-foreground">+{reviewsDelta} reviews</span> using automated email outreach.</li>
                        )}
                        {aiCitationsDelta > 0 && (
                          <li>Add QA schema markup to target <span className="font-bold text-foreground">+{aiCitationsDelta} AI search mentions</span>.</li>
                        )}
                        {mediaMentionsDelta > 0 && (
                          <li>Submit guest postings and PR releases to secure <span className="font-bold text-foreground">+{mediaMentionsDelta} media mentions</span>.</li>
                        )}
                        {refDomainsDelta <= 0 && reviewsDelta <= 0 && aiCitationsDelta <= 0 && mediaMentionsDelta <= 0 && (
                          <li>Maintaining search dominance. Monitor backlinks and AI index updates daily to preserve lead status.</li>
                        )}
                      </ul>
                    </div>

                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Strategic insights summary */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                <Trophy className="h-4 w-4 text-primary" />
                Overtake Roadmap Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground leading-relaxed">
              <p>
                Our competitive reverse engineering engine continuously monitors crawl footprints of rivals. To gain market dominance in Generative Engine search results:
              </p>
              <ul className="list-decimal pl-4 mt-3 space-y-1">
                <li>Overtake domain strength benchmarks by prioritizing organic backlink acquisition.</li>
                <li>Reduce local SEO and Reviews gaps by maintaining active Google Business profiles and citation listings.</li>
                <li>Address content depth opportunities by publishing structured answers, FAQ segments, and detailed specifications.</li>
              </ul>
            </CardContent>
          </Card>

        </div>
      )}
    </div>
  );
}
