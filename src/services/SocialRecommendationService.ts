import { GoogleGenAI } from "@google/genai";
import { SocialRepository } from "@/repositories/SocialRepository";

export class SocialRecommendationService {
  private ai: GoogleGenAI;
  private repository: SocialRepository;

  constructor(workspaceId: string) {
    this.ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    this.repository = new SocialRepository(workspaceId);
  }

  async generateRecommendations(metrics: any) {
    try {
      const prompt = `You are a Social Intelligence AI Expert. Based on these scores:
      Engagement: ${metrics.engagementScore}
      Sentiment: ${metrics.sentimentScore}
      Authority: ${metrics.authorityScore}
      Consistency: ${metrics.consistencyScore}
      Growth: ${metrics.growthScore}
      Posting: ${metrics.postingScore}
      Competitive: ${metrics.competitiveScore}
      
      Generate exactly 10 actionable recommendations to improve the social reputation score. 
      Format your response as a valid JSON array of objects. Do not include markdown code block syntax, output RAW JSON only. Each object MUST have exactly these keys:
      "title": string (short title),
      "description": string (actionable advice),
      "impactScore": number (1 to 10),
      "priority": string (HIGH, MEDIUM, or LOW),
      "difficulty": string (EASY, MODERATE, or HARD),
      "timeline": string (e.g. "30 Days", "60 Days")`;
      
      const response = await this.ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      let text = (response.text || "").trim();
      if (text.startsWith("```json")) {
        text = text.substring(7, text.length - 3).trim();
      } else if (text.startsWith("```")) {
        text = text.substring(3, text.length - 3).trim();
      }

      const recs = JSON.parse(text);
      await this.repository.saveRecommendations(recs);
      
    } catch (error) {
      console.error("Error generating social recommendations:", error);
    }
  }
}
