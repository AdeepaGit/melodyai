
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    AudioLines,
    History,
    Home,
    Library,
    LogOut,
    Music2,
    Settings,
    Sparkles,
    X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface SidebarProps {
    isOpen: boolean;
    onClose: () => void;
}

const navigation = [
    { label: "Overview", href: "/", icon: Home },
    { label: "Lyric Studio", href: "/lyrics", icon: Music2 },
    { label: "Music Prompts", href: "/music-prompts", icon: AudioLines },
    { label: "My Library", href: "/history", icon: Library },
];

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
    const pathname = usePathname();
    const router = useRouter();
    const supabase = createClient();

    const [email, setEmail] = useState<string | null>(null);
    const [signingOut, setSigningOut] = useState(false);

    useEffect(() => {
        let mounted = true;

        async function loadUser() {
            const { data, error } = await supabase.auth.getUser();

            if (mounted && !error) {
                setEmail(data.user?.email ?? null);
            }
        }

        void loadUser();

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            if (mounted) {
                setEmail(session?.user.email ?? null);
            }
        });

        return () => {
            mounted = false;
            subscription.unsubscribe();
        };
    }, [supabase]);

    async function handleSignOut() {
        setSigningOut(true);

        try {
            const { error } = await supabase.auth.signOut();

            if (error) {
                throw error;
            }

            router.replace("/login");
            router.refresh();
        } catch {
            setSigningOut(false);
        }
    }

    const displayName = email?.split("@")[0] ?? "Account";
    const avatarLetter = email?.charAt(0).toUpperCase() ?? "A";

    return (
        <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
            <div className="sidebar-brand">
                <div className="brand-icon">
                    <Sparkles size={23} />
                </div>

                <div className="brand-text">
                    <h2>MelodyAI</h2>
                    <span>SONGWRITING STUDIO</span>
                </div>

                <button
                    className="mobile-close"
                    onClick={onClose}
                    aria-label="Close navigation"
                >
                    <X size={20} />
                </button>
            </div>

            <div className="sidebar-section">
                <p className="sidebar-heading">WORKSPACE</p>

                <nav className="sidebar-nav">
                    {navigation.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={onClose}
                                className={`nav-item ${isActive ? "active" : ""}`}
                            >
                                <Icon size={19} />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>
            </div>

            <div className="sidebar-section">
                <p className="sidebar-heading">PREFERENCES</p>

                <Link
                    href="/settings"
                    onClick={onClose}
                    className={`nav-item ${pathname === "/settings" ? "active" : ""}`}
                >
                    <Settings size={19} />
                    <span>Settings</span>
                </Link>
            </div>

            <div className="sidebar-bottom">
                <div className="sidebar-help">
                    <div className="help-icon">
                        <History size={18} />
                    </div>
                    <div>
                        <strong>Keep creating!</strong>
                        <p>Your next hit starts here.</p>
                    </div>
                </div>

                <div className="sidebar-profile">
                    <div className="avatar">{avatarLetter}</div>

                    <div className="profile-info">
                        <strong title={email ?? ""}>{displayName}</strong>
                        <span>Free Plan</span>
                    </div>

                    <button
                        type="button"
                        className="sidebar-logout"
                        onClick={handleSignOut}
                        disabled={signingOut}
                        aria-label="Sign out"
                        title="Sign out"
                    >
                        <LogOut size={17} />
                    </button>
                </div>
            </div>
        </aside>
    );
}
