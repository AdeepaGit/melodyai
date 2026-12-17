
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

export default function WelcomeSection() {
    return (
        <section className="welcome-section">
            <div className="welcome-content">
                <div className="welcome-label">
                    <Sparkles size={15} />
                    <span>YOUR CREATIVE SPACE</span>
                </div>

                <h1>
                    Turn your ideas into
                    <span> beautiful music.</span>
                </h1>

                <p>
                    Create original lyrics and discover your next
                    musical masterpiece with AI-powered creativity.
                </p>

                <div className="welcome-actions">
                    <Link href="/lyrics" className="primary-button">
                        Start Creating
                        <ArrowRight size={17} />
                    </Link>

                    <Link href="/music-prompts" className="secondary-button">
                        Explore Music Prompts
                    </Link>
                </div>
            </div>

            <div className="welcome-decoration">
                <div className="orb orb-one" />
                <div className="orb orb-two" />

                <div className="music-visual">
                    <Sparkles size={32} />
                    <div className="waveform">
                        {[20, 35, 55, 32, 65, 42, 75, 45, 30, 60, 38, 22]
                            .map((height, index) => (
                                <span
                                    key={index}
                                    style={{ height: `${height}px` }}
                                />
                            ))}
                    </div>
                    <span>CREATE SOMETHING AMAZING</span>
                </div>
            </div>
        </section>
    );
}
