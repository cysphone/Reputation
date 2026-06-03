import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import prisma from "@/lib/prisma/client";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Megaphone, Globe, Newspaper, CheckCircle2, AlertCircle, Sparkles } from "lucide-react";

export default async function PrPage({ searchParams }: { searchParams: Promise<{ workspace?: string }> }) {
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

  // Fetch PR metrics details from the latest score history
  const latestHistory = await prisma.reputationScoreHistory.findFirst({
    where: { workspaceId: activeWorkspace.id },
    orderBy: { createdAt: 'desc' }
  });

  const details = latestHistory?.details as any || {};
  const prDetails = details.pr || null;

  const hasData = !!prDetails;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-foreground flex items-center gap-2">
          <Megaphone className="h-6 w-6 text-primary" />
          PR & Media Intelligence
        </h2>
        <p className="text-xs text-muted-foreground mt-1">
          Monitor your brand's news coverages, media authority rankings, press releases, and MoM mentions growth.
        </p>
      </div>

      {!hasData ? (
        <Card className="border-dashed border-2 bg-muted/10">
          <CardContent className="h-64 flex flex-col items-center justify-center text-center p-6">
            <h3 className="text-sm font-semibold mb-2 text-foreground">No PR Data Available</h3>
            <p className="text-xs text-muted-foreground max-w-md">
              We haven't gathered PR Intelligence data for this brand yet. Run a brand analysis from the dashboard header to populate this screen.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* PR core KPI metrics */}
          <div className="grid gap-5 md:grid-cols-4">
            <Card className="border-border bg-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">PR score</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-extrabold text-foreground">{prDetails.score}/100</div>
                <Progress value={prDetails.score} className="h-1.5 mt-3" />
                <span className="text-[10px] text-muted-foreground mt-2 block">MoM Growth: +{prDetails.coverageGrowth}%</span>
              </CardContent>
            </Card>

            <Card className="border-border bg-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Media Authority</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-extrabold text-foreground">{prDetails.mediaAuthority}/100</div>
                <Progress value={prDetails.mediaAuthority} className="h-1.5 mt-3" />
                <span className="text-[10px] text-muted-foreground mt-2 block">Domain ratings of linking press</span>
              </CardContent>
            </Card>

            <Card className="border-border bg-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Publication Quality</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-extrabold text-foreground">{prDetails.publicationQuality}%</div>
                <Progress value={prDetails.publicationQuality} className="h-1.5 mt-3" />
                <span className="text-[10px] text-muted-foreground mt-2 block">Tier 1 & Tier 2 mentions share</span>
              </CardContent>
            </Card>

            <Card className="border-border bg-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Sentiment Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-extrabold text-foreground">{prDetails.sentimentTrendScore}%</div>
                <Progress value={prDetails.sentimentTrendScore} className="h-1.5 mt-3" />
                <span className="text-[10px] text-muted-foreground mt-2 block">Positive news ratio</span>
              </CardContent>
            </Card>
          </div>

          {/* Media Coverage list */}
          <div className="grid gap-6 md:grid-cols-3">
            <Card className="md:col-span-2 border-border bg-card">
              <CardHeader className="pb-3 border-b border-border/50">
                <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
                  <Newspaper className="h-4 w-4 text-muted-foreground" />
                  Recent Press & Media Coverages
                </CardTitle>
                <CardDescription className="text-xs">Indexed articles discovered on major news outlets.</CardDescription>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="space-y-3">
                  {prDetails.coverages?.map((cov: any, idx: number) => (
                    <div key={idx} className="flex items-center justify-between p-3 border border-border bg-muted/10 rounded-lg text-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-foreground">{cov.publication}</h4>
                          <span className="text-[9px] font-bold uppercase px-1.5 py-0.2 bg-muted border border-border text-muted-foreground rounded">{cov.tier}</span>
                        </div>
                        <a href={cov.url} target="_blank" className="text-[10px] text-primary hover:underline mt-0.5 block">{cov.url}</a>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-[10px] text-muted-foreground">Auth: {cov.authorityScore}</span>
                        {cov.sentiment === "POSITIVE" && (
                          <span className="text-[10px] font-bold text-success bg-success/10 px-2 py-0.5 rounded border border-success/20">Positive</span>
                        )}
                        {cov.sentiment === "NEUTRAL" && (
                          <span className="text-[10px] font-bold text-muted-foreground bg-muted border border-border px-2 py-0.5 rounded">Neutral</span>
                        )}
                        {cov.sentiment === "NEGATIVE" && (
                          <span className="text-[10px] font-bold text-destructive bg-destructive/10 px-2 py-0.5 rounded border border-destructive/20">Negative</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Media Opportunity panel */}
            <Card className="border-border bg-card">
              <CardHeader className="pb-3 border-b border-border/50">
                <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
                  <Globe className="h-4 w-4 text-muted-foreground" />
                  Media Authority Benchmarks
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4 space-y-4 text-xs text-muted-foreground">
                <div>
                  <h4 className="font-bold text-foreground mb-1">Tier 1 Coverage</h4>
                  <p>Global publications like Forbes, TechCrunch, Bloomberg, CNBC. Promotes maximum search and generative engine indexing.</p>
                </div>
                <div>
                  <h4 className="font-bold text-foreground mb-1">Tier 2 Coverage</h4>
                  <p>Regional media networks and national industry specific news blogs. Sustains audience consistency and review velocity.</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Explainability details */}
          <Card className="border-border bg-card">
            <CardHeader className="pb-3 border-b border-border/50">
              <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-primary" />
                PR & Media Sentiment Insights
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
              <div className="space-y-1.5">
                <span className="font-bold text-success uppercase text-[10px] tracking-wider">Strengths</span>
                <ul className="list-disc pl-4 text-muted-foreground space-y-1">
                  {prDetails.explainability?.positives?.map((item: string, idx: number) => (
                    <li key={idx}>{item}</li>
                  ))}
                  {prDetails.explainability?.positives?.length === 0 && <li>No specific strengths recorded.</li>}
                </ul>
              </div>

              <div className="space-y-1.5">
                <span className="font-bold text-destructive uppercase text-[10px] tracking-wider">Deficiencies</span>
                <ul className="list-disc pl-4 text-muted-foreground space-y-1">
                  {prDetails.explainability?.negatives?.map((item: string, idx: number) => (
                    <li key={idx}>{item}</li>
                  ))}
                  {prDetails.explainability?.negatives?.length === 0 && <li>No deficiencies highlighted in media mentions.</li>}
                </ul>
              </div>

              <div className="space-y-1.5">
                <span className="font-bold text-primary uppercase text-[10px] tracking-wider">PR Next Steps</span>
                <ul className="list-decimal pl-4 text-muted-foreground space-y-1">
                  {prDetails.explainability?.opportunities?.map((item: string, idx: number) => (
                    <li key={idx}>{item}</li>
                  ))}
                  {prDetails.explainability?.opportunities?.length === 0 && <li>No specific PR actions suggested.</li>}
                </ul>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
