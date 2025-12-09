import { CrashMetric } from "@/types";
import { GoogleGenAI, Type } from "@google/genai";
import { GeminiInsightResponse } from "../types";

// Safely retrieve API key
// const apiKey = process.env.API_KEY || '';
const apiKey = '';
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export const generateDashboardInsights = async (
  crashData: CrashMetric[],
  currentPeriod: string
): Promise<GeminiInsightResponse> => {
  if (!ai) {
    // Fallback if no API key is present for demo purposes
    return {
      summary: "API Key not configured. Using simulation mode.",
      suggestions: [
        "Check your environment variables.",
        "Ensure process.env.API_KEY is set.",
        "Review crash logs manually."
      ],
      severity: 'low'
    };
  }

  try {
    const prompt = `
      Analyze the following mobile app crash metrics for the period: ${currentPeriod}.
      Data: ${JSON.stringify(crashData.slice(-7))} 
      
      Provide a response in JSON format with:
      1. A short, professional summary of the health status (max 20 words).
      2. 3 actionable suggestions to improve stability based on trends (e.g., if crashes satisfy a pattern).
      3. An overall severity rating ('low', 'medium', 'high').
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            suggestions: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            severity: { type: Type.STRING, enum: ['low', 'medium', 'high'] }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as GeminiInsightResponse;

  } catch (error) {
    console.error("Gemini Insight Error:", error);
    return {
      summary: "Unable to generate insights at this moment.",
      suggestions: ["Check network connection", "Verify API Quotas"],
      severity: 'low'
    };
  }
};
