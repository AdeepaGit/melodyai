
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import { connection } from "next/server";

export async function GET() {
    await connection();
    try {
        // 1. Verify the authenticated Supabase user.
        const supabase = await createClient();

        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
            return Response.json(
                { error: "Unauthorized. Please sign in to view your history." },
                { status: 401 }
            );
        }

        // 2. Retrieve only this user's generations.
        const generations = await prisma.generation.findMany({
            where: {
                userId: user.id,
            },
            orderBy: {
                createdAt: "desc",
            },
            select: {
                id: true,
                type: true,
                title: true,
                inputData: true,
                generatedContent: true,
                createdAt: true,
                updatedAt: true,
            },
            take: 100,
        });

        // 3. Return user-specific history.
        return Response.json({
            generations,
            total: generations.length,
        });

    } catch (error) {
        console.error("History API error:", error);

        return Response.json(
            { error: "Unable to load generation history." },
            { status: 500 }
        );
    }
}
