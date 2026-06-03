import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import prisma from "@/lib/prisma/client";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Megaphone, MessageSquarePlus, Share2, Award } from "lucide-react";

export default async function MentionsPage({ searchParams }: { searchParams: Promise<{ workspace?: string }> }) {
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

  // Fetch V3 mentions data from ReputationScoreHistory
  const latestHistory = await prisma.reputationScoreHistory.findFirst({
    where: { workspaceId: activeWorkspace.id },
    orderBy: { createdAt: 'desc' }
  });

  const details = latestHistory?.details as any || {};
  const mentionsDetails = details.mentions || {};
  const signals = mentionsDetails.signals || {};
  const sources = details.mentions?.sources || [];
  const explainability = mentionsDetails.explainability || { positives: [], negatives: [], opportunities: [] };

  const hasData = !!latestHistory;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Brand Mentions V3</h2>
        <p className="text-muted-foreground mt-1">
          Monitor conversations, news publications, and forum mentions referencing your brand entity.
        </p>
      </div>

      {!hasData ? (
        <Card className="border-dashed border-2 bg-muted/20">
          <CardContent className="h-64 flex flex-col items-center justify-center text-center p-6">
            <h3 className="text-xl font-semibold mb-2">No Mentions Data Available</h3>
            <p className="text-muted-foreground max-w-md">
              We haven't gathered mentions intelligence for this brand yet. Try running an audit from the dashboard.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Mentions Metrics Grid */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Mentions</CardTitle>
                <Megaphone className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{signals.totalMentions || 0}</div>
                <p className="text-xs text-muted-foreground mt-1">Monthly estimated mentions</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Mention Growth</CardTitle>
                <MessageSquarePlus className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">+{(signals.mentionGrowth || 0).toFixed(1)}%</div>
                <p className="text-xs text-muted-foreground mt-1">Month-over-month trend growth</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Positive Mentions</CardTitle>
                <Award className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{signals.positiveScore || 0}%</div>
                <Progress value={signals.positiveScore || 0} className="h-2 mt-3" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Authority Sources</CardTitle>
                <Share2 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{signals.authorityScore || 0}/100</div>
                <Progress value={signals.authorityScore || 0} className="h-2 mt-3" />
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <Card className="md:col-span-2 border-border/50">
              <CardHeader>
                <CardTitle>Recent Web Mentions</CardTitle>
                <CardDescription>Discussion threads and news articles discovered on the web.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {sources.map((item: any, idx: number) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-muted/20 border rounded-lg">
                      <div className="max-w-[70%]">
                        <h4 className="text-sm font-semibold truncate">{item.title}</h4>
                        <a 
                          href={item.url} 
                          target="_blank" 
                          rel="noreferrer" 
                          className="text-[10px] text-primary hover:underline truncate block"
                        >
                          {item.url}
                        </a>
                      </div>
                      <div className="flex gap-2 items-center">
                        <span className="text-[10px] bg-muted px-2 py-0.5 rounded text-muted-foreground">
                          {item.sourceType}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${item.sentiment === 'POSITIVE' ? 'bg-success/15 text-success' : item.sentiment === 'NEGATIVE' ? 'bg-destructive/15 text-destructive' : 'bg-warning/15 text-warning'}`}>
                          {item.sentiment}
                        </span>
                      </div>
                    </div>
                  ))}
                  {sources.length === 0 && (
                    <p className="text-xs text-muted-foreground text-center py-4">No recent mentions found.</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/50">
              <CardHeader>
                <CardTitle>Mentions Score Weights</CardTitle>
                <CardDescription>V3 algorithm scoring balance.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { label: "Positive Mentions (30%)", val: signals.positiveScore || 0 },
                  { label: "Authority Sources (30%)", val: signals.authorityScore || 0 },
                  { label: "Mention Growth (20%)", val: signals.growthScore || 0 },
                  { label: "Competitor Comparison (20%)", val: signals.comparisonScore || 0 },
                ].map(item => (
                  <div key={item.label} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground font-medium">{item.label}</span>
                      <span className="font-semibold text-foreground">{item.val}/100</span>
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
              <CardTitle>Mentions Explainability Analysis</CardTitle>
              <CardDescription>Social listening insights and brand awareness strategies.</CardDescription>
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
