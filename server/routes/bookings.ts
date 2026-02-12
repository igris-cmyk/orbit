/**
 * Orbit — Bookings Route
 */

import { Router } from 'express';

const router = Router();

router.get('/', (_req, res) => {
    res.json({ bookings: [] });
});

router.post('/', (_req, res) => {
    res.json({ status: 'created' });
});

export default router;
