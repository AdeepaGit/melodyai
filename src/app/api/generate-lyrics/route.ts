
import { generateWithOllama } from "@/lib/ai/ollama";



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

export async function POST(request: Request) {
    try {
        const body = await request.json();

        const { topic, genre, mood, language } = body;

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

        if (!allowedGenres.includes(genre)) {
            return Response.json(
                { error: "Please select a valid music genre." },
                { status: 400 }
            );
        }

        if (!allowedMoods.includes(mood)) {
            return Response.json(
                { error: "Please select a valid mood." },
                { status: 400 }
            );
        }

        if (!allowedLanguages.includes(language)) {
            return Response.json(
                { error: "Please select a valid language." },
                { status: 400 }
            );
        }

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

        const lyrics = await generateWithOllama(prompt);

        return Response.json({ lyrics });
    } catch (error) {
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
