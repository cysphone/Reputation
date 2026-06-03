import { GoogleGenAI } from "@google/genai";
import * as dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

async function run() {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-1.5-flash',
      contents: 'Hello'
    });
    console.log("gemini-1.5-flash SUCCESS");
  } catch(e: any) {
    console.error("gemini-1.5-flash ERROR:", e.message);
  }

  try {
    const response2 = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: 'Hello'
    });
    console.log("gemini-2.0-flash SUCCESS");
  } catch(e: any) {
    console.error("gemini-2.0-flash ERROR:", e.message);
  }

  try {
    const response3 = await ai.models.generateContent({
      model: 'gemini-pro',
      contents: 'Hello'
    });
    console.log("gemini-pro SUCCESS");
  } catch(e: any) {
    console.error("gemini-pro ERROR:", e.message);
  }
}
run();
