import { GoogleGenAI } from "@google/genai";
import { AggregatedData } from "../types";

// Initialize the Gemini API client
// Note: process.env.API_KEY is assumed to be available in the environment
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateDashboardInsights = async (data: AggregatedData): Promise<string> => {
  try {
    // Construct a concise summary string from the data object
    const summary = `
      Data Summary:
      - Period Trend: ${data.trendType}
      - Total Sheets Used: ${data.totalSheets.toLocaleString()}
      - Total Print Jobs: ${data.totalRequests.toLocaleString()}
      - Environmental Impact: ${data.impact.trees.toFixed(2)} trees, ${data.impact.co2kg.toFixed(2)} kg CO2, ${data.impact.waterLiters.toFixed(0)} L water.
      - Estimated Cost: ${data.impact.cost.toLocaleString()} currency units.
      - Global Green Score (2-sided efficiency): ${data.totalRequests > 0 ? Math.round((data.pieData.find(d => d.name.includes('2 Page'))?.value || 0) / data.totalRequests * 100) : 0}%
      
      Top Departments by Efficiency (Green Score):
      ${data.deptEfficiency.slice(0, 5).map(d => `- ${d.name}: ${d.greenScore}% (Vol: ${d.totalSheets})`).join('\n')}
    `;

    // Call the Gemini model
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are an expert Sustainability Analyst for EcoPrint. Analyze this printing usage dashboard data:
      ${summary}

      Please provide a response with the following structure (do not use markdown headers #, just bold text for sections):

      **Executive Summary**
      [Brief overview of the current environmental footprint and efficiency]

      **Key Observations**
      [2-3 bullet points on trends, high usage departments, or efficiency highlights]

      **Actionable Recommendations**
      [3 specific, actionable steps to reduce paper usage and costs based on this data]

      Keep the tone professional, encouraging, and eco-conscious. Focus on the positive impact of saving paper.`,
    });

    return response.text || "Unable to generate insights at this time.";
  } catch (error) {
    console.error("AI Insight generation failed:", error);
    return "Sorry, I couldn't generate insights right now. Please try again later. (Check API Key configuration)";
  }
};