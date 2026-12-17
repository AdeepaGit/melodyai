
const OLLAMA_BASE_URL =
    process.env.OLLAMA_BASE_URL ?? "http://127.0.0.1:11434";

const OLLAMA_MODEL =
    process.env.OLLAMA_MODEL ?? "qwen2.5:3b";

interface OllamaResponse {
    response: string;
    done: boolean;
}

export async function generateWithOllama(
    prompt: string
): Promise<string> {
    try {
        const response = await fetch(
            `${OLLAMA_BASE_URL}/api/generate`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    model: OLLAMA_MODEL,
                    prompt,
                    stream: false,
                    options: {
                        temperature: 0.8,
                    },
                }),
                signal: AbortSignal.timeout(120000),
                cache: "no-store",
            }
        );

        if (!response.ok) {
            throw new Error(
                `Ollama request failed with status ${response.status}`
            );
        }

        const data = (await response.json()) as OllamaResponse;

        if (!data.response?.trim()) {
            throw new Error("Ollama returned an empty response.");
        }

        return data.response.trim();
    } catch (error) {
        console.error("Ollama generation error:", error);

        if (error instanceof Error && error.name === "TimeoutError") {
            throw new Error(
                "AI generation timed out. Please try again."
            );
        }

        if (
            error instanceof Error &&
            error.message.includes("fetch failed")
        ) {
            throw new Error(
                "Cannot connect to Ollama. Please make sure Ollama is running."
            );
        }

        throw new Error(
            error instanceof Error
                ? error.message
                : "Something went wrong during AI generation."
        );
    }
}
