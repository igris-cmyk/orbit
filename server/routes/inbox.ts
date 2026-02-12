/**
 * Orbit — Inbox Route
 */

import { Router } from 'express';

const router = Router();

router.get('/conversations', (_req, res) => {
    res.json({ conversations: [] });
});

router.get('/conversations/:conversationId', (req, res) => {
    res.json({ conversation: null });
});

export default router;
