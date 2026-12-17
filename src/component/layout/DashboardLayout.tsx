"use client";

import { useState } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import { CreditProvider } from "../credits/CreditProvider";

interface DashboardLayoutProps {
    children: React.ReactNode;
}

export default function DashboardLayout({
    children,
}: DashboardLayoutProps) {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <CreditProvider>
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
                    />

                    <main className="dashboard-content">
                        {children}
                    </main>
                </div>
            </div>
        </CreditProvider>
    );
}