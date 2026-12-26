import { NextResponse, type NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { ADMIN_EMAILS } from '@/lib/config/constants';

export async function middleware(request: NextRequest) {
    const isAdminPage = request.nextUrl.pathname.startsWith('/admin');

    if (isAdminPage) {
        const session = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });

        if (!session) {
            const loginUrl = new URL('/login', request.url);
            loginUrl.searchParams.set('callbackUrl', request.nextUrl.pathname + request.nextUrl.search);
            return NextResponse.redirect(loginUrl);
        }

        const email = typeof session.email === 'string' ? session.email.toLowerCase().trim() : '';
        if (!email || !ADMIN_EMAILS.includes(email)) {
            return NextResponse.redirect(new URL('/', request.url));
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * Feel free to modify this pattern to include more paths.
         */
        '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    ],
};
