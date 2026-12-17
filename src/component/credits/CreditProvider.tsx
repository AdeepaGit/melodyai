"use client";

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from "react";

interface CreditContextType {
    balance: number | null;
    loading: boolean;
    error: string | null;
    setBalance: (balance: number) => void;
    refreshCredits: () => Promise<void>;
}

const CreditContext = createContext<CreditContextType | undefined>(undefined);

export function CreditProvider({ children }: { children: ReactNode }) {
    const [balance, setBalance] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const refreshCredits = useCallback(async () => {
        try {
            setError(null);

            const response = await fetch("/api/credits", {
                method: "GET",
                cache: "no-store",
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Unable to load credits.");
            }

            setBalance(data.balance);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load credits."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            void refreshCredits();
        }, 0);

        return () => clearTimeout(timer);
    }, [refreshCredits]);

    return (
        <CreditContext.Provider
            value={{
                balance,
                loading,
                error,
                setBalance,
                refreshCredits,
            }}
        >
            {children}
        </CreditContext.Provider>
    );
}

export function useCredits() {
    const context = useContext(CreditContext);

    if (!context) {
        throw new Error("useCredits must be used inside CreditProvider.");
    }

    return context;
}