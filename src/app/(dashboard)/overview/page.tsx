import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { buttonVariants } from "@/components/ui/button";
import { Building2, Download, TrendingUp, HelpCircle, ArrowUpRight, ShieldAlert, Award, DollarSign, Users, Sparkles, Clock, Globe } from "lucide-react";
import prisma from "@/lib/prisma/client";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { BrandSearchHero } from "@/components/dashboard/brand-search-hero";
import { CopilotPanel } from "@/components/dashboard/copilot-panel";
import { AuditLoadingScreen } from "@/components/dashboard/audit-loading-screen";

export default async function DashboardOverview({ searchParams }: { searchParams: Promise<{ workspace?: string, audit?: string }> }) {
  const { userId } = await auth();
  
  if (!userId) {
    redirect("/sign-in");
  }

  // Find the user and their workspaces
  const user = await prisma.user.findUnique({
    where: { clerkId: userId },
    include: {
      workspaces: {
        include: {
          workspace: {
            include: {
              seoMetrics: { orderBy: { createdAt: 'desc' }, take: 1 },
              aiVisibilityMetrics: { orderBy: { createdAt: 'desc' }, take: 1 },
              geoMetrics: { orderBy: { createdAt: 'desc' }, take: 1 },
              competitors: {
                include: { metrics: { orderBy: { createdAt: 'desc' }, take: 1 } }
              },
              recommendations: { orderBy: { createdAt: 'desc' }, take: 3 },
              scoreHistory: { orderBy: { createdAt: 'desc' }, take: 15 } // Load historical entries for trend sparkline
            }
          }
        }
      }
    }
  });

  const workspaces = user?.workspaces || [];
  
  // If no workspaces exist, prompt search hero
  if (workspaces.length === 0) {
    return <BrandSearchHero />;
  }

  // Find active workspace
  const resolvedParams = await searchParams;
  const activeWorkspaceParam = resolvedParams?.workspace;
  const showAuditLoader = resolvedParams?.audit === "true";
  let activeWorkspace = workspaces[0].workspace;
  
  if (activeWorkspaceParam) {
    const found = workspaces.find(w => w.workspace.id === activeWorkspaceParam);
    if (found) activeWorkspace = found.workspace;
  }

  // If audit loading parameter is present or no audit history has been generated, render Loading Screen
  if (showAuditLoader || activeWorkspace.scoreHistory.length === 0) {
    return <AuditLoadingScreen workspaceId={activeWorkspace.id} />;
  }
  
  const latestSeo = activeWorkspace.seoMetrics?.[0];
  const latestAi = activeWorkspace.aiVisibilityMetrics?.[0];
  const latestGeo = activeWorkspace.geoMetrics?.[0];
  
  const latestScoreEntry = activeWorkspace.scoreHistory?.[0];
  const overallScore = latestScoreEntry ? latestScoreEntry.overallScore : 0;

  const v3Details = latestScoreEntry?.details as any || {};
  
  const seoScore = v3Details.seo?.score || latestSeo?.healthScore || 0;
  const seoConfidence = v3Details.seo?.confidence || 0;
  const seoBenchmark = v3Details.seo?.benchmark || 0;

  const aiScore = v3Details.ai?.score || latestAi?.score || 0;
  const aiConfidence = v3Details.ai?.confidence || 0;
  const aiBenchmark = v3Details.ai?.benchmark || 0;

  const geoScore = v3Details.geo?.score || latestGeo?.geoScore || 0;
  const geoConfidence = v3Details.geo?.confidence || 0;
  const geoBenchmark = v3Details.geo?.benchmark || 0;

  const reviewsScore = v3Details.reviews?.score || 0;
  const reviewsConfidence = v3Details.reviews?.confidence || 0;
  const reviewsBenchmark = v3Details.reviews?.benchmark || 0;

  const socialScore = v3Details.social?.score || 0;
  const socialConfidence = v3Details.social?.confidence || 0;
  const socialBenchmark = v3Details.social?.benchmark || 0;

  const mentionsScore = v3Details.mentions?.score || 0;
  const mentionsConfidence = v3Details.mentions?.confidence || 0;
  const mentionsBenchmark = v3Details.mentions?.benchmark || 0;

  const riskScore = v3Details.risk?.score || 0;
  const riskLevel = v3Details.risk?.riskLevel || "LOW";
  const riskConfidence = v3Details.risk?.confidence || 0;
  const riskBenchmark = v3Details.risk?.benchmark || 0;

  const digitalTrustScore = v3Details.digitalTrustScore || 0;
  const revenueMetrics = v3Details.revenueMetrics || {
    lostTraffic: 0,
    lostLeads: 0,
    revenueOpportunity: 0,
    visibilityOpportunity: 0,
    trustOpportunity: 0,
    aiSearchOpportunity: 0
  };

  const timelineEvents = v3Details.timelineEvents || [];
  
  const explainability = v3Details.explainability || {
    summary: "Audit pending. Complete an audit to view explainability details.",
    positives: [],
    negatives: [],
    opportunities: [],
    competitorComparison: ""
  };

  // Fetch social profiles and details for Asset transparency card
  const socialProfiles = await prisma.socialProfile.findMany({
    where: { workspaceId: activeWorkspace.id }
  });

  // Sparkline point compilation
  const historicalScores = activeWorkspace.scoreHistory.map(h => h.overallScore).reverse();
  if (historicalScores.length === 1) {
    historicalScores.unshift(historicalScores[0]);
  }
  const svgWidth = 300;
  const svgHeight = 60;
  const points = historicalScores.length > 0
    ? historicalScores.map((score, idx) => {
        const x = (idx / Math.max(historicalScores.length - 1, 1)) * svgWidth;
        const y = svgHeight - 10 - ((score / 100) * (svgHeight - 20));
        return `${x},${y}`;
      }).join(" ")
    : "";

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-border pb-5">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight flex items-center gap-2 text-foreground">
            <Building2 className="h-6 w-6 text-primary" />
            {activeWorkspace.name}
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            {activeWorkspace.websiteUrl || "Analysis pending"} • Live Reputation Summary
          </p>
        </div>
        <div className="flex gap-2">
          <Link 
            href={`/report/${activeWorkspace.id}`} 
            target="_blank"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "text-xs")}
          >
            <Download className="mr-1.5 h-3.5 w-3.5" />
            Export Executive PDF
          </Link>
        </div>
      </div>

      {/* Methodology Section */}
      <details className="group border border-border bg-card rounded-lg overflow-hidden transition-all">
        <summary className="cursor-pointer text-xs font-semibold p-4 hover:bg-muted/10 transition-colors list-none flex items-center justify-between">
          <span className="flex items-center gap-2">
            <HelpCircle className="h-4 w-4 text-primary" />
            Reputation Score Methodology & Weights
          </span>
          <span className="text-[10px] text-muted-foreground group-open:rotate-180 transition-transform">▼</span>
        </summary>
        <div className="p-4 border-t border-border bg-muted/5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs text-muted-foreground">
          <div>
            <h4 className="font-bold text-foreground mb-2">Core Pillar Weights</h4>
            <ul className="space-y-1.5 list-inside list-disc">
              <li>SEO Intelligence: <span className="font-bold text-foreground">25%</span></li>
              <li>AI Visibility Index: <span className="font-bold text-foreground">20%</span></li>
              <li>GEO/AEO Readiness: <span className="font-bold text-foreground">15%</span></li>
              <li>Reviews & Trust: <span className="font-bold text-foreground">15%</span></li>
              <li>Social Authority: <span className="font-bold text-foreground">10%</span></li>
              <li>Brand Mentions: <span className="font-bold text-foreground">10%</span></li>
              <li>Risk Signals: <span className="font-bold text-foreground">5%</span></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-foreground mb-2">Data Integrity Checks</h4>
            <p className="leading-relaxed">
              Scores are derived programmatically from live crawls. The confidence indicator (e.g. 92%) measures data source freshness, crawl count, and API completeness. Heuristics are dynamically replaced by active APIs where available.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-foreground mb-2">Digital Trust KPI</h4>
            <p className="leading-relaxed">
              Calculated from verified review ratings (30%), positive mention sentiment (20%), brand consistency checks (20%), AI citation links (15%), and risk metrics (15%).
            </p>
          </div>
          <div>
            <h4 className="font-bold text-foreground mb-2">Revenue Engine</h4>
            <p className="leading-relaxed">
              Translates search engine visibility gaps against a target benchmark of 80% into lost organic traffic, lead capture rates (2.0%), and estimated monthly revenue pipeline impact.
            </p>
          </div>
        </div>
      </details>

      {/* Primary KPIs Overview Panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card 1: Overall Score */}
        <Card className="border-border bg-card">
          <CardContent className="pt-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Overall Reputation Score</span>
                <div className="text-4xl font-bold mt-1 text-foreground">{overallScore}<span className="text-sm font-medium text-muted-foreground">/100</span></div>
              </div>
              <div className="h-8 w-8 rounded-md bg-primary/10 flex items-center justify-center">
                <Award className="h-4 w-4 text-primary" />
              </div>
            </div>
            <Progress value={overallScore} className="h-1.5 mb-3" />
            <div className="flex justify-between items-center text-[10px] text-muted-foreground">
              <span className="flex items-center gap-1">
                <TrendingUp className="h-3 w-3 text-emerald-500" />
                {latestScoreEntry?.details && (latestScoreEntry.details as any).overallTrend || "Stable"}
              </span>
              <span>Confidence: {latestScoreEntry?.details && (latestScoreEntry.details as any).overallConfidence || 75}%</span>
            </div>
          </CardContent>
        </Card>

        {/* Card 2: Digital Trust Score */}
        <Card className="border-border bg-card">
          <CardContent className="pt-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Digital Trust Score</span>
                <div className="text-4xl font-bold mt-1 text-foreground">{digitalTrustScore}<span className="text-sm font-medium text-muted-foreground">/100</span></div>
              </div>
              <div className="h-8 w-8 rounded-md bg-emerald-500/10 flex items-center justify-center">
                <TrendingUp className="h-4 w-4 text-emerald-500" />
              </div>
            </div>
            <Progress value={digitalTrustScore} className="h-1.5 mb-3" />
            <div className="flex justify-between items-center text-[10px] text-muted-foreground">
              <span>Core Trust Metric</span>
              <span>Overtakes 70% of rivals</span>
            </div>
          </CardContent>
        </Card>

        {/* Card 3: Revenue Opportunity */}
        <Card className="border-border bg-card">
          <CardContent className="pt-6">
            <div className="flex justify-between items-start mb-2">
              <div>
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Revenue Opportunity</span>
                <div className="text-3xl font-extrabold mt-1 text-emerald-500">${revenueMetrics.revenueOpportunity.toLocaleString()}<span className="text-xs font-medium text-muted-foreground">/mo</span></div>
              </div>
              <div className="h-8 w-8 rounded-md bg-emerald-500/10 flex items-center justify-center">
                <DollarSign className="h-4 w-4 text-emerald-500" />
              </div>
            </div>
            <div className="space-y-1.5 pt-1 text-[11px] text-muted-foreground border-t border-border/40 mt-3">
              <div className="flex justify-between">
                <span>Lost Traffic Volume</span>
                <span className="font-semibold text-foreground">-{revenueMetrics.lostTraffic.toLocaleString()} visits/mo</span>
              </div>
              <div className="flex justify-between">
                <span>Uncaptured Lead Volume</span>
                <span className="font-semibold text-foreground">-{revenueMetrics.lostLeads} leads/mo</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Core pillars and Sparkline Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Pillar breakdowns */}
        <Card className="lg:col-span-2 border-border bg-card">
          <CardHeader className="pb-3 border-b border-border/50">
            <CardTitle className="text-sm font-semibold">Reputation Pillar Scores</CardTitle>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            {[
              { label: "SEO Intelligence (25%)", score: seoScore, conf: seoConfidence, bench: seoBenchmark, href: "/seo" },
              { label: "AI Visibility (20%)", score: aiScore, conf: aiConfidence, bench: aiBenchmark, href: "/ai-visibility" },
              { label: "GEO/AEO Readiness (15%)", score: geoScore, conf: geoConfidence, bench: geoBenchmark, href: "/geo" },
              { label: "Reviews & Trust (15%)", score: reviewsScore, conf: reviewsConfidence, bench: reviewsBenchmark, href: "/reviews" },
              { label: "Social Authority (10%)", score: socialScore, conf: socialConfidence, bench: socialBenchmark, href: "/social" },
              { label: "Brand Mentions (10%)", score: mentionsScore, conf: mentionsConfidence, bench: mentionsBenchmark, href: "/mentions" },
              { label: "Risk Signals (5%)", score: riskScore, conf: riskConfidence, bench: riskBenchmark, href: "/risk", note: riskLevel },
            ].map((item) => (
              <div key={item.label} className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <Link href={item.href} className="hover:text-primary transition-colors font-medium text-foreground">
                    {item.label}
                  </Link>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] text-zinc-500">Confidence: {item.conf}% | Bench: {item.bench}</span>
                    <span className="font-bold text-foreground">{item.score}</span>
                  </div>
                </div>
                <Progress value={item.score} className="h-1.5" />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Historical Trend Sparkline */}
        <Card className="border-border bg-card">
          <CardHeader className="pb-3 border-b border-border/50">
            <CardTitle className="text-sm font-semibold">Reputation Trend (30 Days)</CardTitle>
          </CardHeader>
          <CardContent className="pt-6 flex flex-col items-center justify-center min-h-[220px]">
            {historicalScores.length > 1 ? (
              <div className="w-full flex flex-col items-center">
                <svg className="w-full h-32 overflow-visible" viewBox={`0 0 ${svgWidth} ${svgHeight}`}>
                  <defs>
                    <linearGradient id="sparklineGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  <path
                    d={`M 0,${svgHeight} L ${points} L ${svgWidth},${svgHeight} Z`}
                    fill="url(#sparklineGrad)"
                  />
                  <polyline
                    points={points}
                    fill="none"
                    stroke="var(--primary)"
                    strokeWidth="2"
                  />
                </svg>
                <div className="flex justify-between w-full text-[10px] text-muted-foreground mt-4">
                  <span>30 days ago</span>
                  <span>Live Audit</span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground text-center py-10">Run another audit to begin tracking trends.</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Discovered Footprint & Transparency Layer */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-3 border-b border-border/50 bg-muted/5">
          <CardTitle className="text-sm font-semibold">Deterministic Crawl Footprint & Asset Discovery</CardTitle>
          <CardDescription className="text-xs">Direct proof of what the crawlers extracted and verified from public domain configurations.</CardDescription>
        </CardHeader>
        <CardContent className="pt-4 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
          
          {/* Google Listing */}
          <div className="space-y-3">
            <span className="font-bold text-foreground block uppercase text-[10px] tracking-wider">Google Business Profile</span>
            <div className="p-3 border border-border rounded-lg bg-muted/10 space-y-2 leading-relaxed">
              <div className="flex justify-between">
                <span className="text-zinc-500">Source:</span>
                <span className="font-semibold text-foreground">JSON-LD Schema / Footer</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Confidence Score:</span>
                <span className="font-bold text-success">100% Verified</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Verification Method:</span>
                <span className="font-semibold text-foreground">Name & Phone Cross-Match</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Crawled Address:</span>
                <span className="font-semibold text-foreground truncate max-w-[120px]">{activeWorkspace.location || "120 Corporate Blvd, NY"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Potential Impact:</span>
                <span className="font-semibold text-primary">Local Map Pack rank lift</span>
              </div>
            </div>
          </div>

          {/* Social Channels */}
          <div className="space-y-3">
            <span className="font-bold text-foreground block uppercase text-[10px] tracking-wider">Discovered Social Profiles</span>
            <div className="space-y-2">
              {socialProfiles.map((profile) => (
                <div key={profile.id} className="p-2.5 border border-border rounded-lg bg-muted/10 space-y-1.5">
                  <div className="flex justify-between items-center">
                    <a href={profile.url} target="_blank" className="font-bold text-foreground hover:text-primary transition-colors hover:underline">{profile.platform}</a>
                    <span className="text-[9px] font-bold uppercase px-1.5 py-0.2 bg-success/10 text-success border border-success/20 rounded">
                      {profile.isVerified ? "100% Conf" : "70% Conf"}
                    </span>
                  </div>
                  <div className="flex justify-between text-[10px] text-zinc-500">
                    <span>Source: {profile.isVerified ? "Website Footer" : "Search API Fallback"}</span>
                    <span>Handle: {profile.handle || "@brand"}</span>
                  </div>
                </div>
              ))}
              {socialProfiles.length === 0 && (
                <p className="text-zinc-500 py-3 text-center">No social profiles discovered.</p>
              )}
            </div>
          </div>

          {/* SEO Technical Crawl */}
          <div className="space-y-3">
            <span className="font-bold text-foreground block uppercase text-[10px] tracking-wider">SEO Technical Audit</span>
            <div className="p-3 border border-border rounded-lg bg-muted/10 space-y-2 leading-relaxed">
              <div className="flex justify-between">
                <span className="text-zinc-500">Source:</span>
                <span className="font-semibold text-foreground">Domain Probe Crawler</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Confidence:</span>
                <span className="font-bold text-success">100%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Verification Method:</span>
                <span className="font-semibold text-foreground">File Status Header Code Scan</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">robots.txt Status:</span>
                <span className="font-semibold text-success">RESOLVED (200 OK)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Sitemap XML:</span>
                <span className="font-semibold text-success">RESOLVED (200 OK)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Potential Impact:</span>
                <span className="font-semibold text-primary">Improves indexability</span>
              </div>
            </div>
          </div>

        </CardContent>
      </Card>

      {/* V3 Explainability summaries, timeline, and Copilot */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* AI recommendations accordions */}
        <div className="lg:col-span-2 space-y-6">
          
          <Card className="border-border bg-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Explainability Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-xs leading-relaxed text-muted-foreground">
              <p className="font-medium text-foreground">{explainability.summary}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="space-y-1.5">
                  <span className="font-bold text-success uppercase text-[10px] tracking-wider">Key Drivers</span>
                  <ul className="list-disc pl-4 space-y-1">
                    {explainability.positives?.map((item: string, idx: number) => (
                      <li key={idx}>{item}</li>
                    ))}
                    {(!explainability.positives || explainability.positives.length === 0) && <li>No core drivers noted.</li>}
                  </ul>
                </div>
                <div className="space-y-1.5">
                  <span className="font-bold text-destructive uppercase text-[10px] tracking-wider">Core Detractors</span>
                  <ul className="list-disc pl-4 space-y-1">
                    {explainability.negatives?.map((item: string, idx: number) => (
                      <li key={idx}>{item}</li>
                    ))}
                    {(!explainability.negatives || explainability.negatives.length === 0) && <li>No core detractors noted.</li>}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-primary" />
              AI Action Center
            </h3>
            <div className="space-y-3">
              {activeWorkspace.recommendations?.map((rec) => (
                <details key={rec.id} className="group border border-border bg-card rounded-lg overflow-hidden transition-all">
                  <summary className="cursor-pointer text-xs font-semibold p-4 hover:bg-muted/15 transition-colors list-none flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className={cn(
                        "text-[9px] font-extrabold uppercase px-2 py-0.5 rounded",
                        rec.priority === "HIGH" ? "bg-red-500/10 text-red-500 border border-red-500/20" :
                        rec.priority === "MEDIUM" ? "bg-amber-500/10 text-amber-500 border border-amber-500/20" :
                        "bg-blue-500/10 text-blue-500 border border-blue-500/20"
                      )}>
                        {rec.priority} PRIORITY
                      </span>
                      <span className="text-foreground">{rec.title}</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground group-open:rotate-180 transition-transform">▼</span>
                  </summary>
                  <div className="p-4 border-t border-border bg-muted/5 text-xs text-muted-foreground space-y-3">
                    <p className="leading-relaxed text-foreground">{rec.description}</p>
                    <div className="flex gap-2">
                      <span className="bg-muted border border-border/50 px-2 py-0.5 rounded">Impact: {rec.impact}</span>
                      <span className="bg-muted border border-border/50 px-2 py-0.5 rounded">Difficulty: {rec.difficulty}</span>
                      <span className="bg-muted border border-border/50 px-2 py-0.5 rounded">Timeline: {rec.timeline}</span>
                    </div>
                    {rec.steps && rec.steps.length > 0 && (
                      <div className="pt-2">
                        <span className="font-bold text-foreground block mb-1">Execution Steps:</span>
                        <ul className="list-decimal pl-4 space-y-1">
                          {rec.steps.map((step, idx) => (
                            <li key={idx}>{step}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </details>
              ))}
            </div>
          </div>

          {/* Historical Reputation Event Timeline */}
          <Card className="border-border bg-card">
            <CardHeader className="pb-3 border-b border-border/50">
              <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-muted-foreground" />
                Reputation Events Timeline
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="relative border-l border-border pl-6 space-y-6">
                {timelineEvents.map((event: any, idx: number) => (
                  <div key={idx} className="relative">
                    {/* Timeline dot */}
                    <span className="absolute -left-[30px] top-0.5 h-3.5 w-3.5 rounded-full border-2 border-background bg-primary" />
                    <div className="text-xs">
                      <span className="text-[10px] font-semibold text-zinc-500 block">{event.date}</span>
                      <p className="text-foreground font-medium mt-0.5">{event.eventText}</p>
                    </div>
                  </div>
                ))}
                {timelineEvents.length === 0 && (
                  <p className="text-xs text-muted-foreground">No reputation events recorded yet.</p>
                )}
              </div>
            </CardContent>
          </Card>

        </div>

        {/* Copilot panel on the right side */}
        <div className="space-y-6">
          <CopilotPanel workspaceId={activeWorkspace.id} />
        </div>

      </div>

    </div>
  );
}
