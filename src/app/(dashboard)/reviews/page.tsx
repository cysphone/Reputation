import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import prisma from "@/lib/prisma/client";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Star, MessageSquare, ShieldAlert, Award, Smile } from "lucide-react";

export default async function ReviewsPage({ searchParams }: { searchParams: Promise<{ workspace?: string }> }) {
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

  // Fetch V3 reviews data from ReputationScoreHistory
  const latestHistory = await prisma.reputationScoreHistory.findFirst({
    where: { workspaceId: activeWorkspace.id },
    orderBy: { createdAt: 'desc' }
  });

  const details = latestHistory?.details as any || {};
  const reviewsDetails = details.reviews || {};
  const signals = reviewsDetails.signals || {};
  const platforms = details.reviews?.platforms || [];
  const explainability = reviewsDetails.explainability || { positives: [], negatives: [], opportunities: [] };

  const hasData = !!latestHistory;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Reviews & Trust V3</h2>
        <p className="text-muted-foreground mt-1">
          Monitor ratings, sentiment, review volume, and reply response rates across top review platforms.
        </p>
      </div>

      {!hasData ? (
        <Card className="border-dashed border-2 bg-muted/20">
          <CardContent className="h-64 flex flex-col items-center justify-center text-center p-6">
            <h3 className="text-xl font-semibold mb-2">No Reviews Data Available</h3>
            <p className="text-muted-foreground max-w-md">
              We haven't gathered Reviews intelligence for this brand yet. Try running an audit from the dashboard.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Reviews Core Metrics Grid */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
                <Star className="h-4 w-4 text-warning fill-warning" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{(signals.avgRating || 0).toFixed(2)}/5.0</div>
                <Progress value={((signals.avgRating || 0) / 5) * 100} className="h-2 mt-3" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Reviews</CardTitle>
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{signals.totalVolume || 0}</div>
                <p className="text-xs text-muted-foreground mt-1">Benchmark: {reviewsDetails.benchmark === 80 ? "350+" : "120+"}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Review Velocity</CardTitle>
                <Smile className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{signals.velocityScore || 0}/100</div>
                <Progress value={signals.velocityScore || 0} className="h-2 mt-3" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Response Rate</CardTitle>
                <Award className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{(signals.responseRateScore || 0).toFixed(0)}%</div>
                <Progress value={signals.responseRateScore || 0} className="h-2 mt-3" />
              </CardContent>
            </Card>
          </div>

          {/* Platforms List & Weighted Scores */}
          <div className="grid gap-6 md:grid-cols-3">
            <Card className="md:col-span-2 border-border/50">
              <CardHeader>
                <CardTitle>Review Platforms Breakdown</CardTitle>
                <CardDescription>Crawl data and rating aggregates extracted from SERP rich snippets.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {platforms.map((plat: any, idx: number) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-muted/20 border rounded-lg">
                      <div>
                        <h4 className="text-sm font-semibold">{plat.platform}</h4>
                        <p className="text-[10px] text-muted-foreground">
                          {plat.count} verified reviews • Rating: {plat.rating.toFixed(1)}/5
                        </p>
                      </div>
                      <div className="flex gap-2 items-center">
                        <div className="flex text-warning">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star 
                              key={i} 
                              className={`h-3.5 w-3.5 ${i < Math.round(plat.rating) ? 'fill-warning text-warning' : 'text-muted/40'}`} 
                            />
                          ))}
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${plat.sentiment === 'POSITIVE' ? 'bg-success/15 text-success' : 'bg-warning/15 text-warning'}`}>
                          {plat.sentiment}
                        </span>
                      </div>
                    </div>
                  ))}
                  {platforms.length === 0 && (
                    <p className="text-xs text-muted-foreground text-center py-4">No reviews platforms identified.</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/50">
              <CardHeader>
                <CardTitle>Weighted Sub-Scores</CardTitle>
                <CardDescription>Review metrics formula balance.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { label: "Average Rating (30%)", val: ((signals.avgRating || 0) / 5) * 100 },
                  { label: "Review Volume (20%)", val: signals.totalVolume > 350 ? 100 : (signals.totalVolume / 350) * 100 },
                  { label: "Review Velocity (15%)", val: signals.velocityScore || 0 },
                  { label: "Snippet Sentiment (20%)", val: signals.sentimentScore || 0 },
                  { label: "Response Rate (15%)", val: signals.responseRateScore || 0 },
                ].map(item => (
                  <div key={item.label} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground font-medium">{item.label}</span>
                      <span className="font-semibold text-foreground">{item.val.toFixed(0)}/100</span>
                    </div>
                    <Progress value={item.val} className="h-1.5" />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* V3 Explainability Section */}
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle>Reviews Explainability Analysis</CardTitle>
              <CardDescription>Key drivers and customer relationship optimization goals.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-success">Strengths</h4>
                <ul className="list-disc pl-4 text-xs text-muted-foreground space-y-1.5">
                  {explainability.positives?.map((item: string, idx: number) => (
                    <li key={idx} className="leading-relaxed">{item}</li>
                  ))}
                  {explainability.positives?.length === 0 && <li>None flagged.</li>}
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-destructive">Weaknesses</h4>
                <ul className="list-disc pl-4 text-xs text-muted-foreground space-y-1.5">
                  {explainability.negatives?.map((item: string, idx: number) => (
                    <li key={idx} className="leading-relaxed">{item}</li>
                  ))}
                  {explainability.negatives?.length === 0 && <li>None flagged.</li>}
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-primary">Opportunities</h4>
                <ul className="list-decimal pl-4 text-xs text-muted-foreground space-y-1.5">
                  {explainability.opportunities?.map((item: string, idx: number) => (
                    <li key={idx} className="leading-relaxed">{item}</li>
                  ))}
                  {explainability.opportunities?.length === 0 && <li>None suggested.</li>}
                </ul>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
