/**
 * Orbit — Alerts Route
 */

import { Router } from 'express';

const router = Router();

router.get('/', (_req, res) => {
    res.json({ alerts: [] });
});

export default router;
