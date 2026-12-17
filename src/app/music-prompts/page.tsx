
import DashboardLayout from "@/component/layout/DashboardLayout";
import MusicPromptForm from "@/component/music-prompts/MusicPromptForm";
import { Sparkles } from "lucide-react";

export default function MusicPromptsPage() {
    return (
        <DashboardLayout>
            <div className="studio-page">
                <div className="studio-page-header">
                    <div>
                        <div className="studio-eyebrow">
                            <Sparkles size={14} />
                            AI CREATIVE STUDIO
                        </div>

                        <h1>Music Prompt Studio</h1>

                        <p>
                            Design detailed musical concepts and transform
                            your ideas into professional AI music prompts.
                        </p>
                    </div>

                    <div className="studio-credit-indicator">
                        <span>Generation cost</span>
                        <strong>2 Credits</strong>
                    </div>
                </div>

                <MusicPromptForm />
            </div>
        </DashboardLayout>
    );
}
