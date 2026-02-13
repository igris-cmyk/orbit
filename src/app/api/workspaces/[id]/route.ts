
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;

    try {
        const workspace = await prisma.workspace.findUnique({
            where: { id },
            select: {
                id: true,
                name: true,
                industry: true,
                services: {
                    select: {
                        id: true,
                        name: true,
                        durationMin: true,
                        price: true
                    }
                }
            }
        });

        if (!workspace) {
            return NextResponse.json(
                { error: 'Workspace not found' },
                { status: 404 }
            );
        }

        return NextResponse.json(workspace);
    } catch (error) {
        console.error('Error fetching workspace:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}
