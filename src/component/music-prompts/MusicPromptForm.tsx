
"use client";

import { useState } from "react";
import {
    AudioLines,
    Sparkles,
    RotateCcw,
    Copy,
    RefreshCw,
    Loader2,
    Check,
} from "lucide-react";
import { useCredits } from "../credits/CreditProvider";

const instruments = [
    "Piano",
    "Acoustic Guitar",
    "Electric Guitar",
    "Drums",
    "Bass",
    "Violin",
    "Synthesizer",
    "Flute",
    "Strings",
    "Saxophone",
];

export default function MusicPromptForm() {
    const { balance, setBalance, loading: creditsLoading } = useCredits();
    const [idea, setIdea] = useState("");
    const [genre, setGenre] = useState("Pop");
    const [mood, setMood] = useState("Energetic");
    const [vocal, setVocal] = useState("Male Vocals");
    const [tempo, setTempo] = useState("Medium");

    const [selectedInstruments, setSelectedInstruments] =
        useState<string[]>(["Piano", "Drums"]);

    const [musicPrompt, setMusicPrompt] = useState("");
    const [status, setStatus] = useState("");
    const [isGenerating, setIsGenerating] = useState(false);
    const [isCopied, setIsCopied] = useState(false);

    function toggleInstrument(instrument: string) {
        setSelectedInstruments((previous) =>
            previous.includes(instrument)
                ? previous.filter((item) => item !== instrument)
                : [...previous, instrument]
        );
    }

    async function generatePrompt() {
        setStatus("");
        setIsCopied(false);

        if (!idea.trim()) {
            setStatus("Please describe your music idea.");
            return;
        }

        if (selectedInstruments.length === 0) {
            setStatus("Please select at least one instrument.");
            return;
        }

        if (balance !== null && balance < 2) {
            setStatus("Insufficient credits. You need 2 credits to generate a music prompt.");
            return;
        }

        setIsGenerating(true);

        try {
            const response = await fetch("/api/generate-prompt", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    idea: idea.trim(),
                    genre,
                    mood,
                    instruments: selectedInstruments,
                    vocal,
                    tempo,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error || "Failed to generate music prompt."
                );
            }

            if (!data.musicPrompt?.trim()) {
                throw new Error("The AI returned an empty music prompt.");
            }

            setMusicPrompt(data.musicPrompt);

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
            setIsGenerating(false);
        }
    }

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        await generatePrompt();
    }

    async function handleCopy() {
        if (!musicPrompt) return;

        try {
            await navigator.clipboard.writeText(musicPrompt);
            setIsCopied(true);
            setStatus("");
        } catch {
            setStatus("Unable to copy. Please select and copy the text manually.");
        }
    }

    function handleReset() {
        setIdea("");
        setGenre("Pop");
        setMood("Energetic");
        setVocal("Male Vocals");
        setTempo("Medium");
        setSelectedInstruments(["Piano", "Drums"]);
        setMusicPrompt("");
        setStatus("");
        setIsCopied(false);
    }

    return (
        <div className="studio-grid">
            <section className="studio-form-card">
                <div className="studio-card-heading">
                    <div className="studio-heading-icon prompt-icon">
                        <AudioLines size={21} />
                    </div>

                    <div>
                        <h2>Music Details</h2>
                        <p>Define the sound and atmosphere of your music.</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="studio-form">
                    <div className="form-group">
                        <label htmlFor="music-idea">
                            Music Idea <span>*</span>
                        </label>

                        <textarea
                            id="music-idea"
                            value={idea}
                            onChange={(e) => setIdea(e.target.value)}
                            placeholder="Example: An uplifting cinematic soundtrack for a journey through beautiful landscapes..."
                            rows={4}
                            maxLength={1000}
                            disabled={isGenerating || creditsLoading}
                        />

                        <div className="field-hint">
                            Describe the atmosphere and musical direction.
                            <span>{idea.length}/1000</span>
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="music-genre">Genre</label>

                            <select
                                id="music-genre"
                                value={genre}
                                onChange={(e) => setGenre(e.target.value)}
                                disabled={isGenerating || creditsLoading}
                            >
                                <option>Pop</option>
                                <option>Rock</option>
                                <option>Hip Hop</option>
                                <option>R&B</option>
                                <option>Jazz</option>
                                <option>Electronic</option>
                                <option>Classical</option>
                                <option>Ambient</option>
                                <option>Lo-fi</option>
                                <option>Cinematic</option>
                                <option>Country</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="music-mood">Mood</label>

                            <select
                                id="music-mood"
                                value={mood}
                                onChange={(e) => setMood(e.target.value)}
                                disabled={isGenerating || creditsLoading}
                            >
                                <option>Energetic</option>
                                <option>Happy</option>
                                <option>Sad</option>
                                <option>Romantic</option>
                                <option>Peaceful</option>
                                <option>Dramatic</option>
                                <option>Mysterious</option>
                                <option>Inspirational</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Instruments</label>

                        <div className="instrument-grid">
                            {instruments.map((instrument) => {
                                const selected =
                                    selectedInstruments.includes(instrument);

                                return (
                                    <button
                                        key={instrument}
                                        type="button"
                                        aria-pressed={selected}
                                        disabled={isGenerating || creditsLoading}
                                        className={`instrument-option ${selected ? "selected" : ""
                                            }`}
                                        onClick={() => toggleInstrument(instrument)}
                                    >
                                        <span className="instrument-check">
                                            {selected ? "✓" : "+"}
                                        </span>
                                        {instrument}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="vocal-style">Vocal Style</label>

                            <select
                                id="vocal-style"
                                value={vocal}
                                onChange={(e) => setVocal(e.target.value)}
                                disabled={isGenerating || creditsLoading}
                            >
                                <option>Male Vocals</option>
                                <option>Female Vocals</option>
                                <option>Duet</option>
                                <option>Choir</option>
                                <option>Instrumental Only</option>
                                <option>Soft Vocals</option>
                                <option>Powerful Vocals</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="music-tempo">Tempo / Energy</label>

                            <select
                                id="music-tempo"
                                value={tempo}
                                onChange={(e) => setTempo(e.target.value)}
                                disabled={isGenerating || creditsLoading}
                            >
                                <option>Slow</option>
                                <option>Medium</option>
                                <option>Fast</option>
                                <option>Very Energetic</option>
                            </select>
                        </div>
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
                            disabled={isGenerating || creditsLoading}
                        >
                            <RotateCcw size={16} />
                            Reset
                        </button>

                        <button
                            type="submit"
                            className="generate-button"
                            disabled={isGenerating || creditsLoading}
                        >
                            {isGenerating ? (
                                <>
                                    <Loader2 size={17} className="animate-spin" />
                                    Generating...
                                </>
                            ) : (
                                <>
                                    <Sparkles size={17} />
                                    Generate Prompt
                                    <span>2 credits</span>
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </section>

            <section className="studio-result-card">
                <div className="result-heading">
                    <div>
                        <h2>Generated Music Prompt</h2>
                        <p>
                            {musicPrompt
                                ? "Your AI-generated music prompt is ready."
                                : "Your detailed music prompt will appear here."}
                        </p>
                    </div>
                </div>

                {musicPrompt ? (
                    <>
                        <div className="result-actions">
                            <button
                                type="button"
                                className="reset-button"
                                onClick={handleCopy}
                            >
                                {isCopied ? (
                                    <>
                                        <Check size={16} />
                                        Copied
                                    </>
                                ) : (
                                    <>
                                        <Copy size={16} />
                                        Copy
                                    </>
                                )}
                            </button>

                            <button
                                type="button"
                                className="reset-button"
                                onClick={generatePrompt}
                                disabled={isGenerating || creditsLoading}
                            >
                                {isGenerating ? (
                                    <Loader2 size={16} className="animate-spin" />
                                ) : (
                                    <RefreshCw size={16} />
                                )}
                                Regenerate
                            </button>
                        </div>

                        <div className="generated-content">
                            <pre className="generated-text">
                                {musicPrompt}
                            </pre>
                        </div>
                    </>
                ) : (
                    <div className="result-empty">
                        <div className="result-empty-icon prompt-result-icon">
                            {isGenerating ? (
                                <Loader2 size={29} className="animate-spin" />
                            ) : (
                                <AudioLines size={29} />
                            )}
                        </div>

                        <h3>
                            {isGenerating
                                ? "Creating your music prompt..."
                                : "Design your perfect sound"}
                        </h3>

                        <p>
                            {isGenerating
                                ? "Your AI assistant is composing a detailed music prompt. This may take a little while."
                                : "Select your musical preferences and generate a detailed prompt for an AI music generator."}
                        </p>
                    </div>
                )}
            </section>
        </div>
    );
}
