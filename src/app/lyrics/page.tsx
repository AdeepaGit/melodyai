
import DashboardLayout from "@/component/layout/DashboardLayout";
import LyricsForm from "@/component/lyrics/LyricsForm";
import { Sparkles } from "lucide-react";

export default function LyricsPage() {
    return (
        <DashboardLayout>
            <div className="studio-page">
                <div className="studio-page-header">
                    <div>
                        <div className="studio-eyebrow">
                            <Sparkles size={14} />
                            AI CREATIVE STUDIO
                        </div>

                        <h1>Lyric Studio</h1>

                        <p>
                            Turn your imagination into original song lyrics.
                            Describe your idea and let AI help bring it to life.
                        </p>
                    </div>

                    <div className="studio-credit-indicator">
                        <span>Generation cost</span>
                        <strong>5 Credits</strong>
                    </div>
                </div>

                <LyricsForm />
            </div>
        </DashboardLayout>
    );
}
