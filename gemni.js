// src/api/gemini.js
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI({});

export async function analyzePlantGrowth(plant, weather, location, soilType) {
  const prompt = `For this plant (${plant}) will it successfully grow in this weather (${JSON.stringify(
    weather
  )}), location (${location}), and soil type (${soilType}) and if it will, which weather day will it grow the best. Answer this in one sentence and include why. Don’t include the question in the response.`;

  try {
    const result = await genAI.models.generateContent(prompt);
    console.log(result.text);
    return result.text;
  } catch (error) {
    console.error("Fetch error:", error);
    return "Unable to analyze plant growth right now.";
  }
}
