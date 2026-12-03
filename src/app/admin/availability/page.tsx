'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, Lock, Unlock, Power, AlertCircle, Clock, Calendar, CheckCircle2, ChevronDown, X } from 'lucide-react';
import { ADMIN_EMAILS } from '@/lib/config/constants';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import AdminNav from '@/components/admin/AdminNav';
import ClockTimePicker from '@/components/admin/ClockTimePicker';

const ALLOWED_EMAILS = ADMIN_EMAILS;

const PREDEFINED_REASONS = [
    "Busy with current orders",
    "Personal break",
    "Unavailable at this moment",
    "Taking a short break"
];

export default function AdminAvailability() {
    const { data: session, status } = useSession();
    const [statusLoading, setStatusLoading] = useState(false);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');
    const [isOpen, setIsOpen] = useState<boolean | null>(null);
    const [closureSource, setClosureSource] = useState<'manual' | 'cooldown' | 'capacity' | 'none'>('none');
    const [reason, setReason] = useState(PREDEFINED_REASONS[0]);
    const [isCustom, setIsCustom] = useState(false);
    const [showClockPicker, setShowClockPicker] = useState(false);
    const [datePart, setDatePart] = useState('');
    const [timePart, setTimePart] = useState('');
    const [lastUpdated, setLastUpdated] = useState<string | null>(null);
    const [cooldownActive, setCooldownActive] = useState(false);
    const [cooldownReopenDate, setCooldownReopenDate] = useState<string | null>(null);
    const [queueStartDate, setQueueStartDate] = useState<string | null>(null);
    const [bookedUntilDate, setBookedUntilDate] = useState<string | null>(null);
    const [isBooked, setIsBooked] = useState(false);

    const router = useRouter();

    const applyAvailabilityData = (data: {
        is_accepting_commissions: boolean;
        closure_source?: 'manual' | 'cooldown' | 'capacity' | 'none';
        cooldown_active?: boolean;
        cooldown_reopen_date?: string | null;
        queue_start_date?: string | null;
        booked_until_date?: string | null;
        is_booked?: boolean;
        closure_reason?: string;
        reopen_date?: string;
        last_updated?: string;
    }) => {
        setIsOpen(data.is_accepting_commissions);
        const source = data.closure_source || (data.is_accepting_commissions ? 'none' : 'manual');
        setClosureSource(source);
        setCooldownActive(!!data.cooldown_active);
        setCooldownReopenDate(data.cooldown_reopen_date || null);
        setQueueStartDate(data.queue_start_date || null);
        setBookedUntilDate(data.booked_until_date || null);
        setIsBooked(!!data.is_booked);

        if (source === 'manual') {
            const loadedReason = data.closure_reason || '';
            const effectiveReason = loadedReason || PREDEFINED_REASONS[0];
            setReason(effectiveReason);
            setIsCustom(!PREDEFINED_REASONS.includes(effectiveReason));

            if (data.reopen_date) {
                const date = new Date(data.reopen_date);
                const tzoffset = date.getTimezoneOffset() * 60000;
                const localDate = new Date(date.getTime() - tzoffset);

                setDatePart(localDate.toISOString().split('T')[0]);
                setTimePart(localDate.toISOString().split('T')[1].slice(0, 5));
            } else {
                setDatePart('');
                setTimePart('');
            }
        } else {
            setReason(PREDEFINED_REASONS[0]);
            setIsCustom(false);
            setDatePart('');
            setTimePart('');
        }

        setLastUpdated(data.last_updated || null);
    };

    // Check status on load (if authenticated)
    const fetchStatus = async () => {
        try {
            const res = await fetch('/api/availability');
            const data = await res.json();
            applyAvailabilityData(data);
        } catch {
            console.error('Failed to fetch status');
        }
    };

    const handleLiftCooldown = async () => {
        setStatusLoading(true);
        setError('');
        setSuccessMsg('');
        try {
            const res = await fetch('/api/availability', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'lift_cooldown' }),
            });
            const data = await res.json();
            if (res.ok) {
                if (data.data) {
                    applyAvailabilityData(data.data);
                } else {
                    await fetchStatus();
                }
                setSuccessMsg('3-day review cooldown lifted.');
            } else {
                setError(data.error || 'Failed to lift cooldown');
            }
        } catch {
            setError('Failed to lift cooldown');
        } finally {
            setStatusLoading(false);
        }
    };

    const userEmail = session?.user?.email;
    const isAuthenticated = !!session && !!userEmail && ALLOWED_EMAILS.includes(userEmail.toLowerCase());

    useEffect(() => {
        if (isAuthenticated) {
            fetchStatus();
        }
    }, [isAuthenticated]);

    const toggleStatus = async (targetStatus: boolean) => {
        setError('');
        setSuccessMsg('');

        if (!targetStatus && !datePart && timePart) {
            setError('Please select a reopen date along with the time, or clear the time field.');
            return;
        }

        const reopenDateIso = !targetStatus && datePart
            ? new Date(`${datePart}T${timePart || '00:00'}`).toISOString()
            : null;
        const effectiveReason = targetStatus ? '' : (reason.trim() || PREDEFINED_REASONS[0]);

        setStatusLoading(true);

        try {
            const res = await fetch('/api/availability', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    isOpen: targetStatus,
                    reason: effectiveReason,
                    reopenDate: reopenDateIso
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                // Redirect handled via session change
                throw new Error(data.error || 'Failed to update status');
            }

            if (data.data) {
                applyAvailabilityData(data.data);
                if (targetStatus && !data.data.is_accepting_commissions) {
                    if (data.data.closure_source === 'cooldown') {
                        setError('Manual closure cleared, but commissions remain paused by the 3-day cooldown. Click "Lift Cooldown Now" above to reopen immediately.');
                    } else if (data.data.closure_source === 'capacity') {
                        setError('Manual closure cleared, but all 4 commission slots are currently full.');
                    }
                } else {
                    setSuccessMsg(
                        targetStatus
                            ? 'Commissions are now OPEN.'
                            : (reopenDateIso ? 'Closure settings and reopen schedule saved.' : 'Closure settings saved.')
                    );
                }
            } else {
                setIsOpen(targetStatus);
                setLastUpdated(data.updated);
                setSuccessMsg('Availability updated.');
            }
        } catch (error: unknown) {
            const err = error as { message?: string };
            setError(err.message || 'Failed to update status');
        } finally {
            setStatusLoading(false);
        }
    };

    const handleLogout = async () => {
        await signOut({ redirect: false });
        router.push('/');
    };

    if (status === 'loading') {
        return (
            <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
                <Loader2 className="animate-spin text-accent" size={32} />
            </div>
        );
    }

    if (!isAuthenticated) {
        return (
            <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full max-w-md bg-surface border border-foreground/10 p-8 rounded-xl space-y-6 text-center"
                >
                    <div className="w-16 h-16 bg-red-500/20 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Lock size={32} />
                    </div>
                    <h1 className="text-2xl font-serif">Unauthorized Access</h1>
                    <p className="text-neutral-400 text-sm mt-2">
                        You do not have permission to view this page.
                    </p>
                    <button
                        onClick={handleLogout}
                        className="w-full bg-foreground text-background font-bold uppercase tracking-widest py-4 rounded-lg hover:bg-neutral-200 transition-colors"
                    >
                        Go to Home / Login
                    </button>
                </motion.div>
            </div>
        );
    }

    const isScheduledInPast = Boolean(
        !isOpen && datePart && new Date(`${datePart}T${timePart || '00:00'}`).getTime() <= Date.now()
    );

    return (
        <div className="min-h-screen bg-background text-foreground">
            <AdminNav />
            <div className="max-w-2xl mx-auto space-y-8 md:space-y-12 p-4 sm:p-6 md:p-12 pt-6 md:pt-8">

                <header className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-serif">Commission Control</h1>
                        <p className="text-neutral-500 text-sm mt-1">Logged in as {userEmail}</p>
                    </div>
                </header>

                {/* 3-Day Submission Review Cooldown Notice */}
                {cooldownActive && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="p-6 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-500 flex flex-col md:flex-row items-center justify-between gap-4"
                    >
                        <div className="flex items-start gap-3">
                            <Clock size={24} className="shrink-0 mt-0.5" />
                            <div>
                                <h3 className="font-bold text-base">3-Day Submission Cooldown Active</h3>
                                <p className="text-xs opacity-90 mt-1">
                                    Submissions are paused while an inquiry is pending review.
                                    {cooldownReopenDate && ` Estimated auto-reopen: ${new Date(cooldownReopenDate).toLocaleDateString()} ${new Date(cooldownReopenDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`}
                                </p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={handleLiftCooldown}
                            disabled={statusLoading}
                            className="px-4 py-2.5 rounded-lg bg-amber-500 text-neutral-950 font-bold text-xs uppercase tracking-wider hover:bg-amber-400 transition-colors shrink-0 cursor-pointer"
                        >
                            Lift Cooldown Now
                        </button>
                    </motion.div>
                )}

                {/* Sequential Queue Summary */}
                <div className="p-6 rounded-2xl bg-surface border border-foreground/10 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-accent">
                        <Calendar size={16} />
                        <span>Sequential Pipeline & Booking Queue</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                        <div className="p-3.5 rounded-xl bg-foreground/5 border border-foreground/10">
                            <span className="text-neutral-500 block">Current Drawing Booking:</span>
                            <span className="font-serif text-base font-bold text-foreground">
                                {isBooked && bookedUntilDate ? `Booked Until ${new Date(bookedUntilDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}` : 'No Active Drawing Queue'}
                            </span>
                        </div>
                        <div className="p-3.5 rounded-xl bg-foreground/5 border border-foreground/10">
                            <span className="text-neutral-500 block">Next Inquiry Queue Starts:</span>
                            <span className="font-serif text-base font-bold text-emerald-500">
                                {queueStartDate ? new Date(queueStartDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Today'}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-8">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`p-6 sm:p-8 rounded-2xl border-2 transition-colors duration-500 flex flex-col items-center text-center space-y-6 ${isOpen ? 'bg-emerald-500/10 border-emerald-500/40' : 'bg-red-500/10 border-red-500/40'
                            }`}
                    >
                        <div className={`p-4 rounded-full ${isOpen ? 'bg-emerald-500/20 text-emerald-500' : 'bg-red-500/20 text-red-500'}`}>
                            {isOpen ? <Unlock size={48} /> : <Lock size={48} />}
                        </div>

                        <div>
                            <h2 className="text-2xl sm:text-3xl font-bold mb-2">
                                {isOpen ? 'Commissions are OPEN' : 'Commissions are CLOSED'}
                            </h2>
                            <p className="text-foreground/70 text-sm sm:text-base">
                                {isOpen
                                    ? 'Visitors can currently submit commission requests.'
                                    : closureSource === 'cooldown'
                                        ? 'Submissions are paused by the 3-day inquiry review cooldown.'
                                        : closureSource === 'capacity'
                                            ? 'All 4 active and waitlist commission slots are currently full.'
                                            : 'The commission form is hidden and submissions are disabled.'}
                            </p>
                        </div>

                        <button
                            onClick={() => toggleStatus(!isOpen)}
                            disabled={statusLoading}
                            className={`px-6 sm:px-8 py-3.5 sm:py-4 rounded-lg font-bold uppercase tracking-widest flex items-center gap-3 transition-transform active:scale-95 cursor-pointer ${isOpen
                                ? 'bg-red-500 hover:bg-red-400 text-white'
                                : 'bg-emerald-500 hover:bg-emerald-400 text-neutral-950'
                                }`}
                        >
                            {statusLoading ? (
                                <Loader2 className="animate-spin" />
                            ) : (
                                <Power size={20} />
                            )}
                            {isOpen ? 'Close Commissions' : 'Open Commissions'}
                        </button>

                        {!isOpen && (
                            <motion.div 
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                className="w-full space-y-4 pt-4 border-t border-red-500/20"
                            >
                                <div className="space-y-2 text-left">
                                    <label className="text-xs uppercase tracking-widest text-foreground/60 font-bold">Closure Reason</label>
                                    <div className="relative">
                                        <select 
                                            value={isCustom ? 'CUSTOM' : reason}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                if (val === 'CUSTOM') {
                                                    setIsCustom(true);
                                                } else {
                                                    setIsCustom(false);
                                                    setReason(val);
                                                }
                                            }}
                                            className="w-full bg-surface/90 border border-foreground/15 p-3 pr-10 rounded-lg text-foreground outline-none focus:border-red-500/50 appearance-none cursor-pointer hover:bg-surface transition-colors"
                                        >
                                            {PREDEFINED_REASONS.map(r => (
                                                <option key={r} value={r} className="bg-surface text-foreground">{r}</option>
                                            ))}
                                            <option value="CUSTOM" className="bg-surface text-foreground">Custom Reason...</option>
                                        </select>
                                        <ChevronDown size={18} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-foreground/50 pointer-events-none" />
                                    </div>
                                    {isCustom && (
                                        <input 
                                            type="text"
                                            value={reason}
                                            placeholder="Enter custom reason..."
                                            className="w-full bg-surface/90 border border-foreground/15 p-3 rounded-lg text-foreground outline-none focus:border-red-500/50 mt-2"
                                            onChange={(e) => setReason(e.target.value)}
                                        />
                                    )}
                                </div>

                                <div className="space-y-3 text-left">
                                    <div className="flex items-center justify-between gap-2">
                                        <label className="text-xs uppercase tracking-widest text-foreground/60 font-bold">Expected Reopen Schedule (Optional)</label>
                                        {(datePart || timePart) && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setDatePart('');
                                                    setTimePart('');
                                                }}
                                                className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-red-500 hover:text-red-400 transition-colors cursor-pointer"
                                            >
                                                <X size={13} />
                                                Clear
                                            </button>
                                        )}
                                    </div>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {/* Date Picker */}
                                        <div className="relative group/input">
                                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground/50 group-focus-within/input:text-red-500 transition-colors pointer-events-none">
                                                <Calendar size={18} />
                                            </div>
                                            <input 
                                                type="date"
                                                value={datePart}
                                                onChange={(e) => setDatePart(e.target.value)}
                                                className="w-full bg-surface/90 border border-foreground/15 pl-11 pr-4 py-3 rounded-xl text-foreground outline-none focus:border-red-500/50 transition-all hover:bg-surface cursor-pointer"
                                            />
                                        </div>

                                        {/* Clock/Time Picker */}
                                        <div className="relative group/input">
                                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-foreground/50 group-focus-within/input:text-red-500 transition-colors pointer-events-none">
                                                <Clock size={18} />
                                            </div>
                                            <button 
                                                type="button"
                                                onClick={() => {
                                                    setShowClockPicker(true);
                                                }}
                                                className="w-full text-left bg-surface/90 border border-foreground/15 pl-11 pr-4 py-3 rounded-xl text-foreground outline-none focus:border-red-500/50 transition-all hover:bg-surface cursor-pointer h-[50px] flex items-center"
                                            >
                                                {timePart || '00:00 (Default if date set)'}
                                            </button>
                                        </div>
                                    </div>
                                    
                                    {/* Custom Clock Overlay */}
                                    <AnimatePresence>
                                        {showClockPicker && (
                                            <ClockTimePicker 
                                                value={timePart || '00:00'}
                                                onClose={() => setShowClockPicker(false)}
                                                onConfirm={(t) => {
                                                    setTimePart(t);
                                                    setShowClockPicker(false);
                                                }}
                                            />
                                        )}
                                    </AnimatePresence>
                                    
                                    <p className="text-[11px] text-foreground/60 italic px-1">
                                        The site will automatically reopen at this date and time (defaults to 12:00 AM if only a date is chosen).
                                    </p>

                                    {isScheduledInPast && (
                                        <p className="text-xs text-amber-500 font-medium px-1">
                                            Note: This date/time is in the past, so saving it will immediately reopen commissions.
                                        </p>
                                    )}
                                </div>

                                <button 
                                    onClick={() => toggleStatus(false)}
                                    disabled={statusLoading}
                                    className="w-full py-3 bg-red-500/15 hover:bg-red-500/25 border border-red-500/50 rounded-lg text-red-500 text-xs font-bold uppercase tracking-widest transition-all cursor-pointer"
                                >
                                    Update Closure Settings
                                </button>
                            </motion.div>
                        )}

                        {lastUpdated && (
                            <p className="text-xs text-foreground/50 font-mono">
                                Last Updated: {new Date(lastUpdated).toLocaleDateString('en-GB')} {new Date(lastUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                            </p>
                        )}
                    </motion.div>
                </div>

                {successMsg && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="bg-emerald-500/15 border border-emerald-500/40 p-4 rounded-lg flex items-center gap-3 text-emerald-500"
                    >
                        <CheckCircle2 size={20} className="shrink-0" />
                        <p className="text-sm font-medium">{successMsg}</p>
                    </motion.div>
                )}

                {error && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="bg-red-500/15 border border-red-500/40 p-4 rounded-lg flex items-center gap-3 text-red-500"
                    >
                        <AlertCircle size={20} className="shrink-0" />
                        <p className="text-sm font-medium">{error}</p>
                    </motion.div>
                )}
            </div>
        </div>
    );
}
