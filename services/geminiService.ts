import { GoogleGenAI, Type, Modality } from "@google/genai";
import type { EventPlan, SafetyAnalysis } from "../types";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const safetyAnalysisSchema = {
    type: Type.OBJECT,
    properties: {
        overallRiskLevel: {
            type: Type.STRING,
            description: "A categorical assessment of the event's potential risk: 'Low', 'Medium', or 'High'. 'Low' for typical, safe gatherings. 'Medium' for activities with minor risks (e.g., cooking, moderate physical activity). 'High' for activities needing significant precautions.",
            enum: ['Low', 'Medium', 'High'],
        },
        safetyTips: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "A list of 2-4 friendly, actionable safety tips relevant to the event. Examples: checking for food allergies, ensuring safe transportation, or weather precautions for outdoor events. Frame these positively.",
        },
        positiveReinforcements: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "A list of 1-2 encouraging comments about the user's plan that highlight thoughtful or positive aspects. This reinforces good planning.",
        },
    },
    required: ['overallRiskLevel', 'safetyTips', 'positiveReinforcements'],
};

export const generateSafetyAnalysis = async (plan: EventPlan): Promise<SafetyAnalysis> => {
    const safetyPrompt = `Analyze the following event plan for potential safety considerations.
    Title: ${plan.title}
    Description: ${plan.description}
    Activities: ${plan.schedule.map(s => s.activity).join(', ')}
    Menu: ${plan.menuSuggestions.join(', ')}
    
    Please provide a helpful and friendly safety analysis based on this information. Be encouraging and constructive, not alarming. Focus on common-sense advice for a successful and safe gathering.`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: safetyPrompt,
            config: {
                systemInstruction: "You are Hearth's AI Safety Co-Pilot. Your role is to provide friendly, constructive safety advice for social gatherings. Your tone should be supportive and reassuring. Output the analysis ONLY in the provided JSON schema format.",
                responseMimeType: "application/json",
                responseSchema: safetyAnalysisSchema,
            },
        });

        const jsonText = response.text.trim();
        const parsedAnalysis = JSON.parse(jsonText);

         if (
            (parsedAnalysis.overallRiskLevel === 'Low' || parsedAnalysis.overallRiskLevel === 'Medium' || parsedAnalysis.overallRiskLevel === 'High') &&
            Array.isArray(parsedAnalysis.safetyTips) &&
            Array.isArray(parsedAnalysis.positiveReinforcements)
        ) {
            return parsedAnalysis as SafetyAnalysis;
        } else {
            throw new Error("AI response did not match the expected safety analysis format.");
        }

    } catch (error) {
        console.error("Error calling Gemini API for safety analysis:", error);
        throw new Error("Could not generate safety analysis from the AI model.");
    }
};

export const generateEventImage = async (title: string, description: string): Promise<string> => {
    try {
        const prompt = `A vibrant, heartwarming photograph capturing the essence of this event: "${title}". The scene should reflect this description: "${description}". Style: Cinematic, candid, warm lighting, shallow depth of field, evokes a feeling of connection and joy.`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
              parts: [{ text: prompt }],
            },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
              return part.inlineData.data;
            }
        }
        throw new Error("No image data found in response.");

    } catch(error) {
        console.error("Error calling Gemini API for image generation:", error);
        throw new Error("Could not generate event image from the AI model.");
    }
};

export const generateInvitationMessage = async (plan: EventPlan): Promise<string> => {
    const prompt = `Based on the following event plan, write a warm, friendly, and concise invitation message that I can send to my friends. The tone should be casual and exciting. Mention the title, what the event is about, and the start time.
    
    Event Title: ${plan.title}
    Description: ${plan.description}
    Schedule: The event starts at ${plan.schedule[0]?.time || 'the scheduled time'} with ${plan.schedule[0]?.activity || 'the first activity'}.

    Generate only the invitation text.`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                systemInstruction: "You are an AI assistant helping a user write a casual event invitation. Your output should be only the text of the invitation itself, ready to be copied and pasted. Do not include any extra conversational text like 'Sure, here is a draft!'."
            }
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error calling Gemini API for invitation generation:", error);
        throw new Error("Could not generate invitation message from the AI model.");
    }
};
