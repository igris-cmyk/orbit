
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Finding a workspace...');
    let workspace = await prisma.workspace.findFirst({
        include: { services: true }
    });

    if (!workspace) {
        console.log('No workspace found. Creating one...');
        workspace = await prisma.workspace.create({
            data: {
                name: 'Orbit Demo Workspace',
                industry: 'cleaning',
                services: {
                    create: [
                        { name: 'Deep Cleaning', durationMin: 120, price: 150 },
                        { name: 'Standard Cleaning', durationMin: 60, price: 80 }
                    ]
                }
            },
            include: { services: true }
        });
    }

    console.log('\n✅ Verification Ready');
    console.log('------------------------------------------------');
    console.log(`Workspace ID: ${workspace.id}`);
    console.log(`Test URL: http://localhost:3000/book/${workspace.id}`);
    console.log('------------------------------------------------');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
