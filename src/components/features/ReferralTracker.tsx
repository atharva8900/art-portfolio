'use client';

import { useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

export const PENDING_REFERRAL_KEY = 'atharva_pending_referral';
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export interface PendingReferral {
    code?: string | null;
    name?: string | null;
    email?: string | null;
    phone?: string | null;
    expiresAt: number;
}

function ReferralTrackerContent() {
    const searchParams = useSearchParams();

    useEffect(() => {
        const ref = searchParams.get('ref');
        const data = searchParams.get('d');

        // Cleanup legacy localStorage keys
        localStorage.removeItem('referrer_code');
        localStorage.removeItem('referrer_name');
        localStorage.removeItem('referrer_email');
        localStorage.removeItem('referrer_phone');

        // Expire stale pending referral if present
        try {
            const rawExisting = localStorage.getItem(PENDING_REFERRAL_KEY);
            if (rawExisting) {
                const parsedExisting: PendingReferral = JSON.parse(rawExisting);
                if (!parsedExisting.expiresAt || Date.now() > parsedExisting.expiresAt) {
                    localStorage.removeItem(PENDING_REFERRAL_KEY);
                }
            }
        } catch {
            localStorage.removeItem(PENDING_REFERRAL_KEY);
        }

        if (ref || data) {
            let decodedName: string | null = null;
            let decodedEmail: string | null = null;
            let decodedPhone: string | null = null;

            if (data) {
                try {
                    const decoded = JSON.parse(atob(data));
                    if (decoded.name) {
                        decodedName = decoded.name;
                        sessionStorage.setItem('referrer_name', decoded.name);
                    }
                    if (decoded.email) {
                        decodedEmail = decoded.email;
                        sessionStorage.setItem('referrer_email', decoded.email);
                    }
                    if (decoded.phone) {
                        decodedPhone = decoded.phone;
                        sessionStorage.setItem('referrer_phone', decoded.phone);
                    }
                } catch {
                    console.error('Failed to parse referrer data');
                }
            }

            if (ref) {
                sessionStorage.setItem('referrer_code', ref);
            }

            // Persist in localStorage (7-day TTL) so Magic Link new-tab logins preserve referral attribution.
            // Kept separate from atharva_referral_lock.
            try {
                let existing: Partial<PendingReferral> = {};
                const raw = localStorage.getItem(PENDING_REFERRAL_KEY);
                if (raw) {
                    existing = JSON.parse(raw);
                }
                const nextPending: PendingReferral = {
                    code: ref || existing.code || null,
                    name: decodedName || existing.name || null,
                    email: decodedEmail || existing.email || null,
                    phone: decodedPhone || existing.phone || null,
                    expiresAt: Date.now() + SEVEN_DAYS_MS,
                };
                localStorage.setItem(PENDING_REFERRAL_KEY, JSON.stringify(nextPending));
            } catch {
                // Ignore localStorage quota/privacy errors
            }

            // Notify other components (CommissionForm) that data is ready
            window.dispatchEvent(new Event('referral-updated'));
        }
    }, [searchParams]);

    return null;
}

export default function ReferralTracker() {
    return (
        <Suspense fallback={null}>
            <ReferralTrackerContent />
        </Suspense>
    );
}
