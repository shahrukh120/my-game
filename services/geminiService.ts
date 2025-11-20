import { GoogleGenAI } from "@google/genai";

let ai: GoogleGenAI | null = null;

try {
    if (process.env.API_KEY) {
        ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    }
} catch (error) {
    console.error("Failed to initialize GoogleGenAI", error);
}

export const getGameOverCommentary = async (score: number): Promise<string> => {
  if (!ai) return "Game Over! Nice try!";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `You are a witty, slightly sarcastic arcade game announcer. The player just finished a game of catching falling balls with a score of ${score}. 
      
      If the score is low (< 5), roast them gently.
      If the score is medium (5-20), give them a backhanded compliment.
      If the score is high (> 20), praise them with high energy.
      
      Keep it under 20 words. No hashtags. Plain text only.`,
    });

    return response.text || "Game Over!";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Game Over! (AI unavailable)";
  }
};
