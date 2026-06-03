import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Lock, Sparkles } from "lucide-react";

export function ComingSoon({ title, description }: { title: string, description: string }) {
  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">{title}</h2>
        <p className="text-muted-foreground mt-1">
          {description}
        </p>
      </div>
      
      <Card className="border-dashed border-2 bg-muted/20">
        <CardContent className="h-[400px] flex flex-col items-center justify-center text-center p-6">
          <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center mb-6">
            <Lock className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-semibold mb-2">Coming Soon to BrandScope</h3>
          <p className="text-muted-foreground max-w-md mb-6">
            We are actively developing this intelligence module for Phase 3. It will unlock deep insights, analytics, and automated reporting.
          </p>
          <div className="flex items-center gap-2 text-sm font-medium text-primary bg-primary/10 px-4 py-2 rounded-full">
            <Sparkles className="h-4 w-4" />
            In active development
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
