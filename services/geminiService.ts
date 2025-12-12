import { GoogleGenAI, Type } from "@google/genai";
import { BmiAnalysis } from "../types";

const processEnvApiKey = process.env.API_KEY;

if (!processEnvApiKey) {
  console.error("API_KEY is missing in process.env");
}

const ai = new GoogleGenAI({ apiKey: processEnvApiKey });

export const analyzeImageForBMI = async (base64Image: string): Promise<BmiAnalysis> => {
  try {
    // We strip the data URI prefix if present to get raw base64
    const base64Data = base64Image.replace(/^data:image\/\w+;base64,/, "");

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: "image/jpeg", 
            },
          },
          {
            text: `Analyze this image to estimate the person's BMI and body measurements. 
            This is for an estimation app called VisionTrueBMI.
            
            Strictly return a JSON object. Do not include markdown code blocks.
            
            Required fields:
            - bmiIndex: number (estimated BMI value)
            - category: string (Underweight, Normal, Overweight, Obese)
            - estimatedMeasurements: object containing 'shoulderWidth', 'waistCircumference', 'hipCircumference' (as strings with approx units, e.g. "45 cm")
            - bodyShape: string (e.g., Ectomorph, Mesomorph, Endomorph, or descriptive shape)
            - healthTips: array of strings (3 actionable tips based on the analysis)
            - disclaimer: string (Must state this is AI estimation and not medical advice)
            `
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            bmiIndex: { type: Type.NUMBER },
            category: { type: Type.STRING },
            estimatedMeasurements: {
              type: Type.OBJECT,
              properties: {
                shoulderWidth: { type: Type.STRING },
                waistCircumference: { type: Type.STRING },
                hipCircumference: { type: Type.STRING }
              }
            },
            bodyShape: { type: Type.STRING },
            healthTips: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            disclaimer: { type: Type.STRING }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response text from Gemini");
    
    return JSON.parse(text) as BmiAnalysis;

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw new Error("Failed to analyze image. Please try again with a clearer photo.");
  }
};