import prisma from "@/lib/prisma/client";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Building2 } from "lucide-react";
import { PrintButton } from "@/components/dashboard/print-button";

export default async function ReportPage({ params }: { params: Promise<{ workspaceId: string }> }) {
  const { userId } = await auth();
  
  if (!userId) {
    redirect("/sign-in");
  }

  const resolvedParams = await params;
  const workspace = await prisma.workspace.findUnique({
    where: { id: resolvedParams.workspaceId },
    include: {
      seoMetrics: { orderBy: { createdAt: 'desc' }, take: 1 },
      aiVisibilityMetrics: { orderBy: { createdAt: 'desc' }, take: 1 },
      geoMetrics: { orderBy: { createdAt: 'desc' }, take: 1 },
      competitors: { include: { metrics: { orderBy: { createdAt: 'desc' }, take: 1 } } },
      recommendations: { orderBy: { createdAt: 'desc' }, take: 3 },
      scoreHistory: { orderBy: { createdAt: 'desc' }, take: 1 },
    }
  });

  if (!workspace) {
    return <div>Workspace not found</div>;
  }

  const score = workspace.scoreHistory?.[0]?.overallScore || 0;
  const seo = workspace.seoMetrics?.[0];
  const ai = workspace.aiVisibilityMetrics?.[0];
  const geo = workspace.geoMetrics?.[0];

  return (
    <div className="min-h-screen bg-white text-black p-8 md:p-16 max-w-5xl mx-auto print:p-0 print:max-w-full">
      <div className="flex justify-between items-center border-b pb-6 mb-10 print:hidden">
        <h1 className="text-2xl font-bold">BrandScope Report Preview</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground bg-muted px-3 py-1.5 rounded-md">
            Tip: Click Print, then change Destination to "Save as PDF"
          </span>
          <PrintButton />
        </div>
      </div>

      {/* Print/PDF Body */}
      <div className="space-y-12">
        {/* Cover Section */}
        <header className="text-center space-y-6 py-20 border-b-4 border-primary">
          <div className="inline-flex items-center justify-center p-4 bg-primary/10 rounded-full mb-6">
            <Building2 className="w-16 h-16 text-primary" />
          </div>
          <h1 className="text-5xl font-black tracking-tight uppercase">Executive Report</h1>
          <h2 className="text-3xl font-semibold text-gray-600">{workspace.name}</h2>
          <p className="text-gray-500 font-medium">{workspace.websiteUrl || 'Digital Reputation Audit'}</p>
          <div className="text-sm text-gray-400 pt-10">
            Generated on {new Date().toLocaleDateString()}
          </div>
        </header>

        {/* Executive Summary */}
        <section>
          <h3 className="text-2xl font-bold border-b pb-2 mb-6 text-primary">1. Executive Summary</h3>
          <div className="flex items-center gap-8 bg-gray-50 p-8 rounded-xl border">
            <div className="text-center">
              <div className="text-6xl font-black text-primary mb-2">{score}</div>
              <div className="text-sm font-bold uppercase tracking-wider text-gray-500">Reputation Score</div>
            </div>
            <div className="flex-1 text-lg text-gray-700">
              The overall reputation score reflects a weighted calculation of the three core pillars of digital presence: 
              <br /><br />
              <strong>1. SEO Health (40%):</strong> Organic traffic capability and keyword authority.<br />
              <strong>2. AI Visibility (35%):</strong> Brand sentiment and presence within generative AI overviews.<br />
              <strong>3. GEO Readiness (25%):</strong> Generative Engine Optimization readiness, including schema markup and citation parity.
              <br /><br />
              A score of {score}/100 indicates that your brand has {score > 70 ? 'strong' : 'moderate'} digital presence but requires strategic adjustments.
            </div>
          </div>
        </section>

        {/* Breakdown */}
        <section className="grid grid-cols-3 gap-6 page-break-inside-avoid">
          <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
            <h4 className="font-bold text-gray-500 mb-4">SEO Health</h4>
            <div className="text-4xl font-bold mb-2">{seo?.healthScore || 0}</div>
            <div className="text-sm text-gray-600">Organic Traffic: {seo?.traffic || 0}</div>
            <div className="text-sm text-gray-600">Keywords: {seo?.keywords || 0}</div>
          </div>
          <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
            <h4 className="font-bold text-gray-500 mb-4">AI Visibility</h4>
            <div className="text-4xl font-bold mb-2">{ai?.score || 0}</div>
            <div className="text-sm text-gray-600">Sentiment: {ai?.sentiment || 'NEUTRAL'}</div>
          </div>
          <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
            <h4 className="font-bold text-gray-500 mb-4">GEO Readiness</h4>
            <div className="text-4xl font-bold mb-2">{geo?.geoScore || 0}</div>
            <div className="text-sm text-gray-600">AEO Score: {geo?.aeoScore || 0}</div>
          </div>
        </section>

        {/* Recommendations */}
        <section className="page-break-before-always pt-10">
          <h3 className="text-2xl font-bold border-b pb-2 mb-6 text-primary">2. Strategic Action Plan</h3>
          <div className="space-y-6">
            {workspace.recommendations?.map((rec, i) => (
              <div key={rec.id} className="border p-6 rounded-xl">
                <div className="flex justify-between items-start mb-3">
                  <h4 className="text-xl font-bold">{i + 1}. {rec.title}</h4>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${rec.priority === 'HIGH' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'}`}>
                    {rec.priority} PRIORITY
                  </span>
                </div>
                <p className="text-gray-700 mb-4">{rec.description}</p>
                <div className="flex gap-4 text-sm text-gray-600">
                  <span><strong>Impact:</strong> {rec.impact}</span>
                  <span><strong>Timeline:</strong> {rec.timeline}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Competitor Analysis */}
        {workspace.competitors && workspace.competitors.length > 0 && (
          <section className="page-break-before-always pt-10">
            <h3 className="text-2xl font-bold border-b pb-2 mb-6 text-primary">3. Competitor Gap Analysis</h3>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-100">
                  <th className="p-4 border-b font-bold">Competitor</th>
                  <th className="p-4 border-b font-bold">SEO Auth</th>
                  <th className="p-4 border-b font-bold">AI Vis</th>
                  <th className="p-4 border-b font-bold">GEO</th>
                </tr>
              </thead>
              <tbody>
                {workspace.competitors.map((comp) => {
                  const m = comp.metrics?.[0];
                  return (
                    <tr key={comp.id} className="border-b">
                      <td className="p-4 font-medium">{comp.name}</td>
                      <td className="p-4">{m?.seoAuthority || 0}</td>
                      <td className="p-4">{m?.aiVisibility || 0}</td>
                      <td className="p-4">{m?.geoScore || 0}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </section>
        )}
      </div>
      
      {/* Print only styles inline */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .page-break-inside-avoid { page-break-inside: avoid; }
          .page-break-before-always { page-break-before: always; }
        }
      `}} />
    </div>
  );
}
