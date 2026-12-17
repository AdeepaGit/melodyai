
import { generateWithOllama } from "@/lib/ai/ollama";
import { prisma } from "@/lib/prisma";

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

export async function POST(request: Request) {
    try {
        const body = await request.json();

        const {
            idea,
            genre,
            mood,
            instruments,
            vocal,
            tempo,
        } = body;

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

        if (!allowedGenres.includes(genre)) {
            return Response.json(
                { error: "Please select a valid genre." },
                { status: 400 }
            );
        }

        if (!allowedMoods.includes(mood)) {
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

        if (!allowedVocals.includes(vocal)) {
            return Response.json(
                { error: "Please select a valid vocal style." },
                { status: 400 }
            );
        }

        if (!allowedTempos.includes(tempo)) {
            return Response.json(
                { error: "Please select a valid tempo." },
                { status: 400 }
            );
        }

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

        // Generate music prompt using Ollama.
        const musicPrompt = await generateWithOllama(prompt);

        // Save the generation to Supabase through Prisma.
        let generationId: string | null = null;

        try {
            const generation = await prisma.generation.create({
                data: {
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

            generationId = generation.id;
        } catch (databaseError) {
            console.error(
                "Failed to save generated music prompt:",
                databaseError
            );
        }

        return Response.json({
            musicPrompt,
            generationId,
            saved: generationId !== null,
        });
    } catch (error) {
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
