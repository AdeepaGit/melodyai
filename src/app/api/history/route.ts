
import { prisma } from "@/lib/prisma";

export async function GET() {
    try {
        const generations = await prisma.generation.findMany({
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
