
import { GoogleGenAI } from "@google/genai";
import { generateWithOllama } from "./ollama";

export async function generateWithAI(
    prompt: string
): Promise<string> {
    const provider =
        process.env.AI_PROVIDER ??
        (process.env.NODE_ENV === "production"
            ? "gemini"
            : "ollama");

    if (provider === "ollama") {
        return generateWithOllama(prompt);
    }

    if (provider === "gemini") {
        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            throw new Error(
                "Gemini API key is not configured."
            );
        }

        const ai = new GoogleGenAI({ apiKey });

        const response = await ai.interactions.create({
            model:
                process.env.GEMINI_MODEL ??
                "gemini-3.8-flash",
            input: prompt,
            store: false,
        });

        const generatedText = response.output_text?.trim();

        if (!generatedText) {
            throw new Error(
                "Gemini returned an empty response."
            );
        }

        return generatedText;
    }

    throw new Error(
        `Unsupported AI provider: ${provider}`
    );
}
