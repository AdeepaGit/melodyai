
import Link from "next/link";
import {
    ArrowRight,
    AudioLines,
    Music2,
    Sparkles,
} from "lucide-react";

export default function RecentGenerations() {
    return (
        <section className="recent-section">
            <div className="section-heading">
                <div>
                    <h2>Recent Generations</h2>
                    <p>Your latest creative projects</p>
                </div>

                <Link href="/history" className="view-all-link">
                    View all
                    <ArrowRight size={16} />
                </Link>
            </div>

            <div className="empty-state">
                <div className="empty-state-icon">
                    <AudioLines size={29} />
                    <Music2 size={19} />
                </div>

                <h3>Your creative journey starts here</h3>

                <p>
                    You haven&apos;t generated anything yet.
                    Start creating your first song or music prompt.
                </p>

                <div className="empty-state-decoration">
                    <Sparkles size={14} />
                    Every great song starts with an idea.
                </div>
            </div>
        </section>
    );
}
