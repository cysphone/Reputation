import { GoogleGenAI } from "@google/genai";

export class SocialSentimentService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }

  async classifySentiment(content: string): Promise<"POSITIVE" | "NEUTRAL" | "NEGATIVE"> {
    try {
      const prompt = `Analyze the sentiment of the following social media text. Respond ONLY with ONE of these three words: POSITIVE, NEUTRAL, or NEGATIVE.\n\nText: "${content}"`;
      
      const response = await this.ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      const result = (response.text || "").trim().toUpperCase();
      
      if (["POSITIVE", "NEUTRAL", "NEGATIVE"].includes(result)) {
        return result as "POSITIVE" | "NEUTRAL" | "NEGATIVE";
      }
      
      return "NEUTRAL";
    } catch (error) {
      console.error("Error classifying sentiment:", error);
      return "NEUTRAL"; // Fallback
    }
  }

  async calculateOverallSentimentScore(sentiments: Array<"POSITIVE" | "NEUTRAL" | "NEGATIVE">): Promise<number> {
    if (sentiments.length === 0) return 50; // Default average score

    const positiveCount = sentiments.filter(s => s === "POSITIVE").length;
    const negativeCount = sentiments.filter(s => s === "NEGATIVE").length;

    const positivePct = (positiveCount / sentiments.length) * 100;
    const negativePct = (negativeCount / sentiments.length) * 100;

    // Standard net sentiment mapping to 0-100 scale
    const nps = positivePct - negativePct;
    return Math.round((nps + 100) / 2);
  }
}
