import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import prisma from "@/lib/prisma/client";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { BrainCircuit, MessageSquareText, ThumbsUp, ThumbsDown, Minus, CheckCircle, HelpCircle } from "lucide-react";

export default async function AiVisibilityPage({ searchParams }: { searchParams: Promise<{ workspace?: string }> }) {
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

  // Fetch AI data from ReputationScoreHistory
  const latestHistory = await prisma.reputationScoreHistory.findFirst({
    where: { workspaceId: activeWorkspace.id },
    orderBy: { createdAt: 'desc' }
  });

  const details = latestHistory?.details as any || {};
  const aiDetails = details.ai || {};
  const signals = aiDetails.signals || {};
  const engineData = aiDetails.engineData || [];
  const explainability = aiDetails.explainability || { positives: [], negatives: [], opportunities: [] };

  const hasData = !!latestHistory;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">AI Visibility V3</h2>
        <p className="text-muted-foreground mt-1">
          Detailed metrics showing how Large Language Models perceive and recommend your brand in search audits.
        </p>
      </div>

      {!hasData ? (
        <Card className="border-dashed border-2 bg-muted/20">
          <CardContent className="h-64 flex flex-col items-center justify-center text-center p-6">
            <h3 className="text-xl font-semibold mb-2">No AI Data Available</h3>
            <p className="text-muted-foreground max-w-md">
              We haven't gathered AI Intelligence for this brand yet. Try running an audit from the dashboard.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">AI Visibility Score</CardTitle>
                <BrainCircuit className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{aiDetails.score || 0}/100</div>
                <Progress value={aiDetails.score || 0} className="h-2 mt-3" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Mention Frequency</CardTitle>
                <MessageSquareText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{signals.mentionFrequency || 0}%</div>
                <p className="text-xs text-muted-foreground mt-1">Percentage of models recommending you</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Citation Frequency</CardTitle>
                <ThumbsUp className="h-4 w-4 text-success" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{signals.citationFrequency || 0}%</div>
                <p className="text-xs text-muted-foreground mt-1">Direct link citations in overviews</p>
              </CardContent>
            </Card>
          </div>

          {/* V3 Simulated Model Mentions list */}
          <div className="grid gap-6 md:grid-cols-3">
            <Card className="md:col-span-2 border-border/50">
              <CardHeader>
                <CardTitle>AI Overview Audit Results</CardTitle>
                <CardDescription>Simulated brand inclusion across generative search prompts.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {engineData.map((item: any, idx: number) => {
                    const isMentioned = item.mentions?.some((m: string) => m.toLowerCase().includes(activeWorkspace.name.toLowerCase()));
                    const isCited = item.citations?.some((c: string) => c.toLowerCase().includes(activeWorkspace.name.toLowerCase()));
                    
                    return (
                      <div key={idx} className="flex items-center justify-between p-3 bg-muted/20 border rounded-lg">
                        <div>
                          <h4 className="text-sm font-semibold">{item.engine}</h4>
                          <p className="text-[10px] text-muted-foreground">
                            Other recommendations: {item.mentions?.filter((m: string) => !m.toLowerCase().includes(activeWorkspace.name.toLowerCase())).join(", ")}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 ${isMentioned ? "bg-success/15 text-success" : "bg-muted text-muted-foreground"}`}>
                            {isMentioned ? <CheckCircle className="h-3 w-3" /> : <HelpCircle className="h-3 w-3" />}
                            Mentioned
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 ${isCited ? "bg-success/15 text-success" : "bg-muted text-muted-foreground"}`}>
                            {isCited ? <CheckCircle className="h-3 w-3" /> : <HelpCircle className="h-3 w-3" />}
                            Cited
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/50">
              <CardHeader>
                <CardTitle>Weighted Signals</CardTitle>
                <CardDescription>Programmatic engine components.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { label: "Mention Frequency (35%)", val: signals.mentionFrequency || 0 },
                  { label: "Citation Frequency (30%)", val: signals.citationFrequency || 0 },
                  { label: "Share of Voice (20%)", val: signals.shareOfVoice || 0 },
                  { label: "Competitor Position (15%)", val: signals.competitorComparison || 0 },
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
              <CardTitle>AI Visibility Explainability Analysis</CardTitle>
              <CardDescription>Detailed insights and opportunities discovered in LLM crawl results.</CardDescription>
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
