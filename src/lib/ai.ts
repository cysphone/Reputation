import { GoogleGenAI } from "@google/genai";

export class UnifiedAIService {
  private gemini: GoogleGenAI;
  
  constructor() {
    this.gemini = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }

  /**
   * Generates content with Gemini, falling back to OpenAI (gpt-4o-mini) if needed.
   * Enforces strict token limits to prevent exceeding the $2 budget.
   */
  async generateContent(options: {
    prompt: string;
    systemInstruction?: string;
    responseMimeType?: string;
    maxTokens?: number;
  }): Promise<string> {
    const maxTokens = options.maxTokens || 150; // enforce strict cost control default
    
    // Attempt Gemini first
    try {
      console.log("UnifiedAIService: Attempting Gemini generation...");
      const config: any = {};
      if (options.responseMimeType) {
        config.responseMimeType = options.responseMimeType;
      }
      if (options.systemInstruction) {
        config.systemInstruction = options.systemInstruction;
      }
      
      const response = await this.gemini.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: options.prompt,
        config: config
      });
      
      if (response.text) {
        console.log("UnifiedAIService: Gemini call succeeded.");
        return response.text.trim();
      }
    } catch (geminiError: any) {
      console.warn("UnifiedAIService: Gemini call failed or rate-limited. Error:", geminiError?.message || geminiError);
    }
    
    // Fallback to OpenAI if key is present
    const openAiKey = process.env.OPENAI_API_KEY;
    if (openAiKey) {
      try {
        console.log("UnifiedAIService: Falling back to OpenAI (gpt-4o-mini)...");
        const messages = [];
        if (options.systemInstruction) {
          messages.push({ role: "system", content: options.systemInstruction });
        }
        messages.push({ role: "user", content: options.prompt });
        
        const payload: any = {
          model: "gpt-4o-mini",
          messages: messages,
          max_tokens: maxTokens,
          temperature: 0.2
        };
        
        if (options.responseMimeType === "application/json") {
          payload.response_format = { type: "json_object" };
        }
        
        const start = Date.now();
        const response = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${openAiKey}`
          },
          body: JSON.stringify(payload)
        });
        
        if (!response.ok) {
          const errText = await response.text();
          throw new Error(`OpenAI HTTP ${response.status}: ${errText}`);
        }
        
        const data = await response.json();
        const text = data.choices?.[0]?.message?.content || "";
        const promptTokens = data.usage?.prompt_tokens || 0;
        const completionTokens = data.usage?.completion_tokens || 0;
        
        // Calculate cost for gpt-4o-mini ($0.150 / 1M input tokens, $0.600 / 1M output tokens)
        const cost = (promptTokens * 0.150 / 1000000) + (completionTokens * 0.600 / 1000000);
        console.log(`UnifiedAIService: OpenAI call succeeded. Tokens: ${promptTokens} prompt, ${completionTokens} completion. Est Cost: $${cost.toFixed(6)} (${(cost * 100).toFixed(4)} cents). Time: ${Date.now() - start}ms`);
        
        return text.trim();
      } catch (openAiError) {
        console.error("UnifiedAIService: OpenAI fallback failed too:", openAiError);
      }
    } else {
      console.warn("UnifiedAIService: OpenAI API Key not configured in env, fallback skipped.");
    }
    
    throw new Error("UnifiedAIService: Both Gemini and OpenAI fallback calls failed.");
  }
}
