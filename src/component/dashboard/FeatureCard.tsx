
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface FeatureCardProps {
    title: string;
    description: string;
    href: string;
    credits: number;
    icon: LucideIcon;
    variant: "lyrics" | "prompts";
    features: string[];
}

export default function FeatureCard({
    title,
    description,
    href,
    credits,
    icon: Icon,
    variant,
    features,
}: FeatureCardProps) {
    return (
        <Link
            href={href}
            className={`feature-card feature-${variant}`}
        >
            <div className="feature-card-top">
                <div className={`feature-icon ${variant}`}>
                    <Icon size={25} />
                </div>

                <span className="feature-arrow">
                    <ArrowUpRight size={20} />
                </span>
            </div>

            <h3>{title}</h3>

            <p>{description}</p>

            <div className="feature-tags">
                {features.map((feature) => (
                    <span key={feature}>{feature}</span>
                ))}
            </div>

            <div className="feature-footer">
                <span>Generation cost</span>
                <strong>{credits} Credits</strong>
            </div>
        </Link>
    );
}
