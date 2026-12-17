
import { generateWithAI } from "@/lib/ai/provider";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";

const PROMPT_COST = 2;

const allowedGenres = [
    "Pop", "Rock", "Hip Hop", "R&B", "Jazz",
    "Electronic", "Classical", "Ambient", "Lo-fi",
    "Cinematic", "Country",
];

const allowedMoods = [
    "Energetic", "Happy", "Sad", "Romantic",
    "Peaceful", "Dramatic", "Mysterious", "Inspirational",
];

const allowedInstruments = [
    "Piano", "Acoustic Guitar", "Electric Guitar",
    "Drums", "Bass", "Violin", "Synthesizer",
    "Flute", "Strings", "Saxophone",
];

const allowedVocals = [
    "Male Vocals", "Female Vocals", "Duet",
    "Choir", "Instrumental Only", "Soft Vocals",
    "Powerful Vocals",
];

const allowedTempos = [
    "Slow", "Medium", "Fast", "Very Energetic",
];

class InsufficientCreditsError extends Error {
    constructor() {
        super("Insufficient credits.");
        this.name = "InsufficientCreditsError";
    }
}

export async function POST(request: Request) {
    try {
        // 1. Authenticate the user.
        const supabase = await createClient();

        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
            return Response.json(
                {
                    error: "Unauthorized. Please sign in to generate music prompts.",
                },
                { status: 401 }
            );
        }

        // 2. Validate request body.
        const body: unknown = await request.json();

        if (!body || typeof body !== "object" || Array.isArray(body)) {
            return Response.json(
                { error: "Invalid request body." },
                { status: 400 }
            );
        }

        const {
            idea,
            genre,
            mood,
            instruments,
            vocal,
            tempo,
        } = body as Record<string, unknown>;

        if (typeof idea !== "string" || !idea.trim()) {
            return Response.json(
                { error: "Please describe your music idea." },
                { status: 400 }
            );
        }

        if (idea.length > 1000) {
            return Response.json(
                { error: "Music idea must not exceed 1000 characters." },
                { status: 400 }
            );
        }

        if (
            typeof genre !== "string" ||
            !allowedGenres.includes(genre)
        ) {
            return Response.json(
                { error: "Please select a valid genre." },
                { status: 400 }
            );
        }

        if (
            typeof mood !== "string" ||
            !allowedMoods.includes(mood)
        ) {
            return Response.json(
                { error: "Please select a valid mood." },
                { status: 400 }
            );
        }

        if (
            !Array.isArray(instruments) ||
            instruments.length === 0 ||
            instruments.length > allowedInstruments.length ||
            !instruments.every(
                (item: unknown) =>
                    typeof item === "string" &&
                    allowedInstruments.includes(item)
            )
        ) {
            return Response.json(
                { error: "Please select valid instruments." },
                { status: 400 }
            );
        }

        if (
            typeof vocal !== "string" ||
            !allowedVocals.includes(vocal)
        ) {
            return Response.json(
                { error: "Please select a valid vocal style." },
                { status: 400 }
            );
        }

        if (
            typeof tempo !== "string" ||
            !allowedTempos.includes(tempo)
        ) {
            return Response.json(
                { error: "Please select a valid tempo." },
                { status: 400 }
            );
        }

        // 3. Ensure the user has a credit account.
        const account = await prisma.creditAccount.upsert({
            where: { userId: user.id },
            create: {
                userId: user.id,
                balance: 10,
            },
            update: {},
            select: {
                balance: true,
            },
        });

        // 4. Reject insufficient balance before calling Ollama.
        if (account.balance < PROMPT_COST) {
            return Response.json(
                {
                    error: "Not enough credits to generate a music prompt.",
                    requiredCredits: PROMPT_COST,
                    balance: account.balance,
                },
                { status: 402 }
            );
        }

        // 5. Build the Ollama prompt.
        const prompt = `
You are an expert music producer and AI music prompt engineer.

Create a detailed, professional music-generation prompt using these requirements:

Music idea:
<music_idea>
${idea.trim()}
</music_idea>

Genre: ${genre}
Mood: ${mood}
Instruments: ${instruments.join(", ")}
Vocal style: ${vocal}
Tempo: ${tempo}

Instructions:
- Describe the musical arrangement and overall atmosphere.
- Explain how the selected instruments should be used.
- Describe the rhythm, dynamics and production style.
- Match the requested mood and tempo.
- Make the prompt suitable for an AI music generation platform.
- Be specific, creative and concise.
- Do not write song lyrics.
- Return only the final music-generation prompt.
`;

        // 6. Generate the music prompt.
        // If this fails, no credits have been deducted.
        const musicPrompt = await generateWithAI(prompt);

        if (!musicPrompt || !musicPrompt.trim()) {
            throw new Error("The AI model returned an empty music prompt.");
        }

        // 7. Atomically deduct credits and save the generation.
        const result = await prisma.$transaction(async (tx) => {
            const deduction = await tx.creditAccount.updateMany({
                where: {
                    userId: user.id,
                    balance: {
                        gte: PROMPT_COST,
                    },
                },
                data: {
                    balance: {
                        decrement: PROMPT_COST,
                    },
                },
            });

            if (deduction.count !== 1) {
                throw new InsufficientCreditsError();
            }

            const generation = await tx.generation.create({
                data: {
                    userId: user.id,
                    type: "MUSIC_PROMPT",
                    title: idea.trim().slice(0, 80),
                    inputData: {
                        idea: idea.trim(),
                        genre,
                        mood,
                        instruments,
                        vocal,
                        tempo,
                    },
                    generatedContent: musicPrompt,
                },
            });

            const updatedAccount = await tx.creditAccount.findUnique({
                where: { userId: user.id },
                select: { balance: true },
            });

            if (!updatedAccount) {
                throw new Error("Unable to retrieve updated credit balance.");
            }

            return {
                generationId: generation.id,
                balance: updatedAccount.balance,
            };
        });

        // 8. Return the generated prompt and updated balance.
        return Response.json({
            musicPrompt,
            generationId: result.generationId,
            saved: true,
            creditsUsed: PROMPT_COST,
            balance: result.balance,
        });

    } catch (error) {
        if (error instanceof InsufficientCreditsError) {
            return Response.json(
                {
                    error: "Not enough credits to generate a music prompt.",
                    requiredCredits: PROMPT_COST,
                },
                { status: 402 }
            );
        }

        console.error("Generate music prompt API error:", error);

        return Response.json(
            {
                error:
                    error instanceof Error
                        ? error.message
                        : "Unable to generate a music prompt. Please try again.",
            },
            { status: 502 }
        );
    }
}
