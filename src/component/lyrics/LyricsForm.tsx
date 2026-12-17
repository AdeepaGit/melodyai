
"use client";

import { useState } from "react";
import {
    Music2,
    Sparkles,
    RotateCcw,
    Copy,
    RefreshCw,
    Loader2,
    Check,
} from "lucide-react";
import { useCredits } from "../credits/CreditProvider";

export default function LyricsForm() {

    const { balance, setBalance, loading: creditsLoading } = useCredits();
    const [topic, setTopic] = useState("");
    const [genre, setGenre] = useState("Pop");
    const [mood, setMood] = useState("Happy");
    const [language, setLanguage] = useState("English");

    const [status, setStatus] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [lyrics, setLyrics] = useState("");
    const [copied, setCopied] = useState(false);

    async function generateLyrics() {
        setStatus("");
        setCopied(false);

        if (balance !== null && balance < 5) {
            setStatus("Insufficient credits. You need 5 credits to generate lyrics.");
            return;
        }

        setIsLoading(true);

        try {
            const response = await fetch("/api/generate-lyrics", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    topic,
                    genre,
                    mood,
                    language,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Unable to generate lyrics.");
            }

            setLyrics(data.lyrics);

            if (typeof data.balance === "number") {
                setBalance(data.balance);
            }
        } catch (error) {
            setStatus(
                error instanceof Error
                    ? error.message
                    : "Something went wrong. Please try again."
            );
        } finally {
            setIsLoading(false);
        }
    }

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (!topic.trim()) {
            setStatus("Please enter a song topic or idea.");
            return;
        }

        await generateLyrics();
    }

    async function handleCopy() {
        try {
            await navigator.clipboard.writeText(lyrics);
            setCopied(true);
        } catch {
            setStatus("Unable to copy lyrics. Please try again.");
        }
    }

    function handleReset() {
        setTopic("");
        setGenre("Pop");
        setMood("Happy");
        setLanguage("English");
        setStatus("");
        setLyrics("");
        setCopied(false);
    }

    return (
        <div className="studio-grid">
            <section className="studio-form-card">
                <div className="studio-card-heading">
                    <div className="studio-heading-icon lyrics-icon">
                        <Music2 size={21} />
                    </div>
                    <div>
                        <h2>Song Details</h2>
                        <p>Tell us about the song you want to create.</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="studio-form">
                    <div className="form-group">
                        <label htmlFor="song-topic">
                            Song Topic or Idea <span>*</span>
                        </label>

                        <textarea
                            id="song-topic"
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            placeholder="Example: A person finding hope and strength after a difficult journey..."
                            rows={5}
                            maxLength={1000}
                            disabled={isLoading || creditsLoading}
                        />

                        <div className="field-hint">
                            Describe the story, theme or message of your song.
                            <span>{topic.length}/1000</span>
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="song-genre">Music Genre</label>

                            <select
                                id="song-genre"
                                value={genre}
                                onChange={(e) => setGenre(e.target.value)}
                                disabled={isLoading || creditsLoading}
                            >
                                <option>Pop</option>
                                <option>Rap</option>
                                <option>Rock</option>
                                <option>R&B</option>
                                <option>Hip Hop</option>
                                <option>Jazz</option>
                                <option>Country</option>
                                <option>Electronic</option>
                                <option>Classical</option>
                                <option>Lo-fi</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="song-mood">Mood</label>

                            <select
                                id="song-mood"
                                value={mood}
                                onChange={(e) => setMood(e.target.value)}
                                disabled={isLoading || creditsLoading}
                            >
                                <option>Happy</option>
                                <option>Sad</option>
                                <option>Romantic</option>
                                <option>Energetic</option>
                                <option>Relaxed</option>
                                <option>Motivational</option>
                                <option>Melancholic</option>
                                <option>Dramatic</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="song-language">Language</label>

                        <select
                            id="song-language"
                            value={language}
                            onChange={(e) => setLanguage(e.target.value)}
                            disabled={isLoading || creditsLoading}
                        >
                            <option>English</option>
                            <option>Sinhala</option>
                            <option>Japanese</option>
                            <option>Spanish</option>
                            <option>French</option>
                            <option>Hindi</option>
                            <option>Korean</option>
                            <option>Other</option>
                        </select>
                    </div>

                    {status && (
                        <div className="form-status" role="alert">
                            {status}
                        </div>
                    )}

                    <div className="form-actions">
                        <button
                            type="button"
                            className="reset-button"
                            onClick={handleReset}
                            disabled={isLoading || creditsLoading}
                        >
                            <RotateCcw size={16} />
                            Reset
                        </button>

                        <button
                            type="submit"
                            className="generate-button"
                            disabled={isLoading || creditsLoading}
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 size={17} className="animate-spin" />
                                    Generating...
                                </>
                            ) : (
                                <>
                                    <Sparkles size={17} />
                                    Generate Lyrics
                                    <span>5 credits</span>
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </section>

            <section className="studio-result-card">
                <div className="result-heading">
                    <div>
                        <h2>Generated Lyrics</h2>
                        <p>
                            {lyrics
                                ? "Your AI-generated song is ready."
                                : "Your AI-generated song will appear here."}
                        </p>
                    </div>

                    {lyrics && (
                        <div className="result-actions">
                            <button
                                type="button"
                                className="reset-button"
                                onClick={handleCopy}
                                title="Copy lyrics"
                            >
                                {copied ? <Check size={16} /> : <Copy size={16} />}
                                {copied ? "Copied" : "Copy"}
                            </button>

                            <button
                                type="button"
                                className="reset-button"
                                onClick={generateLyrics}
                                disabled={isLoading || creditsLoading}
                                title="Regenerate lyrics"
                            >
                                <RefreshCw size={16} />
                                Regenerate
                            </button>
                        </div>
                    )}
                </div>

                {isLoading ? (
                    <div className="result-empty" aria-live="polite">
                        <Loader2
                            size={32}
                            className="animate-spin"
                        />
                        <h3>Creating your lyrics...</h3>
                        <p>
                            MelodyAI is composing your song.
                            This may take a little time.
                        </p>
                    </div>
                ) : lyrics ? (
                    <div className="generated-content">
                        <pre className="generated-text">{lyrics}</pre>
                    </div>
                ) : (
                    <div className="result-empty">
                        <div className="result-empty-icon lyrics-result-icon">
                            <Music2 size={29} />
                        </div>

                        <h3>Your next song starts here</h3>

                        <p>
                            Enter your song details and generate original
                            lyrics. Your creation will appear in this space.
                        </p>
                    </div>
                )}
            </section>
        </div>
    );
}
