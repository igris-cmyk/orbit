/**
 * Orbit — Simulation Route
 */

import { Router } from 'express';

const router = Router();

router.post('/simulate', (_req, res) => {
    res.json({
        status: 'simulation_complete',
        events: [
            { type: 'lead_captured', description: 'New lead: Demo Customer via website' },
            { type: 'booking_created', description: 'Booking: Demo Customer — Consultation at 3 PM' },
            { type: 'welcome_sent', description: 'Welcome email sent automatically' },
            { type: 'form_sent', description: 'Intake form dispatched' },
            { type: 'inventory_reserved', description: '1 box Gloves reserved' },
            { type: 'alert_created', description: 'Gloves stock alert triggered' },
        ],
    });
});

export default router;
