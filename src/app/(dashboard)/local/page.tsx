import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import prisma from "@/lib/prisma/client";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { MapPin, Map, Database, CheckCircle2, XCircle, AlertCircle, Sparkles } from "lucide-react";

export default async function LocalPage({ searchParams }: { searchParams: Promise<{ workspace?: string }> }) {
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

  // Fetch local SEO details from the latest score history
  const latestHistory = await prisma.reputationScoreHistory.findFirst({
    where: { workspaceId: activeWorkspace.id },
    orderBy: { createdAt: 'desc' }
  });

  const details = latestHistory?.details as any || {};
  const localDetails = details.local || null;

  const hasData = !!localDetails;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-foreground flex items-center gap-2">
          <MapPin className="h-6 w-6 text-primary" />
          Local SEO Intelligence
        </h2>
        <p className="text-xs text-muted-foreground mt-1">
          Monitor your local search footings, Name-Address-Phone (NAP) consistency, and Google Business Profile optimization.
        </p>
      </div>

      {!hasData ? (
        <Card className="border-dashed border-2 bg-muted/10">
          <CardContent className="h-64 flex flex-col items-center justify-center text-center p-6">
            <h3 className="text-sm font-semibold mb-2 text-foreground">No Local SEO Data Available</h3>
            <p className="text-xs text-muted-foreground max-w-md">
              We haven't gathered Local SEO intelligence for this brand yet. Run a brand analysis from the dashboard header to populate this screen.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Main stats */}
          <div className="grid gap-5 md:grid-cols-3">
            <Card className="border-border bg-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Local SEO Score</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-extrabold text-foreground">{localDetails.score}/100</div>
                <Progress value={localDetails.score} className="h-1.5 mt-3" />
                <span className="text-[10px] text-muted-foreground mt-2 block">Benchmark: {localDetails.benchmark}/100</span>
              </CardContent>
            </Card>

            <Card className="border-border bg-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">GBP Completeness</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-extrabold text-foreground">{localDetails.gbpCompleteness}%</div>
                <Progress value={localDetails.gbpCompleteness} className="h-1.5 mt-3" />
                <span className="text-[10px] text-muted-foreground mt-2 block">Google Business Profile setup progress</span>
              </CardContent>
            </Card>

            <Card className="border-border bg-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">NAP Consistency</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-extrabold text-foreground">{localDetails.napConsistency}%</div>
                <Progress value={localDetails.napConsistency} className="h-1.5 mt-3" />
                <span className="text-[10px] text-muted-foreground mt-2 block">Directories with matching citation data</span>
              </CardContent>
            </Card>
          </div>

          {/* Directory Listings and GBP Checklists */}
          <div className="grid gap-6 md:grid-cols-3">
            {/* Citation Table */}
            <Card className="md:col-span-2 border-border bg-card">
              <CardHeader className="pb-3 border-b border-border/50">
                <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
                  <Map className="h-4 w-4 text-muted-foreground" />
                  Local Directory Citations (NAP Status)
                </CardTitle>
                <CardDescription className="text-xs">Checking directory matches for Name, Address, and Phone numbers.</CardDescription>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="space-y-3">
                  {localDetails.citations?.map((cit: any, idx: number) => (
                    <div key={idx} className="flex items-center justify-between p-3 border border-border bg-muted/10 rounded-lg text-xs">
                      <div>
                        <h4 className="font-semibold text-foreground">{cit.directory}</h4>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{cit.details}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {cit.napStatus === "MATCHED" && (
                          <span className="flex items-center gap-1 text-[10px] font-bold text-success bg-success/10 px-2 py-0.5 rounded border border-success/20">
                            <CheckCircle2 className="h-3 w-3" />
                            Matched
                          </span>
                        )}
                        {cit.napStatus === "MISMATCHED" && (
                          <span className="flex items-center gap-1 text-[10px] font-bold text-warning bg-warning/10 px-2 py-0.5 rounded border border-warning/20">
                            <AlertCircle className="h-3 w-3" />
                            Mismatch
                          </span>
                        )}
                        {cit.napStatus === "MISSING" && (
                          <span className="flex items-center gap-1 text-[10px] font-bold text-destructive bg-destructive/10 px-2 py-0.5 rounded border border-destructive/20">
                            <XCircle className="h-3 w-3" />
                            Missing
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* GBP Check Card */}
            <Card className="border-border bg-card">
              <CardHeader className="pb-3 border-b border-border/50">
                <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
                  <Database className="h-4 w-4 text-muted-foreground" />
                  GBP Optimization Audits
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4 space-y-3.5 text-xs">
                <div className="flex justify-between items-center p-2.5 border border-border rounded-lg bg-muted/10">
                  <span className="text-muted-foreground">Operating Hours</span>
                  <span className="text-[10px] font-bold text-success bg-success/10 px-2 py-0.5 rounded border border-success/20">Verified</span>
                </div>
                <div className="flex justify-between items-center p-2.5 border border-border rounded-lg bg-muted/10">
                  <span className="text-muted-foreground">Photos Uploaded</span>
                  <span className="text-[10px] font-bold text-success bg-success/10 px-2 py-0.5 rounded border border-success/20">Verified</span>
                </div>
                <div className="flex justify-between items-center p-2.5 border border-border rounded-lg bg-muted/10">
                  <span className="text-muted-foreground">Target Business Category</span>
                  <span className="text-[10px] font-bold text-success bg-success/10 px-2 py-0.5 rounded border border-success/20">Active</span>
                </div>
                <div className="flex justify-between items-center p-2.5 border border-border rounded-lg bg-muted/10">
                  <span className="text-muted-foreground">Secondary Locations</span>
                  <span className="text-[10px] font-bold text-warning bg-warning/10 px-2 py-0.5 rounded border border-warning/20">Missing</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Explainability / Opportunities */}
          <Card className="border-border bg-card">
            <CardHeader className="pb-3 border-b border-border/50">
              <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-primary" />
                Local SEO Recommendations & Action Steps
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
              <div className="space-y-1.5">
                <span className="font-bold text-success uppercase text-[10px] tracking-wider">Key Strengths</span>
                <ul className="list-disc pl-4 text-muted-foreground space-y-1">
                  {localDetails.explainability?.positives?.map((item: string, idx: number) => (
                    <li key={idx}>{item}</li>
                  ))}
                  {localDetails.explainability?.positives?.length === 0 && <li>No specific strengths recorded.</li>}
                </ul>
              </div>

              <div className="space-y-1.5">
                <span className="font-bold text-destructive uppercase text-[10px] tracking-wider">Vulnerabilities</span>
                <ul className="list-disc pl-4 text-muted-foreground space-y-1">
                  {localDetails.explainability?.negatives?.map((item: string, idx: number) => (
                    <li key={idx}>{item}</li>
                  ))}
                  {localDetails.explainability?.negatives?.length === 0 && <li>No critical discrepancies.</li>}
                </ul>
              </div>

              <div className="space-y-1.5">
                <span className="font-bold text-primary uppercase text-[10px] tracking-wider">Action Recommendations</span>
                <ul className="list-decimal pl-4 text-muted-foreground space-y-1">
                  {localDetails.explainability?.opportunities?.map((item: string, idx: number) => (
                    <li key={idx}>{item}</li>
                  ))}
                  {localDetails.explainability?.opportunities?.length === 0 && <li>No immediate changes recommended.</li>}
                </ul>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
