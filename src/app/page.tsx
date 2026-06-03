import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Activity, ShieldCheck, Target, TrendingUp, BarChart3, ChevronRight, CheckCircle2, MessageCircle, AlertTriangle, Eye, Zap, Search, BrainCircuit, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { auth } from "@clerk/nextjs/server";

export default async function LandingPage() {
  const { userId } = await auth();

  return (
    <div className="flex flex-col min-h-screen bg-background selection:bg-primary/30">
      {/* Navigation */}
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-8">
          <div className="flex items-center gap-2">
            <div className="bg-primary/20 p-2 rounded-lg">
              <Target className="h-6 w-6 text-primary" />
            </div>
            <span className="text-xl font-bold tracking-tight">BrandScope AI</span>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <Link href="#problem" className="hover:text-primary transition-colors">The Problem</Link>
            <Link href="#features" className="hover:text-primary transition-colors">Features</Link>
            <Link href="#how-it-works" className="hover:text-primary transition-colors">How it Works</Link>
          </nav>
          <div className="flex items-center gap-4">
            {userId ? (
              <Link href="/overview">
                <Button className="rounded-full shadow-lg shadow-primary/20">Go to Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link href="/sign-in" className="text-sm font-medium hover:text-primary hidden sm:block">Log in</Link>
                <Link href="/sign-up">
                  <Button className="rounded-full shadow-lg shadow-primary/20">Get Started</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-24 pb-32 lg:pt-36 lg:pb-40">
          <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:50px_50px] pointer-events-none" />
          <div className="absolute left-1/2 top-0 -translate-x-1/2 w-full max-w-3xl h-[400px] bg-primary/20 blur-[120px] rounded-full pointer-events-none" />
          
          <div className="container mx-auto max-w-7xl px-4 md:px-8 relative z-10">
            <div className="flex flex-col items-center text-center space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-1000 fill-mode-both">
              <Badge variant="secondary" className="px-4 py-1.5 rounded-full border-primary/20 bg-primary/10 text-primary hover:bg-primary/20 transition-colors">
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                  Your reputation precedes you.
                </span>
              </Badge>
              
              <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight max-w-4xl text-balance">
                Don't let a single bad review <br className="hidden md:block" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-primary to-indigo-500">
                  destroy your legacy.
                </span>
              </h1>
              
              <p className="text-xl text-muted-foreground max-w-2xl text-balance leading-relaxed">
                In today's digital world, it takes 20 years to build a reputation and 5 minutes to ruin it. BrandScope AI gives you total control over how the world sees your brand.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center gap-4 pt-4">
                <Link href="/sign-up">
                  <Button size="lg" className="rounded-full h-14 px-8 text-base shadow-xl shadow-primary/25 hover:scale-105 transition-transform group">
                    Defend Your Brand <ChevronRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
              </div>
              
              <p className="text-sm text-muted-foreground mt-4 flex items-center gap-4">
                <span className="flex items-center gap-1"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> Start auditing in 60 seconds</span>
                <span className="flex items-center gap-1"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> Powered by Gemini AI</span>
              </p>
            </div>
          </div>
        </section>

        {/* Dashboard Mockup Showcase */}
        <section className="relative -mt-16 pb-24 z-20 px-4 md:px-8 max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-300 fill-mode-both">
          <div className="rounded-2xl border border-border/50 bg-background/50 backdrop-blur-xl shadow-[0_0_50px_-12px_rgba(139,92,246,0.3)] overflow-hidden">
            {/* Fake Browser Header */}
            <div className="h-12 border-b border-border/50 bg-muted/30 flex items-center px-4 gap-2">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/80" />
                <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                <div className="w-3 h-3 rounded-full bg-green-500/80" />
              </div>
              <div className="mx-auto bg-background/50 text-muted-foreground text-xs py-1 px-32 rounded-md border border-border/50 shadow-inner flex items-center justify-center">
                app.brandscope.ai/dashboard
              </div>
            </div>
            
            {/* CSS Dashboard Mockup */}
            <div className="p-6 md:p-10 grid grid-cols-1 lg:grid-cols-3 gap-8 bg-gradient-to-b from-background to-muted/20">
              <div className="lg:col-span-2 space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-2xl font-bold">Social Intelligence</h3>
                    <p className="text-muted-foreground text-sm">Last audited: Just now</p>
                  </div>
                  <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 px-3 py-1">Protected Status</Badge>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: "Overall Score", value: "87", icon: Target, color: "text-primary" },
                    { label: "Engagement", value: "92", icon: Activity, color: "text-blue-500" },
                    { label: "Sentiment", value: "84", icon: MessageCircle, color: "text-green-500" },
                    { label: "Authority", value: "79", icon: ShieldCheck, color: "text-amber-500" },
                  ].map((stat, i) => (
                    <div key={i} className="p-4 rounded-xl border border-border/50 bg-background shadow-sm hover:shadow-md transition-all hover:-translate-y-1 cursor-default">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-xs text-muted-foreground font-medium">{stat.label}</span>
                        <stat.icon className={`w-4 h-4 ${stat.color}`} />
                      </div>
                      <div className="text-3xl font-bold">{stat.value}</div>
                      <div className="w-full bg-muted rounded-full h-1.5 mt-3 overflow-hidden">
                        <div className="bg-primary h-full rounded-full" style={{ width: `${stat.value}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="h-64 rounded-xl border border-border/50 bg-background shadow-sm p-4 flex flex-col group relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <span className="text-sm font-medium mb-4 relative z-10">Reputation Trend (30 Days)</span>
                  <div className="flex-1 flex items-end gap-2 pt-4 relative z-10">
                    {Array.from({ length: 15 }).map((_, i) => (
                      <div key={i} className="flex-1 bg-primary/20 hover:bg-primary/50 rounded-t-sm transition-all cursor-pointer" style={{ height: `${50 + Math.random() * 50}%` }} />
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="space-y-6">
                <div className="p-6 rounded-xl border border-primary/20 bg-primary/5 shadow-lg relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform duration-700"><BarChart3 className="w-24 h-24" /></div>
                  <h4 className="font-semibold text-lg mb-4 relative z-10 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                    AI Action Plan
                  </h4>
                  <div className="space-y-4 relative z-10">
                    {[
                      { title: "Increase LinkedIn Posting", impact: "+8", diff: "Easy" },
                      { title: "Engage with negative reviews", impact: "+12", diff: "Medium" },
                      { title: "Launch micro-influencer campaign", impact: "+15", diff: "Hard" },
                    ].map((rec, i) => (
                      <div key={i} className="bg-background rounded-lg p-3 border border-border/50 shadow-sm hover:border-primary/30 transition-colors cursor-pointer">
                        <p className="text-sm font-medium">{rec.title}</p>
                        <div className="flex gap-2 mt-2">
                          <Badge variant="secondary" className="text-[10px] text-emerald-500 bg-emerald-500/10 border-0">{rec.impact} Points</Badge>
                          <Badge variant="outline" className="text-[10px] text-muted-foreground border-border/50">{rec.diff}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* The Problem / Emotional Hook */}
        <section id="problem" className="py-24 bg-muted/20 relative">
          <div className="container mx-auto max-w-7xl px-4 md:px-8">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div className="space-y-6">
                <div className="inline-flex items-center justify-center p-3 bg-red-500/10 text-red-500 rounded-2xl mb-2">
                  <AlertTriangle className="w-8 h-8" />
                </div>
                <h2 className="text-4xl font-bold tracking-tight">You are flying blind.</h2>
                <p className="text-xl text-muted-foreground leading-relaxed">
                  Every single day, customers, competitors, and critics are having conversations about your brand online. Are they saying good things? Bad things? 
                  <strong className="text-foreground"> If you aren't tracking it, you're losing control.</strong>
                </p>
                <ul className="space-y-4 pt-4">
                  <li className="flex items-start gap-3 text-muted-foreground">
                    <span className="bg-background p-1 rounded-full border border-border mt-1">
                      <Eye className="w-4 h-4 text-primary" />
                    </span>
                    <span>79% of consumers trust online reviews as much as personal recommendations.</span>
                  </li>
                  <li className="flex items-start gap-3 text-muted-foreground">
                    <span className="bg-background p-1 rounded-full border border-border mt-1">
                      <Eye className="w-4 h-4 text-primary" />
                    </span>
                    <span>A single negative article on page 1 of Google can cost you 22% of your business.</span>
                  </li>
                </ul>
              </div>
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-tr from-red-500/20 to-primary/20 blur-3xl rounded-full" />
                <div className="bg-background rounded-2xl border border-border/50 p-8 shadow-2xl relative z-10 flex flex-col gap-6">
                  <div className="bg-muted/50 p-4 rounded-xl border border-red-500/20">
                    <p className="text-sm font-medium">"I had a terrible experience with [Your Brand]. Support ignored me completely."</p>
                    <div className="flex justify-between items-center mt-3">
                      <span className="text-xs text-muted-foreground">Posted 2 hours ago on X</span>
                      <span className="text-xs text-red-500 font-bold flex items-center gap-1"><TrendingUp className="w-3 h-3" /> Trending</span>
                    </div>
                  </div>
                  <div className="bg-muted/50 p-4 rounded-xl border border-green-500/20 opacity-40">
                    <p className="text-sm font-medium">"Great product, highly recommend!"</p>
                    <div className="flex justify-between items-center mt-3">
                      <span className="text-xs text-muted-foreground">Posted 3 months ago</span>
                    </div>
                  </div>
                  <div className="bg-muted/50 p-4 rounded-xl border border-red-500/20">
                    <p className="text-sm font-medium">"Competitor X is so much better than [Your Brand]. Don't waste your money."</p>
                    <div className="flex justify-between items-center mt-3">
                      <span className="text-xs text-muted-foreground">Top comment on Reddit</span>
                      <span className="text-xs text-red-500 font-bold flex items-center gap-1"><TrendingUp className="w-3 h-3" /> Trending</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="py-32 relative">
          <div className="container mx-auto max-w-7xl px-4 md:px-8">
            <div className="text-center max-w-3xl mx-auto space-y-4 mb-20">
              <h2 className="text-4xl font-bold tracking-tight">Everything you need to master your narrative.</h2>
              <p className="text-xl text-muted-foreground">
                BrandScope AI doesn't just show you data. It acts as your 24/7 digital PR team, automatically finding threats and opportunities.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                { 
                  icon: BrainCircuit, 
                  title: "AI Sentiment Analysis", 
                  desc: "Our Gemini-powered engine reads between the lines of thousands of comments to tell you exactly how people feel about you.",
                  color: "text-purple-500",
                  bg: "bg-purple-500/10"
                },
                { 
                  icon: Search, 
                  title: "SEO Dominance", 
                  desc: "Track your domain authority, keyword rankings, and technical site health. If someone searches for you, make sure they find the good stuff.",
                  color: "text-blue-500",
                  bg: "bg-blue-500/10"
                },
                { 
                  icon: Users, 
                  title: "Competitor Spying", 
                  desc: "Automatically benchmark your engagement and growth against your biggest rivals. Know their weaknesses and exploit them.",
                  color: "text-amber-500",
                  bg: "bg-amber-500/10"
                },
                { 
                  icon: Zap, 
                  title: "Actionable AI Plans", 
                  desc: "Stop staring at confusing graphs. BrandScope generates literal step-by-step instructions on how to improve your score today.",
                  color: "text-emerald-500",
                  bg: "bg-emerald-500/10"
                },
                { 
                  icon: ShieldCheck, 
                  title: "Risk Mitigation", 
                  desc: "Detect negative sentiment spikes before they become viral PR disasters. Get alerted when your brand health drops.",
                  color: "text-red-500",
                  bg: "bg-red-500/10"
                },
                { 
                  icon: Activity, 
                  title: "100-Point Reputation Score", 
                  desc: "The industry standard metric for brand trust. Watch your score rise as you implement our AI recommendations.",
                  color: "text-primary",
                  bg: "bg-primary/10"
                }
              ].map((feature, i) => (
                <div key={i} className="p-8 rounded-3xl border border-border/50 bg-background shadow-lg hover:shadow-xl hover:border-primary/30 transition-all group">
                  <div className={`w-14 h-14 rounded-2xl ${feature.bg} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                    <feature.icon className={`w-7 h-7 ${feature.color}`} />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-24 bg-muted/20 border-t border-b border-border/50">
          <div className="container mx-auto max-w-7xl px-4 md:px-8">
            <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
              <h2 className="text-4xl font-bold tracking-tight">How it works</h2>
              <p className="text-xl text-muted-foreground">Three simple steps to absolute reputation control.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-12 relative">
              <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-0.5 bg-gradient-to-r from-primary/10 via-primary/50 to-primary/10" />
              
              {[
                { step: "01", title: "Connect & Discover", desc: "Enter your brand name. Our engine automatically scours the web to find your official profiles, reviews, and search footprints." },
                { step: "02", title: "AI Analysis", desc: "The Gemini intelligence engine processes thousands of data points to calculate your 100-point reputation score across 7 sub-metrics." },
                { step: "03", title: "Take Action", desc: "Follow the prioritized AI recommendations to fix vulnerabilities, boost engagement, and outrank your competitors." }
              ].map((item, i) => (
                <div key={i} className="relative flex flex-col items-center text-center space-y-4">
                  <div className="w-24 h-24 rounded-full bg-background border-4 border-muted flex items-center justify-center text-2xl font-black text-primary shadow-xl relative z-10">
                    {item.step}
                  </div>
                  <h3 className="text-2xl font-bold mt-4">{item.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-32 relative overflow-hidden">
          <div className="absolute inset-0 bg-primary/5" />
          <div className="absolute left-1/2 bottom-0 -translate-x-1/2 w-full max-w-2xl h-[300px] bg-primary/20 blur-[100px] rounded-t-full pointer-events-none" />
          
          <div className="container mx-auto max-w-4xl px-4 text-center relative z-10">
            <h2 className="text-5xl font-bold tracking-tight mb-6">Take your brand back.</h2>
            <p className="text-xl text-muted-foreground mb-10 text-balance">
              Join thousands of elite brands, agencies, and public figures who refuse to leave their digital legacy to chance. 
            </p>
            <Link href="/sign-up">
              <Button size="lg" className="rounded-full h-16 px-10 text-lg shadow-2xl shadow-primary/30 hover:scale-105 transition-transform">
                Start Your Free Reputation Audit
              </Button>
            </Link>
            <p className="mt-6 text-sm text-muted-foreground">It takes less than 60 seconds. No credit card required.</p>
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="border-t border-border/40 py-12 bg-background">
        <div className="container mx-auto max-w-7xl px-4 md:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Target className="h-5 w-5" />
            <span className="font-semibold">BrandScope AI</span>
          </div>
          <div className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} BrandScope AI. The standard for digital reputation.
          </div>
        </div>
      </footer>
    </div>
  );
}
