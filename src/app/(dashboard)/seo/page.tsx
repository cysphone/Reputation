import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import prisma from "@/lib/prisma/client";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { TrendingUp, Search, Activity, Zap, ShieldCheck, FileSpreadsheet, Globe, FileText } from "lucide-react";

export default async function SeoPage({ searchParams }: { searchParams: Promise<{ workspace?: string }> }) {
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

  // Fetch V3 SEO data from ReputationScoreHistory
  const latestHistory = await prisma.reputationScoreHistory.findFirst({
    where: { workspaceId: activeWorkspace.id },
    orderBy: { createdAt: 'desc' }
  });

  const details = latestHistory?.details as any || {};
  const seoDetails = details.seo || {};
  const signals = seoDetails.signals || {};
  const explainability = seoDetails.explainability || { positives: [], negatives: [], opportunities: [] };

  const hasData = !!latestHistory;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">SEO Intelligence V3</h2>
        <p className="text-muted-foreground mt-1">
          Detailed organic search metrics, technical performance audits, and brand SERP ownership signals.
        </p>
      </div>

      {!hasData ? (
        <Card className="border-dashed border-2 bg-muted/20">
          <CardContent className="h-64 flex flex-col items-center justify-center text-center p-6">
            <h3 className="text-xl font-semibold mb-2">No SEO Data Available</h3>
            <p className="text-muted-foreground max-w-md">
              We haven't gathered SEO intelligence for this brand yet. Try running an audit from the dashboard.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* V3 Core Pillars Grid */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Domain Rating</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{signals.domainRating || 0}/100</div>
                <Progress value={signals.domainRating || 0} className="h-2 mt-3" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Referring Domains</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{signals.referringDomains?.toLocaleString() || 0}</div>
                <p className="text-xs text-muted-foreground mt-1">Target benchmark: {seoDetails.benchmark - 25}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Backlinks</CardTitle>
                <Search className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{signals.backlinks?.toLocaleString() || 0}</div>
                <p className="text-xs text-muted-foreground mt-1">Total crawling indexed connections</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total SEO Score</CardTitle>
                <Zap className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{seoDetails.score || 0}/100</div>
                <Progress value={seoDetails.score || 0} className="h-2 mt-3" />
              </CardContent>
            </Card>
          </div>

          {/* V3 Component Breakdown & Technical Probe Results */}
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle>SEO Sub-Component Scores</CardTitle>
                <CardDescription>Weights are balanced to compute the overall SEO Intelligence metric.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { label: "Brand SERP Ownership (25%)", val: seoDetails.brandSerpOwnershipScore || 0 },
                  { label: "Organic Authority (25%)", val: seoDetails.organicAuthorityScore || 0 },
                  { label: "Technical Health (20%)", val: seoDetails.technicalHealthScore || 0 },
                  { label: "Branded Search Presence (15%)", val: seoDetails.brandedSearchPresenceScore || 0 },
                  { label: "Content Authority (15%)", val: seoDetails.contentAuthorityScore || 0 },
                ].map(item => (
                  <div key={item.label} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground font-medium">{item.label}</span>
                      <span className="font-semibold">{item.val}/100</span>
                    </div>
                    <Progress value={item.val} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="border-border/50">
              <CardHeader>
                <CardTitle>Technical Audit Checklists</CardTitle>
                <CardDescription>Core verification signals probed on your home page.</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-muted/20 border rounded-lg flex items-center gap-3">
                  <ShieldCheck className={signals.hasHttps ? "text-success h-6 w-6" : "text-destructive h-6 w-6"} />
                  <div>
                    <h4 className="text-xs font-semibold text-foreground">HTTPS Active</h4>
                    <p className="text-[10px] text-muted-foreground">{signals.hasHttps ? "Secure connection" : "Non-secure SSL"}</p>
                  </div>
                </div>

                <div className="p-4 bg-muted/20 border rounded-lg flex items-center gap-3">
                  <FileText className={signals.hasRobots ? "text-success h-6 w-6" : "text-destructive h-6 w-6"} />
                  <div>
                    <h4 className="text-xs font-semibold text-foreground">Robots.txt</h4>
                    <p className="text-[10px] text-muted-foreground">{signals.hasRobots ? "Discovered file" : "File not found"}</p>
                  </div>
                </div>

                <div className="p-4 bg-muted/20 border rounded-lg flex items-center gap-3">
                  <Globe className={signals.hasSitemap ? "text-success h-6 w-6" : "text-destructive h-6 w-6"} />
                  <div>
                    <h4 className="text-xs font-semibold text-foreground">XML Sitemap</h4>
                    <p className="text-[10px] text-muted-foreground">{signals.hasSitemap ? "Discovered file" : "File not found"}</p>
                  </div>
                </div>

                <div className="p-4 bg-muted/20 border rounded-lg flex items-center gap-3">
                  <FileSpreadsheet className={signals.hasSchema ? "text-success h-6 w-6" : "text-destructive h-6 w-6"} />
                  <div>
                    <h4 className="text-xs font-semibold text-foreground">Schema JSON-LD</h4>
                    <p className="text-[10px] text-muted-foreground">{signals.hasSchema ? "Entities parsed" : "No schema found"}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* V3 Explainability Section */}
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle>SEO Explainability Analysis</CardTitle>
              <CardDescription>Detailed insights and opportunities discovered in this audit.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-success">Strengths</h4>
                <ul className="list-disc pl-4 text-xs text-muted-foreground space-y-1.5">
                  {explainability.positives?.map((item: string, idx: number) => (
                    <li key={idx} className="leading-relaxed">{item}</li>
                  ))}
                  {explainability.positives?.length === 0 && <li>None noted.</li>}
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
                <h4 className="text-xs font-bold uppercase tracking-wider text-primary">Recommendations</h4>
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
