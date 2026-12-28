'use client';

import type { FrameConfig } from '@/components/features/ArtVisualizer';

export const COMMISSION_DRAFT_KEY = 'atharva_commission_draft';
const DRAFT_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const IDB_NAME = 'atharva_art_drafts';
const IDB_STORE = 'files';
const IDB_KEY = 'commission_draft_files';

export interface CommissionDraftAttachment {
    name: string;
    content: string;
}

export interface CommissionDraftFields {
    userName: string;
    phone: string;
    instagramId: string;
    address: string;
    notes: string;
    selectedSize: string;
    peopleCount: number;
    detailedBackground: boolean;
    detailedClothes: boolean;
    fullPortrait?: boolean;
    framing: boolean;
    consent: boolean;
    neededByDate: string;
    promoCodes: string[];
    frameMeta: Omit<FrameConfig, 'image' | 'frameSnapshot'> | null;
    expiresAt: number;
}

export interface CommissionDraftFiles {
    attachments: CommissionDraftAttachment[];
    frameImage: string | null;
    frameSnapshot: string | null;
    expiresAt: number;
}

export interface LoadedCommissionDraft {
    fields: CommissionDraftFields | null;
    files: CommissionDraftFiles | null;
    indexedDbAvailable: boolean;
}

function openDraftDb(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        if (typeof window === 'undefined' || !window.indexedDB) {
            reject(new Error('IndexedDB unavailable'));
            return;
        }
        const request = window.indexedDB.open(IDB_NAME, 1);
        request.onupgradeneeded = () => {
            const db = request.result;
            if (!db.objectStoreNames.contains(IDB_STORE)) {
                db.createObjectStore(IDB_STORE);
            }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error || new Error('Failed to open IndexedDB'));
    });
}

async function writeDraftFiles(files: CommissionDraftFiles): Promise<boolean> {
    try {
        const db = await openDraftDb();
        await new Promise<void>((resolve, reject) => {
            const tx = db.transaction(IDB_STORE, 'readwrite');
            tx.objectStore(IDB_STORE).put(files, IDB_KEY);
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
        });
        db.close();
        return true;
    } catch {
        return false;
    }
}

async function readDraftFiles(): Promise<{ files: CommissionDraftFiles | null; available: boolean }> {
    try {
        const db = await openDraftDb();
        const result = await new Promise<CommissionDraftFiles | undefined>((resolve, reject) => {
            const tx = db.transaction(IDB_STORE, 'readonly');
            const req = tx.objectStore(IDB_STORE).get(IDB_KEY);
            req.onsuccess = () => resolve(req.result as CommissionDraftFiles | undefined);
            req.onerror = () => reject(req.error);
        });
        db.close();

        if (!result) return { files: null, available: true };
        if (!result.expiresAt || Date.now() > result.expiresAt) {
            await deleteDraftFiles();
            return { files: null, available: true };
        }
        return { files: result, available: true };
    } catch {
        return { files: null, available: false };
    }
}

async function deleteDraftFiles(): Promise<void> {
    try {
        const db = await openDraftDb();
        await new Promise<void>((resolve, reject) => {
            const tx = db.transaction(IDB_STORE, 'readwrite');
            tx.objectStore(IDB_STORE).delete(IDB_KEY);
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
        });
        db.close();
    } catch {
        // Ignore cleanup failures in restricted/private browsing contexts
    }
}

export function saveCommissionDraftFields(
    fields: Omit<CommissionDraftFields, 'expiresAt'>
): void {
    if (typeof window === 'undefined') return;
    try {
        const payload: CommissionDraftFields = {
            ...fields,
            expiresAt: Date.now() + DRAFT_TTL_MS,
        };
        localStorage.setItem(COMMISSION_DRAFT_KEY, JSON.stringify(payload));
    } catch {
        // Ignore storage quota or privacy-mode errors
    }
}

export async function saveCommissionDraftFiles(
    attachments: CommissionDraftAttachment[],
    frameConfig: FrameConfig | null
): Promise<boolean> {
    if (typeof window === 'undefined') return false;
    return writeDraftFiles({
        attachments,
        frameImage: frameConfig?.image || null,
        frameSnapshot: frameConfig?.frameSnapshot || null,
        expiresAt: Date.now() + DRAFT_TTL_MS,
    });
}

export async function loadCommissionDraft(): Promise<LoadedCommissionDraft> {
    if (typeof window === 'undefined') {
        return { fields: null, files: null, indexedDbAvailable: false };
    }

    let fields: CommissionDraftFields | null = null;
    try {
        const raw = localStorage.getItem(COMMISSION_DRAFT_KEY);
        if (raw) {
            const parsed = JSON.parse(raw) as CommissionDraftFields;
            if (!parsed.expiresAt || Date.now() > parsed.expiresAt) {
                localStorage.removeItem(COMMISSION_DRAFT_KEY);
            } else {
                fields = parsed;
            }
        }
    } catch {
        localStorage.removeItem(COMMISSION_DRAFT_KEY);
    }

    const { files, available } = await readDraftFiles();
    return { fields, files, indexedDbAvailable: available };
}

export async function clearCommissionDraft(): Promise<void> {
    if (typeof window === 'undefined') return;
    try {
        localStorage.removeItem(COMMISSION_DRAFT_KEY);
    } catch {
        // Ignore storage errors
    }
    await deleteDraftFiles();
}
