"use client";

import { Coins, Info, Sparkles } from "lucide-react";
import { useCredits } from "../credits/CreditProvider";

export default function CreditCard() {
    const { balance, loading } = useCredits();

    return (
        <section className="credit-card">
            <div className="credit-card-top">
                <div>
                    <span className="card-eyebrow">YOUR BALANCE</span>

                    <h2>
                        {loading ? "..." : balance ?? "--"}{" "}
                        <span>Credits</span>
                    </h2>
                </div>

                <div className="credit-icon">
                    <Coins size={25} />
                </div>
            </div>

            <div className="credit-divider" />

            <div className="credit-costs">
                <div>
                    <Sparkles size={15} />
                    <span>Lyrics generation</span>
                    <strong>5 credits</strong>
                </div>

                <div>
                    <Sparkles size={15} />
                    <span>Music prompt</span>
                    <strong>2 credits</strong>
                </div>
            </div>

            <div className="credit-note">
                <Info size={14} />
                <span>
                    Credits are only used after successful generation.
                </span>
            </div>
        </section>
    );
}