import * as admin from 'firebase-admin';

const project_id = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
const client_email = process.env.FIREBASE_CLIENT_EMAIL;
const private_key = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

if (!admin.apps.length) {
    try {
        if (project_id && client_email && private_key) {
            admin.initializeApp({
                credential: admin.credential.cert({
                    projectId: project_id,
                    clientEmail: client_email,
                    privateKey: private_key,
                }),
            });
            console.log('Firebase Admin initialized successfully');
        } else {
            console.warn('Firebase Admin credentials missing. Auth verification will fail.');
        }
    } catch (error) {
        console.error('Firebase Admin initialization error:', error);
    }
}

export const adminAuth = admin.apps.length ? admin.auth() : null;
export const adminDb = admin.apps.length ? admin.firestore() : null;
