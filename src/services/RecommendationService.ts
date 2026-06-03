import { RecommendationRepository } from "@/repositories/RecommendationRepository";
import { UnifiedAIService } from "../lib/ai";

export class RecommendationService {
  private recommendationRepo: RecommendationRepository;
  private ai: UnifiedAIService;

  constructor(workspaceId: string) {
    this.recommendationRepo = new RecommendationRepository(workspaceId);
    this.ai = new UnifiedAIService();
  }

  async generateRecommendations(
    brandName: string,
    metrics: {
      seo: number;
      ai: number;
      geo: number;
      reviews: number;
      social: number;
      mentions: number;
      risk: number;
    }
  ) {
    console.log(`Generating AI Recommendations V3 for ${brandName}...`);
    
    try {
      const prompt = `Generate 3 highly actionable digital marketing, search engine, and brand reputation recommendations for the brand "${brandName}" based on these detailed reputation module scores (out of 100):
      - SEO Intelligence: ${metrics.seo}
      - AI Visibility: ${metrics.ai}
      - GEO/AEO Readiness: ${metrics.geo}
      - Reviews & Trust: ${metrics.reviews}
      - Social Authority: ${metrics.social}
      - Brand Mentions: ${metrics.mentions}
      - Risk Level Indicator: ${metrics.risk}
      
      Focus recommendations specifically on the areas with lowest scores to help the brand improve their online footprint.

      Respond ONLY with a valid JSON array matching this schema exactly:
      [
        {
          "title": "Short actionable title",
          "description": "Detailed explanation of what to do and why.",
          "priority": "HIGH" | "MEDIUM" | "LOW",
          "difficulty": "EASY" | "MODERATE" | "HARD",
          "impact": "HIGH" | "MEDIUM" | "LOW",
          "timeline": "e.g., 2 weeks",
          "steps": ["Step 1 to fix this", "Step 2", "Step 3"]
        }
      ]`;

      const responseText = await this.ai.generateContent({
        prompt: prompt,
        responseMimeType: "application/json",
        maxTokens: 300 // slightly larger for list elements, but still highly controlled
      });
      
      const text = responseText.replace(/```json/g, '').replace(/```/g, '').trim() || "[]";
      const recommendations = JSON.parse(text);
      
      // Clear old pending recommendations for fresh ones
      await this.recommendationRepo.clearPreviousRecommendations();
      
      if (Array.isArray(recommendations)) {
        for (const rec of recommendations.slice(0, 3)) {
          await this.recommendationRepo.createRecommendation({
            title: rec.title,
            description: rec.description,
            priority: rec.priority,
            difficulty: rec.difficulty,
            impact: rec.impact,
            timeline: rec.timeline,
            steps: Array.isArray(rec.steps) ? rec.steps : []
          });
        }
      }
      console.log(`Successfully generated and saved ${recommendations.length} recommendations.`);
    } catch (error) {
      console.error("Gemini Recommendation Generation failed:", error);
    }
  }
}
