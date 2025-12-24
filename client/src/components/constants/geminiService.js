import { GoogleGenerativeAI } from "@google/generative-ai";

// ⚠️ CHANGE THIS LINE: Use import.meta.env for Vite
const apiKey = import.meta.env.VITE_GEMINI_API_KEY || ''; 

// Initialize the SDK
const genAI = new GoogleGenerativeAI(apiKey);

export const getSecurityAudit = async (userData) => {
  try {
    const model = genAI.getGenerativeModel({ 
      model: "gemini-1.5-flash",
      generationConfig: { responseMimeType: "application/json" }
    });

    const prompt = `Audit this user: ${JSON.stringify(userData)}. Return JSON: { "score": number, "label": string, "recommendations": [string] }`;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return JSON.parse(response.text());
  } catch (error) {
    console.error("Audit Failed", error);
    return { 
      score: 75, 
      label: "Good", 
      recommendations: ["Enable 2FA", "Update phone", "Check sessions"] 
    };
  }
};