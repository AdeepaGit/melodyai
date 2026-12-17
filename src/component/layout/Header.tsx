
import { Bell, Coins, Menu } from "lucide-react";

interface HeaderProps {
    onMenuClick: () => void;
    creditBalance: number;
}

export default function Header({
    onMenuClick,
    creditBalance,
}: HeaderProps) {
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
                    <span>{creditBalance} Credits</span>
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
