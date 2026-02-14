'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function getServices(workspaceId?: string) {
    if (!workspaceId) {
        const workspace = await prisma.workspace.findFirst();
        if (!workspace) return [];
        workspaceId = workspace.id;
    }

    return await prisma.service.findMany({
        where: { workspaceId },
        orderBy: { name: 'asc' }
    });
}

export async function createService(data: {
    workspaceId: string;
    name: string;
    description?: string;
    durationMin: number;
    price: number;
    slug?: string;
    availability?: any;
}) {
    try {
        const service = await prisma.service.create({
            data: {
                workspaceId: data.workspaceId,
                name: data.name,
                description: data.description,
                durationMin: data.durationMin,
                price: data.price,
                slug: data.slug || data.name.toLowerCase().replace(/ /g, '-'),
                availability: data.availability
            }
        });
        revalidatePath('/services'); // Assuming we add a page there
        revalidatePath('/settings');
        return service;
    } catch (error) {
        console.error('Failed to create service:', error);
        throw error;
    }
}

export async function updateService(id: string, data: Partial<{
    name: string;
    description: string;
    durationMin: number;
    price: number;
    slug: string;
    availability: any;
}>) {
    try {
        const service = await prisma.service.update({
            where: { id },
            data
        });
        revalidatePath('/settings');
        return service;
    } catch (error) {
        console.error('Failed to update service:', error);
        throw error;
    }
}

export async function deleteService(id: string) {
    try {
        await prisma.service.delete({ where: { id } });
        revalidatePath('/settings');
    } catch (error) {
        console.error('Failed to delete service:', error);
        throw error;
    }
}
