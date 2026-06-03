import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import prisma from "@/lib/prisma/client";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Users, BarChart3, ShieldCheck, Activity, Award } from "lucide-react";

export default async function SocialPage({ searchParams }: { searchParams: Promise<{ workspace?: string }> }) {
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

  // Fetch V3 social data from ReputationScoreHistory
  const latestHistory = await prisma.reputationScoreHistory.findFirst({
    where: { workspaceId: activeWorkspace.id },
    orderBy: { createdAt: 'desc' }
  });

  const details = latestHistory?.details as any || {};
  const socialDetails = details.social || {};
  const signals = socialDetails.signals || {};
  const explainability = socialDetails.explainability || { positives: [], negatives: [], opportunities: [] };

  const hasData = !!latestHistory;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Social Authority V3</h2>
        <p className="text-muted-foreground mt-1">
          Detailed metrics evaluating engagement quality, consistency, and share of voice across linked handles.
        </p>
      </div>

      {!hasData ? (
        <Card className="border-dashed border-2 bg-muted/20">
          <CardContent className="h-64 flex flex-col items-center justify-center text-center p-6">
            <h3 className="text-xl font-semibold mb-2">No Social Data Available</h3>
            <p className="text-muted-foreground max-w-md">
              We haven't gathered Social Media intelligence for this brand yet. Try running an audit from the dashboard.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Social Pillars Grid */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Engagement Quality</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{signals.engagementQuality || 0}/100</div>
                <Progress value={signals.engagementQuality || 0} className="h-2 mt-3" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Audience Growth</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{signals.audienceGrowth || 0}/100</div>
                <Progress value={signals.audienceGrowth || 0} className="h-2 mt-3" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Authority & Verification</CardTitle>
                <ShieldCheck className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{signals.authorityScore || 0}/100</div>
                <Progress value={signals.authorityScore || 0} className="h-2 mt-3" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Consistency</CardTitle>
                <BarChart3 className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{signals.consistencyScore || 0}/100</div>
                <Progress value={signals.consistencyScore || 0} className="h-2 mt-3" />
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <Card className="md:col-span-2 border-border/50">
              <CardHeader>
                <CardTitle>V3 Social Signal Weights</CardTitle>
                <CardDescription>Metrics are balanced programmatically to output the V3 Social Authority score.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { label: "Engagement Quality (30%)", val: signals.engagementQuality || 0 },
                  { label: "Channel Sentiment (20%)", val: signals.sentimentScore || 0 },
                  { label: "Audience Growth (15%)", val: signals.audienceGrowth || 0 },
                  { label: "Social Authority Factors (15%)", val: signals.authorityScore || 0 },
                  { label: "Posting Consistency (10%)", val: signals.consistencyScore || 0 },
                  { label: "Share of Voice (10%)", val: signals.shareOfVoice || 0 },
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

            <Card className="border-border/50">
              <CardHeader>
                <CardTitle>Overall Social Score</CardTitle>
                <CardDescription>V3 aggregated metric.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center justify-center pt-8">
                <div className="text-5xl font-extrabold text-primary mb-2">
                  {socialDetails.score || 0}/100
                </div>
                <span className="text-xs text-muted-foreground uppercase tracking-widest font-semibold">Social Authority</span>
                <Progress value={socialDetails.score || 0} className="h-2 w-full mt-6" />
              </CardContent>
            </Card>
          </div>

          {/* V3 Explainability Section */}
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle>Social Explainability Analysis</CardTitle>
              <CardDescription>Strategic social media optimization opportunities.</CardDescription>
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
