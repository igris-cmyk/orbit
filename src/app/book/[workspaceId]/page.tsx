
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import BookingForm from '@/components/booking/booking-form';

export default async function BookingPage({
    params
}: {
    params: Promise<{ workspaceId: string }>;
}) {
    const { workspaceId } = await params;

    const workspace = await prisma.workspace.findUnique({
        where: { id: workspaceId },
        select: {
            id: true,
            name: true,
            industry: true,
            services: {
                select: {
                    id: true,
                    name: true,
                    durationMin: true,
                    price: true
                }
            }
        }
    });

    if (!workspace) {
        notFound();
    }

    return (
        <div className="min-h-screen bg-[#0a0a0f] py-12 px-4 selection:bg-primary/20 relative overflow-hidden">
            {/* Background elements */}
            <div className="fixed inset-0 pointer-events-none">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-primary/20 rounded-full blur-[120px] opacity-20" />
                <div className="absolute bottom-0 right-0 w-[800px] h-[600px] bg-accent-violet/20 rounded-full blur-[120px] opacity-20" />
            </div>

            <div className="relative z-10 container mx-auto">
                <BookingForm workspace={workspace} />
            </div>

            {/* Footer */}
            <div className="relative z-10 mt-12 text-center">
                <p className="text-xs text-text-muted">
                    Powered by <span className="font-semibold text-text-secondary">Orbit</span>
                </p>
            </div>
        </div>
    );
}
