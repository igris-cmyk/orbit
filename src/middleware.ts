import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const JWT_SECRET = process.env.SECRET_KEY || 'default-secret-key-for-dev-only-do-not-use-in-prod';
const key = new TextEncoder().encode(JWT_SECRET);

// Routes only accessible by owners/admins
const OWNER_ONLY_ROUTES = [
    '/settings',
    '/automations',
];

// Routes that don't require authentication
const PUBLIC_ROUTES = [
    '/login',
    '/signup',
    '/invite',
    '/book',
    '/contact',
    '/embed',
    '/',
];

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Allow public routes
    if (PUBLIC_ROUTES.some(route => pathname.startsWith(route) || pathname === route)) {
        return NextResponse.next();
    }

    // Allow API routes and static assets
    if (pathname.startsWith('/api') || pathname.startsWith('/_next') || pathname.startsWith('/favicon')) {
        return NextResponse.next();
    }

    // Check for session
    const session = request.cookies.get('session')?.value;
    if (!session) {
        return NextResponse.redirect(new URL('/login', request.url));
    }

    try {
        const { payload } = await jwtVerify(session, key, { algorithms: ['HS256'] });

        // Check owner-only routes
        if (OWNER_ONLY_ROUTES.some(route => pathname.startsWith(route))) {
            if (payload.role !== 'owner') {
                return NextResponse.redirect(new URL('/dashboard', request.url));
            }
        }

        return NextResponse.next();
    } catch {
        // Invalid or expired session
        return NextResponse.redirect(new URL('/login', request.url));
    }
}

export const config = {
    matcher: [
        /*
         * Match all request paths except:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
};
