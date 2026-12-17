
"use client";
import DashboardLayout from "@/component/layout/DashboardLayout";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
    AudioLines,
    CalendarDays,
    FileMusic,
    LoaderCircle,
    Music2,
    Search,
    X,
} from "lucide-react";

interface Generation {
    id: string;
    type: "LYRICS" | "MUSIC_PROMPT";
    title: string;
    inputData: Record<string, unknown>;
    generatedContent: string;
    createdAt: string;
    updatedAt: string;
}

type FilterType = "ALL" | "LYRICS" | "MUSIC_PROMPT";

export default function HistoryPage() {
    const [generations, setGenerations] = useState<Generation[]>([]);
    const [filter, setFilter] = useState<FilterType>("ALL");
    const [search, setSearch] = useState("");
    const [selected, setSelected] = useState<Generation | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchHistory = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch("/api/history", {
                cache: "no-store",
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Unable to load history.");
            }

            setGenerations(data.generations);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let cancelled = false;

        async function loadHistory() {
            try {
                const response = await fetch("/api/history", {
                    cache: "no-store",
                });

                if (!response.ok) {
                    throw new Error("Unable to load generation history.");
                }

                const data = await response.json();

                if (!cancelled) {
                    setGenerations(data.generations ?? []);
                    setError(null);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Something went wrong."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        void loadHistory();

        return () => {
            cancelled = true;
        };
    }, []);

    const filteredGenerations = useMemo(() => {
        return generations.filter((item) => {
            const matchesFilter =
                filter === "ALL" || item.type === filter;

            const matchesSearch = item.title
                .toLowerCase()
                .includes(search.toLowerCase());

            return matchesFilter && matchesSearch;
        });
    }, [generations, filter, search]);

    const formatDate = (date: string) => {
        return new Date(date).toLocaleString(undefined, {
            dateStyle: "medium",
            timeStyle: "short",
        });
    };

    return (
        <DashboardLayout>
            <div className="studio-page history-page">
                <div className="studio-page-header">
                    <div>
                        <div className="studio-eyebrow">
                            <FileMusic size={15} />
                            YOUR CREATIVE WORKSPACE
                        </div>

                        <h1>My Library</h1>

                        <p>
                            Your generated lyrics and music prompts,
                            all in one place. Revisit your creative ideas
                            whenever inspiration strikes.
                        </p>
                    </div>

                    <div className="studio-credit-indicator">
                        <span>Total generations</span>
                        <strong>{generations.length}</strong>
                    </div>
                </div>

                <div className="history-stats">
                    <div className="history-stat-card">
                        <div className="history-stat-icon lyrics">
                            <Music2 size={20} />
                        </div>
                        <div>
                            <span>Song Lyrics</span>
                            <strong>
                                {generations.filter(
                                    (item) => item.type === "LYRICS"
                                ).length}
                            </strong>
                        </div>
                    </div>

                    <div className="history-stat-card">
                        <div className="history-stat-icon prompts">
                            <AudioLines size={20} />
                        </div>
                        <div>
                            <span>Music Prompts</span>
                            <strong>
                                {generations.filter(
                                    (item) => item.type === "MUSIC_PROMPT"
                                ).length}
                            </strong>
                        </div>
                    </div>

                    <div className="history-stat-card">
                        <div className="history-stat-icon total">
                            <FileMusic size={20} />
                        </div>
                        <div>
                            <span>Total Saved</span>
                            <strong>{generations.length}</strong>
                        </div>
                    </div>
                </div>

                <section className="history-container">
                    <div className="history-toolbar">
                        <div className="history-filters">
                            {[
                                { label: "All", value: "ALL" },
                                { label: "Lyrics", value: "LYRICS" },
                                { label: "Music Prompts", value: "MUSIC_PROMPT" },
                            ].map((item) => (
                                <button
                                    key={item.value}
                                    className={`history-filter ${filter === item.value ? "active" : ""
                                        }`}
                                    onClick={() =>
                                        setFilter(item.value as FilterType)
                                    }
                                >
                                    {item.label}
                                </button>
                            ))}
                        </div>

                        <div className="history-search">
                            <Search size={16} />
                            <input
                                type="text"
                                placeholder="Search your creations..."
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                            />

                            {search && (
                                <button
                                    onClick={() => setSearch("")}
                                    aria-label="Clear search"
                                >
                                    <X size={15} />
                                </button>
                            )}
                        </div>
                    </div>

                    {loading ? (
                        <div className="history-message">
                            <LoaderCircle
                                size={28}
                                className="animate-spin"
                            />
                            <p>Loading your creative library...</p>
                        </div>
                    ) : error ? (
                        <div className="history-message history-error">
                            <p>{error}</p>
                            <button
                                className="generate-button"
                                onClick={() => void fetchHistory()}
                            >
                                Try again
                            </button>
                        </div>
                    ) : filteredGenerations.length === 0 ? (
                        <div className="history-message">
                            <div className="empty-state-icon">
                                <FileMusic size={25} />
                            </div>

                            <h3>
                                {search || filter !== "ALL"
                                    ? "No matching creations"
                                    : "Your library is waiting"}
                            </h3>

                            <p>
                                {search || filter !== "ALL"
                                    ? "Try another search or change your filter."
                                    : "Generate your first lyrics or music prompt and it will appear here."}
                            </p>
                        </div>
                    ) : (
                        <div className="history-list">
                            {filteredGenerations.map((item) => (
                                <article
                                    className="history-item"
                                    key={item.id}
                                >
                                    <div
                                        className={`history-item-icon ${item.type === "LYRICS"
                                            ? "lyrics"
                                            : "prompts"
                                            }`}
                                    >
                                        {item.type === "LYRICS" ? (
                                            <Music2 size={20} />
                                        ) : (
                                            <AudioLines size={20} />
                                        )}
                                    </div>

                                    <div className="history-item-content">
                                        <div className="history-item-top">
                                            <h3>{item.title}</h3>

                                            <span
                                                className={`history-type ${item.type === "LYRICS"
                                                    ? "lyrics"
                                                    : "prompts"
                                                    }`}
                                            >
                                                {item.type === "LYRICS"
                                                    ? "LYRICS"
                                                    : "MUSIC PROMPT"}
                                            </span>
                                        </div>

                                        <p className="history-preview">
                                            {item.generatedContent.slice(0, 180)}
                                            {item.generatedContent.length > 180
                                                ? "..."
                                                : ""}
                                        </p>

                                        <div className="history-item-footer">
                                            <span>
                                                <CalendarDays size={13} />
                                                {formatDate(item.createdAt)}
                                            </span>

                                            <button
                                                onClick={() => setSelected(item)}
                                                className="history-view-button"
                                            >
                                                View details
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}

                    {!loading && !error && generations.length > 0 && (
                        <div className="history-footer">
                            Showing {filteredGenerations.length} of{" "}
                            {generations.length} generations
                        </div>
                    )}
                </section>

                {selected && (
                    <div
                        className="history-modal-overlay"
                        onClick={() => setSelected(null)}
                    >
                        <div
                            className="history-modal"
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="history-modal-title"
                            onClick={(event) => event.stopPropagation()}
                        >
                            <div className="history-modal-header">
                                <div>
                                    <span className="studio-eyebrow">
                                        {selected.type === "LYRICS"
                                            ? "GENERATED LYRICS"
                                            : "MUSIC GENERATION PROMPT"}
                                    </span>
                                    <h2 id="history-modal-title">
                                        {selected.title}
                                    </h2>
                                </div>

                                <button
                                    className="history-modal-close"
                                    onClick={() => setSelected(null)}
                                    aria-label="Close details"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="history-modal-meta">
                                <span>{formatDate(selected.createdAt)}</span>
                                <span>
                                    {String(selected.inputData.genre ?? "Custom")}
                                </span>
                                <span>
                                    {String(selected.inputData.mood ?? "Custom")}
                                </span>
                            </div>

                            <pre className="history-modal-content">
                                {selected.generatedContent}
                            </pre>

                            <div className="history-modal-actions">
                                <button
                                    className="reset-button"
                                    onClick={() => setSelected(null)}
                                >
                                    Close
                                </button>

                                <button
                                    className="generate-button"
                                    onClick={() => {
                                        void navigator.clipboard.writeText(
                                            selected.generatedContent
                                        );
                                    }}
                                >
                                    Copy content
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
