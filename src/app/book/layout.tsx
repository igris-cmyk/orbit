export default function BookingLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen bg-gray-50">
            {/* 
              This layout override ensures that /book routes do NOT inherit 
              the Authenticated + Sidebar layout if it was applied at the root or (app) level.
              Actually, since (app) is a route group, and /book is not (yet) in it, 
              we need to check where /book is placed.
              
              Current structure:
              src/app/(app)/dashboard...
              src/app/book/...
              
              If (app) has the sidebar layout, then /book (outside of it) is clean by default!
              But let's double check src/app/layout.tsx to see if it has global styles.
            */}
            <main className="w-full">
                {children}
            </main>
        </div>
    );
}
