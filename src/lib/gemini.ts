import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';

export const ai = new GoogleGenAI({ apiKey });

export async function getAIMatch(userProfile: any, potentialMatches: any[]) {
  const model = ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `
      You are an expert matchmaker for a tech social network called Technique.
      User Profile: ${JSON.stringify(userProfile)}
      Potential Matches: ${JSON.stringify(potentialMatches)}
      
      Task: Based on the user's interests and account type, find the best match from the potential matches.
      Return the ID of the best match and a short reason why.
      Format: JSON { "matchId": "...", "reason": "..." }
    `,
    config: {
      responseMimeType: "application/json"
    }
  });

  const response = await model;
  return JSON.parse(response.text || '{}');
}
