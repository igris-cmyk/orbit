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

async function main() {
    console.log('Testing DB Access...');
    try {
        const count = await prisma.workspace.count();
        console.log('Workspaces found:', count);
    } catch (e) {
        console.error('DB Error:', e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
