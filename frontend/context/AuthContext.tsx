"use client"

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { auth, googleProvider, db } from '@/lib/firebase';
import { signInWithPopup, signOut as firebaseSignOut, onAuthStateChanged, User, signInAnonymously } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';

interface CompanyRecord {
    name: string;
    score?: number;
    rating?: string;
    sector?: string;
    description?: string;
    tags?: string[];
    timestamp: number;
}

interface AuthContextType {
    user: User | null;
    isGuest: boolean;
    isLoading: boolean;
    history: CompanyRecord[];
    signInWithGoogle: () => Promise<void>;
    continueAsGuest: () => void;
    logout: () => Promise<void>;
    addToHistory: (company: Partial<CompanyRecord> & { name: string }) => Promise<void>;
    clearHistory: () => Promise<void>;
}

// ... (AuthContext implementation)


const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isGuest, setIsGuest] = useState(true); // Default to guest-first
    const [isLoading, setIsLoading] = useState(true);
    const [history, setHistory] = useState<CompanyRecord[]>([]);
    const historyRef = useRef(history);


    // Keep ref in sync with state to allow stable callbacks
    useEffect(() => {
        historyRef.current = history;
    }, [history]);

    const loadLocalHistory = useCallback(() => {
        const local = localStorage.getItem('ethoscan_history');
        if (local) {
            try {
                setHistory(JSON.parse(local));
            } catch (e) {
                console.error("Failed to parse history", e);
            }
        }
    }, []);

    const syncHistory = useCallback(async (currentUser: User) => {
        // Load user history from Firestore
        if (!db) {
            console.warn("Firestore not initialized");
            return;
        }
        try {
            const userRef = doc(db, 'users', currentUser.uid);
            const userSnap = await getDoc(userRef);

            if (userSnap.exists()) {
                const data = userSnap.data();
                setHistory(data.history || []);
            } else {
                // Create new user doc
                await setDoc(userRef, { history: [] });
                setHistory([]);
            }
        } catch (error) {
            console.error("Error syncing history:", error);
        }
    }, []);

    // 1. Check for persistent guest mode or firebase user on load
    useEffect(() => {
        if (!auth) {
            console.warn("Auth not initialized (missing config). Defaulting to Guest Mode.");
            setIsGuest(true); // eslint-disable-line react-hooks/set-state-in-effect
            loadLocalHistory();
            setIsLoading(false); // eslint-disable-line react-hooks/set-state-in-effect

            return;
        }

        const unsubscribe = onAuthStateChanged(auth!, async (currentUser) => {
            if (currentUser) {
                setUser(currentUser);
                // Treat anonymous users as guests
                setIsGuest(currentUser.isAnonymous);
                await syncHistory(currentUser);
            } else {
                setUser(null);
                // Check if user previously chose guest mode
                const guestPref = localStorage.getItem('ethoscan_guest_mode');
                if (guestPref === 'true' && auth) {
                    // Auto-login anonymously if they were a guest
                    signInAnonymously(auth).catch(console.error);
                }
            }
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [loadLocalHistory, syncHistory]);



    const signInWithGoogle = async () => {
        if (!auth || !googleProvider) {
            alert("Firebase Authentication is not configured. Please add keys to .env.local");
            return;
        }
        try {
            await signInWithPopup(auth, googleProvider);
            // Auth state listener handles the rest
        } catch (error) {
            console.error("Error signing in", error);
            throw error;
        }
    };

    const continueAsGuest = async () => {
        if (!auth) {
            setIsGuest(true);
            return;
        }
        try {
            await signInAnonymously(auth);
            localStorage.setItem('ethoscan_guest_mode', 'true');
        } catch (error) {
            console.error("Error signing in anonymously", error);
            // Fallback to local only
            setIsGuest(true);
        }
    };

    const logout = async () => {
        if (!auth) {
            setIsGuest(false);
            localStorage.removeItem('ethoscan_guest_mode');
            setHistory([]);
            return;
        }
        try {
            await firebaseSignOut(auth);
            setIsGuest(false);
            localStorage.removeItem('ethoscan_guest_mode');
            setHistory([]);
        } catch (error) {
            console.error("Error signing out", error);
        }
    };

    const addToHistory = useCallback(async (companyData: Partial<CompanyRecord> & { name: string }) => {
        const currentHistory = historyRef.current;
        const record = {
            timestamp: Date.now(),
            ...companyData
        };

        // Optimistic update
        const newHistory = [record as CompanyRecord, ...currentHistory.filter(h => h.name !== companyData.name)].slice(0, 20); // Keep last 20
        setHistory(newHistory);

        // Ensure guest mode persistence if not logged in
        if (!user && !isGuest && typeof window !== 'undefined') {
            // If we are strictly in a "loading" state passing through, default to guest
            setIsGuest(true);
            localStorage.setItem('ethoscan_guest_mode', 'true');
        }

        if (user && db) {
            // Firestore Sync
            const userRef = doc(db, 'users', user.uid);
            try {
                await updateDoc(userRef, {
                    history: newHistory
                });
            } catch (_e) {
                // If doc doesn't exist yet
                await setDoc(userRef, { history: newHistory });
            }
        } else {
            // LocalStorage Sync
            localStorage.setItem('ethoscan_history', JSON.stringify(newHistory));
            // Trigger storage event for other components
            window.dispatchEvent(new Event('storage'));
        }
    }, [user, isGuest]);

    const clearHistory = async () => {
        setHistory([]);
        if (user && db) {
            const userRef = doc(db, 'users', user.uid);
            await updateDoc(userRef, { history: [] });
        } else {
            localStorage.removeItem('ethoscan_history');
            window.dispatchEvent(new Event('storage'));
        }
    };

    return (
        <AuthContext.Provider value={{
            user,
            isGuest,
            isLoading,
            history,
            signInWithGoogle,
            continueAsGuest,
            logout,
            addToHistory,
            clearHistory
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within an AuthProvider');
    return context;
};
