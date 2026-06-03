import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import prisma from "@/lib/prisma/client";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { ShieldCheck, ShieldAlert, ZapOff, ThumbsDown, HelpCircle, ArrowDownToLine } from "lucide-react";
import { cn } from "@/lib/utils";

export default async function RiskPage({ searchParams }: { searchParams: Promise<{ workspace?: string }> }) {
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

  // Fetch V3 risk data from ReputationScoreHistory
  const latestHistory = await prisma.reputationScoreHistory.findFirst({
    where: { workspaceId: activeWorkspace.id },
    orderBy: { createdAt: 'desc' }
  });

  const details = latestHistory?.details as any || {};
  const riskDetails = details.risk || {};
  const signals = riskDetails.signals || {};
  const factors = signals.factors || [];
  const explainability = riskDetails.explainability || { positives: [], negatives: [], opportunities: [] };

  const hasData = !!latestHistory;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Risk Intelligence V3</h2>
        <p className="text-muted-foreground mt-1">
          Monitor brand vulnerabilities, negative news events, indexing dropouts, and customer controversies.
        </p>
      </div>

      {!hasData ? (
        <Card className="border-dashed border-2 bg-muted/20">
          <CardContent className="h-64 flex flex-col items-center justify-center text-center p-6">
            <h3 className="text-xl font-semibold mb-2">No Risk Data Available</h3>
            <p className="text-muted-foreground max-w-md">
              We haven't gathered Risk intelligence for this brand yet. Try running an audit from the dashboard.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Risk Level Widgets */}
          <div className="grid gap-6 md:grid-cols-3">
            <Card className="md:col-span-2 border-border/50 bg-card/40 backdrop-blur-md relative overflow-hidden">
              <CardHeader>
                <CardTitle>Risk Exposure Diagnostics</CardTitle>
                <CardDescription>Reputation security health score. (Higher score = lower risk exposure).</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col md:flex-row md:items-center justify-between gap-8 pt-4">
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-muted-foreground uppercase tracking-widest">Brand Safety Score</span>
                  <div className="text-6xl font-black text-foreground mt-2">{riskDetails.score || 0}/100</div>
                  <Progress value={riskDetails.score || 0} className="h-2.5 w-64 mt-4" />
                </div>
                <div className="flex flex-col items-start md:items-center justify-center p-6 bg-muted/40 border rounded-xl w-full md:w-56 text-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Current Risk Level</span>
                  <span className={cn(
                    "text-3xl font-black uppercase mt-2 px-4 py-1.5 rounded-xl border",
                    riskDetails.riskLevel === "LOW" && "bg-success/15 border-success/30 text-success",
                    riskDetails.riskLevel === "MODERATE" && "bg-warning/15 border-warning/30 text-warning",
                    riskDetails.riskLevel === "HIGH" && "bg-destructive/15 border-destructive/30 text-destructive",
                    riskDetails.riskLevel === "CRITICAL" && "bg-destructive/25 border-destructive/50 text-destructive animate-pulse"
                  )}>
                    {riskDetails.riskLevel}
                  </span>
                  <span className="text-[9px] text-muted-foreground mt-3 leading-tight">Confidence rating: {riskDetails.confidence}%</span>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/50 bg-card/40 backdrop-blur-md">
              <CardHeader>
                <CardTitle>Risk Classes</CardTitle>
                <CardDescription>Security threshold bands.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3.5 text-xs">
                {[
                  { label: "Low Risk", range: "90-100", active: riskDetails.riskLevel === "LOW", color: "text-success bg-success/10" },
                  { label: "Moderate Risk", range: "60-89", active: riskDetails.riskLevel === "MODERATE", color: "text-warning bg-warning/10" },
                  { label: "High Risk", range: "30-59", active: riskDetails.riskLevel === "HIGH", color: "text-destructive bg-destructive/10" },
                  { label: "Critical Risk", range: "0-29", active: riskDetails.riskLevel === "CRITICAL", color: "text-destructive bg-destructive/20 font-bold" },
                ].map(band => (
                  <div key={band.label} className={cn(
                    "flex justify-between items-center p-2.5 rounded-lg border border-transparent",
                    band.active ? `${band.color} border-border/80` : "bg-muted/10 text-muted-foreground"
                  )}>
                    <span>{band.label}</span>
                    <span>{band.range}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Evaluated Factors list */}
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle>Security Factor Checklist</CardTitle>
              <CardDescription>Specific triggers monitored to safeguard entity reputation.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {factors.map((factor: any, idx: number) => {
                const isClean = !factor.detected;
                return (
                  <div key={idx} className="p-4 bg-muted/20 border rounded-lg flex gap-4">
                    <div className="mt-0.5">
                      {isClean ? (
                        <ShieldCheck className="h-6 w-6 text-success" />
                      ) : (
                        <ShieldAlert className="h-6 w-6 text-destructive" />
                      )}
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between items-center w-full">
                        <h4 className="text-xs font-bold text-foreground">{factor.name}</h4>
                        {!isClean && (
                          <span className={cn(
                            "text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded",
                            factor.severity === "CRITICAL" ? "bg-destructive/20 text-destructive animate-pulse" :
                            factor.severity === "HIGH" ? "bg-destructive/10 text-destructive" : "bg-warning/10 text-warning"
                          )}>
                            {factor.severity}
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-muted-foreground leading-snug">{factor.description}</p>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Risk Explainability Section */}
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle>Vulnerability & Risk Analysis</CardTitle>
              <CardDescription>Strategic containment steps compiled from triggers.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-success">Key Protections</h4>
                <ul className="list-disc pl-4 text-xs text-muted-foreground space-y-1.5">
                  {explainability.positives?.map((item: string, idx: number) => (
                    <li key={idx} className="leading-relaxed">{item}</li>
                  ))}
                  {explainability.positives?.length === 0 && <li>None flagged.</li>}
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-destructive">Detected Vulnerabilities</h4>
                <ul className="list-disc pl-4 text-xs text-muted-foreground space-y-1.5">
                  {explainability.negatives?.map((item: string, idx: number) => (
                    <li key={idx} className="leading-relaxed">{item}</li>
                  ))}
                  {explainability.negatives?.length === 0 && <li>No active vulnerabilities.</li>}
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-primary">Containment Recommendations</h4>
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
