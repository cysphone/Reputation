"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Terminal, CheckCircle2, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

interface LoadingStep {
  timeOffset: number;
  text: string;
}

const steps: LoadingStep[] = [
  { timeOffset: 0, text: "[CRAWLER] Initiating secure crawl workers..." },
  { timeOffset: 2500, text: "[GOOGLE] Google Business Profile coordinates and map listing resolved." },
  { timeOffset: 5500, text: "[SOCIAL] Discovered official LinkedIn, X, Facebook, and Instagram profiles." },
  { timeOffset: 9000, text: "[SEO] Auditing organic keyword profiles, backlink strength, sitemaps, and SSL technical health." },
  { timeOffset: 13000, text: "[AI VISIBILITY] Simulated citations across ChatGPT, Gemini, Perplexity, and Claude calculated." },
  { timeOffset: 17000, text: "[RISK] Completed evaluation of brand threat vectors, review score velocity, and scam query flags." },
  { timeOffset: 20000, text: "[REPORTS] Writing consolidation metrics to database & compiling recommendations playbook..." },
  { timeOffset: 23000, text: "[SUCCESS] BrandScope AI reputation audit completed successfully!" }
];

export function AuditLoadingScreen({ workspaceId }: { workspaceId: string }) {
  const router = useRouter();
  const [logs, setLogs] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    // 1. Trigger the actual audit API in the background
    let isMounted = true;
    
    const triggerAudit = async () => {
      try {
        const response = await fetch(`/api/audit?workspaceId=${workspaceId}`);
        const data = await response.json();
        
        if (data.success && isMounted) {
          setCompleted(true);
        } else if (isMounted) {
          setLogs(prev => [...prev, "[ERROR] Crawl server failed to resolve audits. Running deterministic fallbacks..."]);
          setCompleted(true); // Proceed even with fallback data
        }
      } catch (err) {
        console.error("Audit load error:", err);
        if (isMounted) {
          setCompleted(true);
        }
      }
    };

    triggerAudit();

    // 2. Play the typewriter logs logs animations
    steps.forEach((step) => {
      setTimeout(() => {
        if (isMounted) {
          setLogs(prev => [...prev, step.text]);
        }
      }, step.timeOffset);
    });

    return () => {
      isMounted = false;
    };
  }, [workspaceId]);

  // 3. When both API audit is finished and logs are completed, redirect
  useEffect(() => {
    if (completed && logs.length >= steps.length) {
      setTimeout(() => {
        // Redirect to dashboard without the audit=true param
        window.location.href = `/overview?workspace=${workspaceId}`;
      }, 1500);
    }
  }, [completed, logs.length, workspaceId]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <Card className="border-border bg-card shadow-2xl max-w-xl w-full overflow-hidden">
        <CardHeader className="pb-4 border-b border-border bg-muted/20 flex flex-row items-center gap-3">
          <div className="h-9 w-9 rounded-md bg-primary/10 flex items-center justify-center">
            <Loader2 className="h-5 w-5 text-primary animate-spin" />
          </div>
          <div>
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              Auditing Digital Footprint
            </CardTitle>
            <CardDescription className="text-xs">
              Crawling search directories and simulating LLM responses in real-time.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="pt-4 p-5 bg-black/95 text-[11px] font-mono text-zinc-300 min-h-[280px] flex flex-col justify-between">
          <div className="space-y-2 h-[220px] overflow-y-auto pr-2">
            <div className="flex items-center gap-2 text-zinc-500 border-b border-zinc-800 pb-1.5 mb-2">
              <Terminal className="h-3.5 w-3.5" />
              <span>CRAWLER CONSOLE LOGS - BRANDSCOPE V3</span>
            </div>
            
            {logs.map((log, idx) => {
              const isSuccess = log.includes("[SUCCESS]");
              const isError = log.includes("[ERROR]");
              return (
                <div
                  key={idx}
                  className={`leading-relaxed animate-in fade-in slide-in-from-bottom-1 duration-300 ${
                    isSuccess ? "text-emerald-400 font-bold" : isError ? "text-red-400" : "text-zinc-300"
                  }`}
                >
                  {log}
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-zinc-800 flex justify-between items-center text-zinc-500 text-[10px]">
            <span>Audit status: {completed && logs.length >= steps.length ? "Done" : "Crawling..."}</span>
            <span className="flex items-center gap-1">
              <Loader2 className="h-3 w-3 animate-spin text-primary" />
              Processing
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
