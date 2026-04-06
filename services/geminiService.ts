import { GoogleGenAI } from "@google/genai";
import { InspectionReportEntry, LotData } from "../types";

// Helper to format report for AI
const formatReportForAI = (lot: LotData, reports: InspectionReportEntry[]) => {
    return JSON.stringify({
        lotInfo: lot,
        rollsChecked: reports.length,
        rolls: reports.map(r => ({
            rollNo: r.rollNo,
            result: r.result,
            score: r.ptsPer100m2.toFixed(1),
            defects: r.defects.map(d => `${d.points}pt ${d.type}`).join(', ')
        }))
    });
};

export const analyzeReport = async (lot: LotData, reports: InspectionReportEntry[]): Promise<string> => {
    try {
        if (!process.env.API_KEY) {
            return "API Key is missing. Please configure the environment.";
        }

        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        
        const dataStr = formatReportForAI(lot, reports);
        const prompt = `
        You are a Senior Textile Quality Control Manager. Analyze the following 4-Point System inspection data.
        
        Data:
        ${dataStr}
        
        Please provide:
        1. A brief summary of the overall quality.
        2. Identify the most frequent defects.
        3. Recommend if the lot should be accepted, rejected, or re-inspected based on a standard 40pt/100m2 threshold.
        4. Give specific advice to the factory to prevent these defects in the future.
        
        Keep it concise and professional. Use Markdown for formatting.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
        });

        return response.text || "No analysis could be generated.";

    } catch (error) {
        console.error("Gemini Analysis Error:", error);
        return "Failed to analyze report. Please try again later.";
    }
};