import { Search, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { analyzeBrand } from "@/app/actions";

export function BrandSearchHero() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
      <div className="h-16 w-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-8">
        <Sparkles className="h-8 w-8 text-primary" />
      </div>
      
      <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 max-w-2xl">
        Generate your complete <br className="hidden md:block" />
        Brand Reputation Score
      </h1>
      
      <p className="text-lg text-muted-foreground mb-10 max-w-xl mx-auto">
        Instantly audit any brand across SEO, AI Overviews, Local Maps, and Sentiment in seconds.
      </p>

      <form action={analyzeBrand} className="w-full max-w-2xl relative flex items-center group">
        <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
        <div className="relative flex w-full items-center bg-card shadow-xl border border-border/50 rounded-full p-2 pl-6 transition-all hover:border-primary/50">
          <Search className="h-5 w-5 text-muted-foreground shrink-0" />
          <Input
            name="query"
            type="text"
            placeholder="Enter brand name or website URL..."
            className="flex-1 bg-transparent border-none shadow-none text-lg h-12 focus-visible:ring-0 px-4"
            required
            autoComplete="off"
            autoFocus
          />
          <Button type="submit" size="lg" className="rounded-full px-8 shrink-0 h-12 text-base font-medium">
            Analyze
          </Button>
        </div>
      </form>
      
      <div className="mt-12 flex gap-6 text-sm text-muted-foreground justify-center">
        <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-success"></div> Live Data</span>
        <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-primary"></div> AI Powered</span>
        <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-warning"></div> Global SEO</span>
      </div>
    </div>
  );
}
