"use client";

import { Bell, Coins, Menu } from "lucide-react";
import { useCredits } from "../credits/CreditProvider";

interface HeaderProps {
    onMenuClick: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
    const { balance, loading } = useCredits();

    return (
        <header className="dashboard-header">
            <button
                className="mobile-menu"
                onClick={onMenuClick}
                aria-label="Open navigation"
            >
                <Menu size={22} />
            </button>

            <div className="header-breadcrumb">
                <span>Workspace</span>
                <span className="breadcrumb-divider">/</span>
                <strong>Overview</strong>
            </div>

            <div className="header-actions">
                <div className="credit-badge">
                    <Coins size={17} />
                    <span>
                        {loading
                            ? "Loading..."
                            : `${balance ?? "--"} Credits`}
                    </span>
                </div>

                <button
                    className="notification-button"
                    aria-label="Notifications"
                >
                    <Bell size={19} />
                    <span className="notification-dot" />
                </button>
            </div>
        </header>
    );
}