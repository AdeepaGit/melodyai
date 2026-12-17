
"use client";

import { useState } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";

interface DashboardLayoutProps {
    children: React.ReactNode;
}

export default function DashboardLayout({
    children,
}: DashboardLayoutProps) {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // Temporary UI balance.
    // We will replace this with authenticated database data.
    const creditBalance = 10;

    return (
        <div className="app-layout">
            <Sidebar
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />

            {sidebarOpen && (
                <button
                    className="sidebar-overlay"
                    onClick={() => setSidebarOpen(false)}
                    aria-label="Close navigation overlay"
                />
            )}

            <div className="main-area">
                <Header
                    onMenuClick={() => setSidebarOpen(true)}
                    creditBalance={creditBalance}
                />

                <main className="dashboard-content">
                    {children}
                </main>
            </div>
        </div>
    );
}
