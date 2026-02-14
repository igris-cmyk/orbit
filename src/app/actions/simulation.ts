'use server';

import { prisma } from '@/lib/prisma';
import { getSession } from '@/app/actions/auth';
import { revalidatePath } from 'next/cache';

export async function simulateNewBooking() {
    const session = await getSession();
    let workspaceId = session?.workspaceId;

    if (!workspaceId) {
        const firstWorkspace = await prisma.workspace.findFirst();
        if (!firstWorkspace) {
            throw new Error('No workspace found in the database. Please complete onboarding first.');
        }
        workspaceId = firstWorkspace.id;
    }

    // --- DIVERSE DEMO SCENARIOS ---
    const scenarios = [
        { name: 'Rose Petal Vibrator', contact: 'Pleasure Seeker', service: 'Luxury Wellness Item', price: 189, alert: 'High demand: Stock low' },
        { name: 'Silicon Suction Toy', contact: 'Wellness Advocate', service: 'Intimacy Tech', price: 249, alert: 'New release popularity peak' },
        { name: 'Premium Lubricant Set', contact: 'Private Client', service: 'Wellness Accessory', price: 85, alert: 'Batch expiration inquiry' },
        { name: 'Wellness Package', contact: 'Wellness Enthusiast', service: 'Deep Tissue Massage', price: 120, alert: 'Massage oil supply low' },
        { name: 'Luxury Lifestyle', contact: 'Premium Client', service: 'Private Concierge Session', price: 300, alert: 'VIP Lounge capacity alert' },
        { name: 'Discrete Wellness', contact: 'Private Buyer', service: 'Intimacy Wellness Consult', price: 200, alert: 'Wellness inventory threshold reached' }
    ];

    // Determine how many orders to simulate (1 to 3)
    const orderCount = Math.floor(Math.random() * 3) + 1;
    const results = [];

    for (let i = 0; i < orderCount; i++) {
        const scenario = scenarios[Math.floor(Math.random() * scenarios.length)];
        
        // 1. Create a unique Contact
        const contact = await prisma.contact.create({
            data: {
                workspaceId,
                name: `${scenario.contact} ${Math.floor(Math.random() * 900) + 100}`,
                email: `demo-${Date.now()}-${i}@example.com`,
                source: 'simulation'
            }
        });

        // 2. Ensure Service exists
        let service = await prisma.service.findFirst({ where: { workspaceId, name: scenario.service } });
        if (!service) {
            service = await prisma.service.create({
                data: {
                    workspaceId,
                    name: scenario.service,
                    durationMin: 60,
                    price: scenario.price
                }
            });
        }

        // 3. Create Booking
        const booking = await prisma.booking.create({
            data: {
                workspaceId,
                contactId: contact.id,
                serviceId: service.id,
                scheduledAt: new Date(Date.now() + 86400000),
                status: 'confirmed'
            }
        });

        // 4. Create Activity Event
        await prisma.activityEvent.create({
            data: {
                workspaceId,
                eventType: 'booking_confirmed',
                description: `Simulated Order: ${scenario.name} for ${contact.name}`,
                entityType: 'booking',
                entityId: booking.id
            }
        });

        // 5. Create Message
        const conversation = await prisma.conversation.create({
            data: {
                workspaceId,
                contactId: contact.id,
                channel: 'email'
            }
        });

        await prisma.message.create({
            data: {
                conversationId: conversation.id,
                direction: 'outbound',
                content: `Hi ${contact.name}, your order for ${scenario.name} is confirmed!`,
                channel: 'email',
                isAutomated: true
            }
        });

        // 6. Create Alert (50% chance for more realism)
        if (Math.random() > 0.5) {
            await prisma.alert.create({
                data: {
                    workspaceId,
                    type: 'system',
                    severity: 'warning',
                    title: `Demo Alert: ${scenario.alert}`,
                    description: `Automated alert triggered by simulation of ${scenario.service}.`,
                    isRead: false
                }
            });
        }

        results.push(booking.id);
    }

    revalidatePath('/dashboard');
    revalidatePath('/alerts');
    revalidatePath('/inbox');

    return { success: true, count: orderCount, ids: results };
}
