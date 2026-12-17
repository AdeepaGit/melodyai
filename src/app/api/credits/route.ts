
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import { connection } from "next/server";

export async function GET() {
    await connection();
    try {
        // 1. Verify the authenticated user.
        const supabase = await createClient();

        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json(
                { error: "Unauthorized. Please sign in." },
                { status: 401 }
            );
        }

        // 2. Create an account with 10 credits if one doesn't exist.
        // Existing balances are never reset.
        const account = await prisma.creditAccount.upsert({
            where: {
                userId: user.id,
            },
            create: {
                userId: user.id,
                balance: 10,
            },
            update: {},
            select: {
                balance: true,
            },
        });

        // 3. Return the current balance.
        return NextResponse.json(
            { balance: account.balance },
            {
                headers: {
                    "Cache-Control": "no-store",
                },
            }
        );
    } catch (error) {
        console.error("Credits API error:", error);

        return NextResponse.json(
            { error: "Unable to retrieve credit balance." },
            { status: 500 }
        );
    }
}
