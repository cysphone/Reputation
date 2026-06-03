"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Activity, ArrowRight, ArrowLeft, Loader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { createWorkspace } from "../actions";

const steps = [
  { id: 1, title: "Business Name", subtitle: "What's the name of your brand?" },
  { id: 2, title: "Website URL", subtitle: "Where can customers find you online?" },
  { id: 3, title: "Industry", subtitle: "What industry do you operate in?" },
  { id: 4, title: "Competitors", subtitle: "Who are your top competitors? (Comma separated)" },
  { id: 5, title: "Primary Location", subtitle: "What is your main target location?" },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    businessName: "",
    websiteUrl: "",
    industry: "",
    competitors: "",
    location: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleNext = async () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    } else {
      setIsSubmitting(true);
      try {
        await createWorkspace(formData);
      } catch (error) {
        console.error(error);
        setIsSubmitting(false);
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const currentStepInfo = steps.find(s => s.id === currentStep)!;
  const progressValue = (currentStep / steps.length) * 100;

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="w-full max-w-[500px] space-y-8 relative z-10">
        <div className="flex flex-col items-center text-center space-y-4 mb-4">
          <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
            <Activity className="h-5 w-5 text-primary-foreground" />
          </div>
          <div className="w-full space-y-2">
            <div className="flex justify-between text-xs font-medium text-muted-foreground px-1">
              <span>Step {currentStep} of {steps.length}</span>
              <span>{Math.round(progressValue)}%</span>
            </div>
            <Progress value={progressValue} className="h-1.5" />
          </div>
        </div>

        <Card className="border-border/50 shadow-xl bg-card/60 backdrop-blur-xl">
          <CardContent className="pt-8 pb-8 px-8">
            <div className="space-y-6">
              <div className="space-y-2 text-center">
                <h2 className="text-2xl font-bold tracking-tight">{currentStepInfo.title}</h2>
                <p className="text-muted-foreground text-sm">{currentStepInfo.subtitle}</p>
              </div>

              <div className="pt-4">
                {currentStep === 1 && (
                  <Input 
                    placeholder="e.g. Acme Corp" 
                    className="h-12 text-lg px-4 bg-background/50"
                    value={formData.businessName}
                    onChange={(e) => setFormData({...formData, businessName: e.target.value})}
                    autoFocus
                  />
                )}
                {currentStep === 2 && (
                  <Input 
                    placeholder="e.g. https://acme.com" 
                    type="url"
                    className="h-12 text-lg px-4 bg-background/50"
                    value={formData.websiteUrl}
                    onChange={(e) => setFormData({...formData, websiteUrl: e.target.value})}
                    autoFocus
                  />
                )}
                {currentStep === 3 && (
                  <Input 
                    placeholder="e.g. SaaS, E-commerce, Healthcare" 
                    className="h-12 text-lg px-4 bg-background/50"
                    value={formData.industry}
                    onChange={(e) => setFormData({...formData, industry: e.target.value})}
                    autoFocus
                  />
                )}
                {currentStep === 4 && (
                  <Input 
                    placeholder="e.g. Competitor A, Competitor B" 
                    className="h-12 text-lg px-4 bg-background/50"
                    value={formData.competitors}
                    onChange={(e) => setFormData({...formData, competitors: e.target.value})}
                    autoFocus
                  />
                )}
                {currentStep === 5 && (
                  <Input 
                    placeholder="e.g. New York, USA or Global" 
                    className="h-12 text-lg px-4 bg-background/50"
                    value={formData.location}
                    onChange={(e) => setFormData({...formData, location: e.target.value})}
                    autoFocus
                  />
                )}
              </div>

              <div className="flex gap-4 pt-6 mt-4 border-t border-border/50">
                {currentStep > 1 ? (
                  <Button variant="outline" onClick={handleBack} className="w-12 h-12 p-0 shrink-0">
                    <ArrowLeft className="w-5 h-5" />
                  </Button>
                ) : (
                  <div className="w-12 h-12 shrink-0" />
                )}
                
                <Button onClick={handleNext} disabled={isSubmitting} className="flex-1 h-12 text-base font-medium">
                  {isSubmitting ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : currentStep === steps.length ? (
                    "Complete Setup"
                  ) : (
                    <>Continue <ArrowRight className="w-4 h-4 ml-2" /></>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
