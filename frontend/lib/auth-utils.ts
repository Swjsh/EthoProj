import { NextRequest } from 'next/server';
import { adminAuth } from './firebase-admin';

export interface AuthUser {
    uid: string;
    email?: string;
}

/**
 * Verifies the Firebase ID token in the Authorization header.
 * Usage: const user = await verifyAuth(request);
 */
export async function verifyAuth(request: NextRequest): Promise<AuthUser | null> {
    if (!adminAuth) {
        // If admin auth isn't configured, we can't verify.
        // In dev mode, we might want to skip, but for security we should fail.
        if (process.env.NODE_ENV === 'development') {
            console.warn('Auth skipped in development (no adminAuth)');
            return { uid: 'dev-user', email: 'dev@example.com' };
        }
        return null;
    }

    const authHeader = request.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return null;
    }

    const token = authHeader.split('Bearer ')[1];
    try {
        const decodedToken = await adminAuth.verifyIdToken(token);
        return {
            uid: decodedToken.uid,
            email: decodedToken.email,
        };
    } catch (error) {
        console.error('Error verifying auth token:', error);
        return null;
    }
}

/**
 * Higher-level check that can differentiate between authenticated users and guests.
 * For now, we allow guests but can use this to apply different rate limits.
 */
export async function getSessionUser(request: NextRequest) {
    const user = await verifyAuth(request);
    return {
        user,
        isAuthenticated: !!user,
        isGuest: !user,
    };
}
