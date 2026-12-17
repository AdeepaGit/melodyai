
import { generateWithAI } from "@/lib/ai/provider";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";

const LYRICS_COST = 5;

const allowedGenres = [
    "Pop", "Rap", "Rock", "R&B", "Hip Hop",
    "Jazz", "Country", "Electronic", "Classical", "Lo-fi",
];

const allowedMoods = [
    "Happy", "Sad", "Romantic", "Energetic",
    "Relaxed", "Motivational", "Melancholic", "Dramatic",
];

const allowedLanguages = [
    "English", "Sinhala", "Japanese", "Spanish",
    "French", "Hindi", "Korean", "Other",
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
                { error: "Unauthorized. Please sign in to generate lyrics." },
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

        const { topic, genre, mood, language } =
            body as Record<string, unknown>;

        if (typeof topic !== "string" || !topic.trim()) {
            return Response.json(
                { error: "Please provide a song topic or idea." },
                { status: 400 }
            );
        }

        if (topic.length > 1000) {
            return Response.json(
                { error: "Song topic must not exceed 1000 characters." },
                { status: 400 }
            );
        }

        if (
            typeof genre !== "string" ||
            !allowedGenres.includes(genre)
        ) {
            return Response.json(
                { error: "Please select a valid music genre." },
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
            typeof language !== "string" ||
            !allowedLanguages.includes(language)
        ) {
            return Response.json(
                { error: "Please select a valid language." },
                { status: 400 }
            );
        }

        // 3. Ensure the user has a credit account.
        // Existing balances are preserved.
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
        if (account.balance < LYRICS_COST) {
            return Response.json(
                {
                    error: "Not enough credits to generate lyrics.",
                    requiredCredits: LYRICS_COST,
                    balance: account.balance,
                },
                { status: 402 }
            );
        }

        // 5. Build the Ollama prompt.
        const prompt = `
You are a professional songwriter and lyricist.

Write completely original song lyrics using these creative requirements:

Genre: ${genre}
Mood: ${mood}
Language: ${language}

Song idea:
<song_idea>
${topic.trim()}
</song_idea>

Instructions:
- Write original and meaningful lyrics.
- Follow the selected genre and mood.
- Write entirely in the requested language.
- Include these clearly labelled sections:
  [Verse 1]
  [Chorus]
  [Verse 2]
  [Bridge]
  [Final Chorus]
- Use natural expressions, creative imagery and appropriate rhymes.
- Make the chorus memorable.
- Do not include explanations or commentary.
- Return only the song lyrics.
`;

        // 6. Generate lyrics.
        // If this fails, no credits have been deducted.
        const lyrics = await generateWithAI(prompt);

        if (!lyrics || !lyrics.trim()) {
            throw new Error("The AI model returned empty lyrics.");
        }

        // 7. Atomically deduct credits and save the generation.
        // Both operations succeed together or roll back together.
        const result = await prisma.$transaction(async (tx) => {
            const deduction = await tx.creditAccount.updateMany({
                where: {
                    userId: user.id,
                    balance: {
                        gte: LYRICS_COST,
                    },
                },
                data: {
                    balance: {
                        decrement: LYRICS_COST,
                    },
                },
            });

            if (deduction.count !== 1) {
                throw new InsufficientCreditsError();
            }

            const generation = await tx.generation.create({
                data: {
                    userId: user.id,
                    type: "LYRICS",
                    title: topic.trim().slice(0, 80),
                    inputData: {
                        topic: topic.trim(),
                        genre,
                        mood,
                        language,
                    },
                    generatedContent: lyrics,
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

        // 8. Return the generated lyrics and updated balance.
        return Response.json({
            lyrics,
            generationId: result.generationId,
            saved: true,
            creditsUsed: LYRICS_COST,
            balance: result.balance,
        });

    } catch (error) {
        if (error instanceof InsufficientCreditsError) {
            return Response.json(
                {
                    error: "Not enough credits to generate lyrics.",
                    requiredCredits: LYRICS_COST,
                },
                { status: 402 }
            );
        }

        console.error("Generate lyrics API error:", error);

        return Response.json(
            {
                error:
                    error instanceof Error
                        ? error.message
                        : "Unable to generate lyrics. Please try again.",
            },
            { status: 502 }
        );
    }
}
