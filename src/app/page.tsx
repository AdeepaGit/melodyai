
import DashboardLayout from "@/component/layout/DashboardLayout";

import WelcomeSection from "@/component/dashboard/WelcomeSection";
import CreditCard from "@/component/dashboard/CreditCard";
import FeatureCard from "@/component/dashboard/FeatureCard";
import RecentGenerations from "@/component/dashboard/RecentGenerations";

import {
  AudioLines,
  Music2,
} from "lucide-react";

export default function DashboardPage() {
  // Temporary initial balance.
  // Supabase will provide the real balance later.
  const credits = 10;

  return (
    <DashboardLayout>
      <div className="dashboard-page">
        <WelcomeSection />

        <div className="dashboard-grid">
          <div className="dashboard-main">
            <section className="features-section">
              <div className="section-heading">
                <div>
                  <h2>Creative Studio</h2>
                  <p>What would you like to create today?</p>
                </div>
              </div>

              <div className="features-grid">
                <FeatureCard
                  title="Lyric Generator"
                  description="Transform your ideas into original song lyrics with the power of AI."
                  href="/lyrics"
                  credits={5}
                  icon={Music2}
                  variant="lyrics"
                  features={[
                    "Multiple genres",
                    "Custom moods",
                    "Multiple languages",
                  ]}
                />

                <FeatureCard
                  title="Music Prompt Generator"
                  description="Create detailed music prompts for your next AI-generated track."
                  href="/music-prompts"
                  credits={2}
                  icon={AudioLines}
                  variant="prompts"
                  features={[
                    "Instrument selection",
                    "Vocal styles",
                    "Tempo control",
                  ]}
                />
              </div>
            </section>

            <RecentGenerations />
          </div>

          <aside className="dashboard-aside">
            <CreditCard balance={credits} />

            <div className="tip-card">
              <div className="tip-icon">
                <AudioLines size={20} />
              </div>

              <span className="tip-label">CREATIVE TIP</span>

              <h3>Start with a feeling.</h3>

              <p>
                The best songs often begin with a simple
                emotion or personal story. Give your AI
                generator a clear creative direction.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </DashboardLayout>
  );
}
