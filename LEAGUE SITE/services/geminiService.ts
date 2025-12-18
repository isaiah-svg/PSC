
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export async function getMatchAnalysis(event: string, homeTeam: string, awayTeam: string) {
  const model = 'gemini-3-flash-preview';
  const prompt = `Act as an expert sports analyst. Analyze the upcoming match: ${event}. 
  Home Team: ${homeTeam}
  Away Team: ${awayTeam}
  
  Provide a brief (150 words) insightful preview including:
  1. Historical context of this rivalry.
  2. Current form analysis.
  3. A tactical prediction.
  Format with clear headings.`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "AI analysis currently unavailable. Check back closer to match day!";
  }
}

export async function getTeamInsight(teamName: string, description: string) {
  const model = 'gemini-3-flash-preview';
  const prompt = `Based on this team description: "${description}", summarize the identity, legacy, and culture of ${teamName} in 3 bullet points. Keep it punchy and engaging for a fan.`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return null;
  }
}
