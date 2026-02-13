/**
 * Orbit — Unified Operations Platform
 * Custom Next.js + Express Server
 */

import express from 'express';
import cors from 'cors';
import next from 'next';

import dashboardRouter from './routes/dashboard';
import bookingsRouter from './routes/bookings';
import inboxRouter from './routes/inbox';
import alertsRouter from './routes/alerts';
import inventoryRouter from './routes/inventory';
import activityRouter from './routes/activity';
import simulationRouter from './routes/simulation';
import healthRouter from './routes/health';

const dev = process.env.NODE_ENV !== 'production';
const port = parseInt(process.env.PORT || '3000', 10);

const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
    const server = express();

    // Middleware
    server.use(cors({
        origin: dev ? 'http://localhost:3000' : undefined,
        credentials: true,
    }));
    server.use(express.json());

    // API Routes
    server.use('/api/health', healthRouter);
    server.use('/api/dashboard', dashboardRouter);
    // server.use('/api/bookings', bookingsRouter);
    server.use('/api/inbox', inboxRouter);
    server.use('/api/alerts', alertsRouter);
    server.use('/api/inventory', inventoryRouter);
    server.use('/api/activity', activityRouter);
    server.use('/api/simulation', simulationRouter);

    // Next.js page handler (everything else)
    server.all('/{*path}', (req, res) => {
        return handle(req, res);
    });

    server.listen(port, () => {
        console.log(`\n  🚀 Orbit server running at http://localhost:${port}\n`);
    });
});
