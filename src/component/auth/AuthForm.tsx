
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Music2, Sparkles } from "lucide-react";

interface AuthFormProps {
    mode: "login" | "signup";
}

export default function AuthForm({ mode }: AuthFormProps) {
    const router = useRouter();
    const supabase = createClient();

    const isSignup = mode === "signup";

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setError("");
        setMessage("");

        // Preserve the page the user originally requested.
        const requestedNext = new URLSearchParams(
            window.location.search
        ).get("next");

        const destination =
            requestedNext?.startsWith("/") &&
                !requestedNext.startsWith("//")
                ? requestedNext
                : "/";

        if (isSignup && password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        setLoading(true);

        try {
            if (isSignup) {
                const { data, error: signupError } =
                    await supabase.auth.signUp({
                        email,
                        password,
                        options: {
                            emailRedirectTo: `${window.location.origin
                                }/auth/callback?next=${encodeURIComponent(
                                    destination
                                )}`,
                        },
                    });

                if (signupError) {
                    throw signupError;
                }

                if (!data.session) {
                    setMessage(
                        "Your account has been created. Please check your email to confirm your account before signing in."
                    );
                    return;
                }
            } else {
                const { error: loginError } =
                    await supabase.auth.signInWithPassword({
                        email,
                        password,
                    });

                if (loginError) {
                    throw loginError;
                }
            }

            router.replace(destination);
            router.refresh();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Authentication failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="auth-page">
            <div className="auth-background-glow" />

            <section className="auth-card">
                <Link href="/" className="auth-brand">
                    <span className="auth-brand-icon">
                        <Sparkles size={23} />
                    </span>

                    <span>
                        <strong>MelodyAI</strong>
                        <small>SONGWRITING STUDIO</small>
                    </span>
                </Link>

                <div className="auth-heading-icon">
                    <Music2 size={24} />
                </div>

                <div className="auth-heading">
                    <h1>
                        {isSignup
                            ? "Create your account"
                            : "Welcome back"}
                    </h1>

                    <p>
                        {isSignup
                            ? "Start creating something extraordinary."
                            : "Sign in to continue your creative journey."}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="form-group">
                        <label htmlFor="email">Email address</label>

                        <input
                            id="email"
                            type="email"
                            placeholder="you@example.com"
                            autoComplete="email"
                            value={email}
                            onChange={(event) =>
                                setEmail(event.target.value)
                            }
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Password</label>

                        <input
                            id="password"
                            type="password"
                            placeholder="Enter your password"
                            autoComplete={
                                isSignup
                                    ? "new-password"
                                    : "current-password"
                            }
                            value={password}
                            onChange={(event) =>
                                setPassword(event.target.value)
                            }
                            minLength={8}
                            required
                        />
                    </div>

                    {isSignup && (
                        <div className="form-group">
                            <label htmlFor="confirmPassword">
                                Confirm password
                            </label>

                            <input
                                id="confirmPassword"
                                type="password"
                                placeholder="Enter your password again"
                                autoComplete="new-password"
                                value={confirmPassword}
                                onChange={(event) =>
                                    setConfirmPassword(event.target.value)
                                }
                                minLength={8}
                                required
                            />
                        </div>
                    )}

                    {error && (
                        <div className="auth-message auth-error">
                            {error}
                        </div>
                    )}

                    {message && (
                        <div className="auth-message auth-success">
                            {message}
                        </div>
                    )}

                    <button
                        type="submit"
                        className="auth-submit"
                        disabled={loading}
                    >
                        {loading
                            ? "Please wait..."
                            : isSignup
                                ? "Create account"
                                : "Sign in"}
                    </button>
                </form>

                <div className="auth-switch">
                    {isSignup
                        ? "Already have an account?"
                        : "New to MelodyAI?"}{" "}

                    <Link href={isSignup ? "/login" : "/signup"}>
                        {isSignup ? "Sign in" : "Create an account"}
                    </Link>
                </div>

                <p className="auth-footer">
                    Your creative space. Your original sound.
                </p>
            </section>
        </main>
    );
}
