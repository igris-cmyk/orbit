/**
 * Orbit — Activity Route
 */

import { Router } from 'express';

const router = Router();

router.get('/', (_req, res) => {
    res.json({ events: [] });
});

export default router;
