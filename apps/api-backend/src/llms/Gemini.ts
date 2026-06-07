import { Messages } from "../types";
import { BaseLlm, LlmResponse } from "./Base";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_API_KEY
});


export class Gemini extends BaseLlm {
    static async chat(model: string, messages: Messages): Promise<LlmResponse> {
        const response = await ai.models.generateContent({
            model: model,
            contents: messages.map(message => ({
                text: message.content,
                role: message.role
            }))
        });

        if (!response.usageMetadata?.candidatesTokenCount || !response.usageMetadata?.promptTokenCount) {
            throw new Error("Gemini response missing usage metadata");
        }

        if (!response.text) {
            throw new Error("Gemini response missing text content");
        }

        return {
            outputTokensConsumed: response.usageMetadata.candidatesTokenCount,
            inputTokensConsumed: response.usageMetadata.promptTokenCount,
            completions: {
                choices: [{
                    message: {
                        content: response.text
                    }
                }]
            }
        }
    }
}
