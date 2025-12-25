import { GoogleGenerativeAI } from "@google/generative-ai";
import { GoogleGenAI } from "@google/genai";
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

export const getBudgetInsights = async (budgets) => {
  // Ensure you have configured your environment variables correctly
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const modelName = 'gemini-2.0-flash-exp'; // Updated to a currently widely available model, or keep 'gemini-1.5-flash' depending on your access.

  const budgetSummary = budgets.map(b => 
    `${b.category}: ${b.spent}/${b.limit} (Threshold: ${b.alertThreshold}%)`
  ).join(', ');

  const prompt = `Act as a senior financial advisor. Analyze these user budgets: ${budgetSummary}. 
  Provide exactly 3 concise, highly actionable saving tips (max 12 words each) tailored to these specific categories. 
  Format the output as a simple list of strings, one per line.`;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
    });
    
    const text = response.text || "";
    
    // Clean up the response to get an array of strings
    const lines = text
      .split('\n')
      .map(l => l.replace(/^[-*•\d\.]+\s+/, '').trim()) // Remove bullets/numbers
      .filter(l => l.length > 5)
      .slice(0, 3);

    return lines.length > 0 ? lines : ["Reduce small daily expenses.", "Consolidate recurring subscriptions.", "Prioritize high-interest debt."];
  } catch (error) {
    console.error("Gemini Error:", error);
    return ["Track cash expenses daily.", "Avoid impulsive online shopping.", "Review budget limits weekly."];
  }
};