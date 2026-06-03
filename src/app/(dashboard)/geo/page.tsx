import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import prisma from "@/lib/prisma/client";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Globe, MapPin, Database, BookOpen, ShieldCheck } from "lucide-react";

export default async function GeoPage({ searchParams }: { searchParams: Promise<{ workspace?: string }> }) {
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

  // Fetch V3 GEO data from ReputationScoreHistory
  const latestHistory = await prisma.reputationScoreHistory.findFirst({
    where: { workspaceId: activeWorkspace.id },
    orderBy: { createdAt: 'desc' }
  });

  const details = latestHistory?.details as any || {};
  const geoDetails = details.geo || {};
  const signals = geoDetails.signals || {};
  const explainability = geoDetails.explainability || { positives: [], negatives: [], opportunities: [] };

  const hasData = !!latestHistory;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">GEO / AEO Intelligence V3</h2>
        <p className="text-muted-foreground mt-1">
          Generative Engine Optimization and Answer Engine Optimization readiness checks.
        </p>
      </div>

      {!hasData ? (
        <Card className="border-dashed border-2 bg-muted/20">
          <CardContent className="h-64 flex flex-col items-center justify-center text-center p-6">
            <h3 className="text-xl font-semibold mb-2">No GEO Data Available</h3>
            <p className="text-muted-foreground max-w-md">
              We haven't gathered GEO intelligence for this brand yet. Try running an audit from the dashboard.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Schema Coverage</CardTitle>
                <Database className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{signals.schemaScore || 0}/100</div>
                <Progress value={signals.schemaScore || 0} className="h-2 mt-3" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Entity Strength</CardTitle>
                <Globe className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{signals.entityScore || 0}/100</div>
                <Progress value={signals.entityScore || 0} className="h-2 mt-3" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Citation Readiness</CardTitle>
                <MapPin className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{signals.citationScore || 0}/100</div>
                <Progress value={signals.citationScore || 0} className="h-2 mt-3" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">E-E-A-T Signals</CardTitle>
                <ShieldCheck className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{signals.eeatScore || 0}/100</div>
                <Progress value={signals.eeatScore || 0} className="h-2 mt-3" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Answer Coverage</CardTitle>
                <BookOpen className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{signals.answerScore || 0}/100</div>
                <Progress value={signals.answerScore || 0} className="h-2 mt-3" />
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <Card className="md:col-span-2 border-border/50">
              <CardHeader>
                <CardTitle>Optimization Definitions</CardTitle>
                <CardDescription>Understanding your Answer Engine landscape.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 text-sm text-muted-foreground">
                  <div>
                    <h4 className="font-semibold text-foreground mb-1">Generative Engine Optimization (GEO)</h4>
                    <p className="leading-relaxed">
                      GEO focus revolves around structured format readiness for LLMs. If models like ChatGPT, Gemini, or Perplexity crawl your site, they require high schema density, entity tags, and bulleted checklists to accurately index your services.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-1">Answer Engine Optimization (AEO)</h4>
                    <p className="leading-relaxed">
                      AEO is the direct conversational answer readiness. Models prefer extracting content formatted in clear Q&A styles, helping your brand win AI Overviews and featured answer slots.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/50">
              <CardHeader>
                <CardTitle>Total GEO Score</CardTitle>
                <CardDescription>Equal 20% weights across all check sectors.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center justify-center pt-4">
                <div className="text-5xl font-extrabold text-primary mb-2">
                  {geoDetails.score || 0}/100
                </div>
                <span className="text-xs text-muted-foreground uppercase tracking-widest font-semibold">Overall V3 Score</span>
                <Progress value={geoDetails.score || 0} className="h-2 w-full mt-4" />
              </CardContent>
            </Card>
          </div>

          {/* V3 Explainability Section */}
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle>GEO/AEO Explainability Analysis</CardTitle>
              <CardDescription>Detailed insights and opportunities discovered in this generative audit.</CardDescription>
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
