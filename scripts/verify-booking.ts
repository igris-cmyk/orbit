import fs from 'fs';
import path from 'path';

// Simple .env parser to ensure DATABASE_URL is loaded
const envPath = path.resolve(__dirname, '../.env');
if (fs.existsSync(envPath)) {
    console.log('Loading .env from', envPath);
    const envConfig = fs.readFileSync(envPath, 'utf-8');
    envConfig.split('\n').forEach(line => {
        const [key, ...valueParts] = line.split('=');
        if (key && valueParts.length > 0) {
             const val = valueParts.join('=').trim();
             // Remove quotes if present
             const cleanVal = val.replace(/^["'](.*)["']$/, '$1');
             if (!process.env[key.trim()]) {
                 process.env[key.trim()] = cleanVal;
             }
        }
    });
} else {
    console.error('.env file not found at', envPath);
}

import { prisma } from '../src/lib/prisma';
import { getAvailableSlots, createPublicBooking } from '../src/app/actions/public-booking';
import { createService } from '../src/app/actions/services';
import { addDays, format, startOfTomorrow } from 'date-fns';

async function main() {
    console.log('--- Starting Booking System Verification ---');

    // MOCK: Ensure we have a workspace
    let workspace = await prisma.workspace.findFirst({
        where: { name: 'Test Workspace' }
    });
    
    if (!workspace) {
        workspace = await prisma.workspace.create({
            data: {
                name: 'Test Workspace',
                industry: 'Testing'
            }
        });
        console.log('Creates Test Workspace:', workspace.id);
    } else {
        console.log('Using Workspace:', workspace.id);
    }

    // 1. Create a Service
    const slug = `test-service-${Date.now()}`;
    console.log('\n1. Creating Service with Slug:', slug);
    const service = await createService({
        workspaceId: workspace.id,
        name: 'Test Consultation',
        description: 'A test service for verification',
        durationMin: 30, // 30 min duration
        price: 50,
        slug: slug,
        availability: {
             days: [0, 1, 2, 3, 4, 5, 6], // Every day
             hours: { start: '09:00', end: '12:00' } // 9 AM to 12 PM
        }
    });
    console.log('Service Created:', service.id);

    // 2. Check Availability for Tomorrow
    const tomorrow = startOfTomorrow(); // Ensuring it's a future date
    const dateStr = format(tomorrow, 'yyyy-MM-dd');
    console.log(`\n2. Checking Availability for ${dateStr}...`);
    
    const slots = await getAvailableSlots(service.id, dateStr);
    console.log('Available Slots:', slots);
    
    // Expected: 09:00, 09:30, 10:00, 10:30, 11:00, 11:30 (ending at 12:00)
    // 09:00-09:30, 09:30-10:00...
    if (slots.length === 0) {
        console.error('FAILED: No slots returned!');
        process.exit(1);
    }
    if (!slots.includes('09:00') || !slots.includes('11:30')) {
        console.warn('WARNING: Missing expected slots 09:00 or 11:30');
    }

    // 3. Make a Booking
    const selectedSlot = slots[0];
    console.log(`\n3. Booking Mock Guest for slot: ${selectedSlot}`);
    const scheduledAt = `${dateStr}T${selectedSlot}:00`;
    
    const booking = await createPublicBooking({
        serviceId: service.id,
        scheduledAt: scheduledAt,
        guestName: 'Verify Guest',
        guestEmail: 'guest@example.com',
        guestPhone: '555-0123'
    });
    
    console.log('Booking Created:', booking.id);
    console.log('Status:', booking.status);

    // 4. Verify Slot is Gone
    console.log('\n4. Verifying Slot Consumption...');
    const slotsAfter = await getAvailableSlots(service.id, dateStr);
    console.log('Available Slots After:', slotsAfter);
    
    if (slotsAfter.includes(selectedSlot)) {
        console.error('FAILED: Slot still available after booking!');
        process.exit(1);
    }

    console.log('\n--- VERIFICATION SUCCESSFUL ---');
    console.log('Please check your Email/SMS logs (Activity Events) to confirm automation triggered.');
}

main()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
