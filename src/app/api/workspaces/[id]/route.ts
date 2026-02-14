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
            // In a real app we would include settings relation if it existed
            // For now we just return the workspace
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

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;

    try {
        const body = await request.json();
        const { businessName, industry } = body;

        // Update Workspace
        const workspace = await prisma.workspace.update({
            where: { id },
            data: {
                name: businessName,
                industry: industry
            }
        });

        return NextResponse.json(workspace);

    } catch (error) {
        console.error('Error updating workspace:', error);
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}
