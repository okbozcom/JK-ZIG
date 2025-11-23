import { GoogleGenAI } from "@google/genai";
import { Lead, LeadStatus } from "../types";

const apiKey = process.env.API_KEY || '';
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({ apiKey });
}

export const generateMessageScript = async (lead: Lead, context: string): Promise<string> => {
  if (!ai) return "API Key missing. Configure standard template.";

  try {
    const prompt = `
      Act as a professional sales assistant.
      Write a short, punchy, and polite ${context} message (WhatsApp style, no more than 50 words)
      for a lead with these details:
      Name: ${lead.name}
      Job Title: ${lead.jobTitle}
      Status: ${lead.status}
      Priority: ${lead.priority}
      Context: The user wants to send a message regarding "${context}".
      Do not include placeholders. Generate the final text ready to send.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text?.trim() || "Could not generate script.";
  } catch (error) {
    console.error("Gemini Script Error:", error);
    return "Error generating smart script.";
  }
};

export const analyzeDailyProductivity = async (completed: number, pending: number, callsDuration: number): Promise<{score: number, advice: string}> => {
  if (!ai) return { score: 0, advice: "API Key missing." };

  try {
    const prompt = `
      Analyze these sales stats for today:
      Completed Calls: ${completed}
      Pending Calls: ${pending}
      Total Talk Time: ${callsDuration} minutes.

      Return a JSON object with two fields:
      1. "score": a number between 0 and 100 representing productivity.
      2. "advice": a one-sentence motivational tip or strategic advice for the sales agent.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response");
    
    const result = JSON.parse(text);
    return {
      score: result.score || 50,
      advice: result.advice || "Keep pushing!"
    };

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return { score: 75, advice: "Great effort, keep closing those deals!" };
  }
};