import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(_request: NextRequest) { // eslint-disable-line @typescript-eslint/no-unused-vars
    const response = NextResponse.next();

    // 🛡️ SECURITY HEADERS

    // 1. Content Security Policy (Strict but functional)
    // Note: 'unsafe-inline' is currently needed for some Next.js/Tailwind styles in dev, 
    // but we restrict connect-src and frame-ancestors.
    // Spline requires: gstatic.com for Draco decoder, data: for video textures
    const cspValue = `
    default-src 'self';
    script-src 'self' 'unsafe-eval' 'unsafe-inline' https://va.vercel-scripts.com https://unpkg.com https://www.gstatic.com;
    style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
    img-src 'self' blob: data: https:;
    font-src 'self' https://fonts.gstatic.com;
    media-src 'self' blob: data:;
    connect-src 'self' https://*.googleapis.com https://*.firebaseio.com https://*.vercel.com https://prod.spline.design https://*.spline.design https://unpkg.com https://www.gstatic.com wss://*.spline.design;
    worker-src 'self' blob:;
    frame-ancestors 'none';
    upgrade-insecure-requests;
  `.replace(/\s{2,}/g, ' ').trim();

    response.headers.set('Content-Security-Policy', cspValue);

    // 2. Strict-Transport-Security (1 Year)
    response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');

    // 3. X-Content-Type-Options: Prevents MIME sniffing
    response.headers.set('X-Content-Type-Options', 'nosniff');

    // 4. Referrer-Policy: Protects navigational privacy
    response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

    // 5. X-Frame-Options: Prevents clickjacking
    response.headers.set('X-Frame-Options', 'DENY');

    return response;
}

// Only apply to app routes, not static files or icons
export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        '/((?!api|_next/static|_next/image|favicon.ico|.*\\.splinecode$|.*\\.spline$).*)',
    ],
};
