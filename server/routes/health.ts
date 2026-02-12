/**
 * Orbit — Health Check Route
 */

import { Router } from 'express';

const router = Router();

router.get('/', (_req, res) => {
    res.json({
        status: 'operational',
        timestamp: new Date().toISOString(),
        version: '0.1.0',
    });
});

export default router;
