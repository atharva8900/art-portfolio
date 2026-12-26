'use client';

import { useState, useCallback } from 'react';
import { signIn } from 'next-auth/react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, ArrowRight, Loader2, CheckCircle2 } from 'lucide-react';
import GoogleSignInButton from '@/components/auth/GoogleSignInButton';
import SafeTurnstile from '@/components/shared/SafeTurnstile';

interface AuthOptionsProps {
    callbackUrl?: string;
    description?: string;
    compact?: boolean;
}

export default function AuthOptions({
    callbackUrl = '/',
    description = "Sign in with Google for instant access, or use your email to receive a passwordless secure login link.",
    compact = false,
}: AuthOptionsProps) {
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isSent, setIsSent] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [turnstileToken, setTurnstileToken] = useState<string | null>(null);

    const handleTurnstileSuccess = useCallback((token: string) => {
        setTurnstileToken(token);
    }, []);

    const handleEmailSignIn = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email) return;

        setIsLoading(true);
        setError(null);

        try {
            const result = await signIn('email', {
                email,
                callbackUrl,
                redirect: false,
            });

            if (result?.error) {
                setError(result.error);
            } else {
                setIsSent(true);
            }
        } catch {
            setError('Failed to send magic link. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className={`w-full ${compact ? 'space-y-4' : 'space-y-6'}`}>
            <AnimatePresence mode="wait">
                {isSent ? (
                    <motion.div
                        key="success"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="text-center space-y-4 py-4"
                    >
                        <div className="w-16 h-16 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-2">
                            <CheckCircle2 size={32} />
                        </div>
                        <h2 className="text-xl font-medium text-foreground">Check your email</h2>
                        <p className="text-sm text-neutral-600 dark:text-neutral-400">
                            A magic link has been sent to your inbox. Use the link to sign in instantly.
                        </p>
                        <button
                            type="button"
                            onClick={() => setIsSent(false)}
                            className="text-xs text-secondary dark:text-accent hover:underline uppercase tracking-widest pt-4"
                        >
                            Try another email
                        </button>
                    </motion.div>
                ) : (
                    <motion.div
                        key="form"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={compact ? 'space-y-4' : 'space-y-6'}
                    >
                        {description && (
                            <p className="text-sm text-center text-neutral-600 dark:text-neutral-400">
                                {description}
                            </p>
                        )}

                        <div className="flex justify-center items-center">
                            <SafeTurnstile
                                onSuccess={handleTurnstileSuccess}
                            />
                        </div>

                        <GoogleSignInButton callbackUrl={callbackUrl} turnstileToken={turnstileToken} />

                        <div className="relative flex items-center gap-4 py-1">
                            <div className="h-px flex-1 bg-foreground/10" />
                            <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-bold">OR</span>
                            <div className="h-px flex-1 bg-foreground/10" />
                        </div>

                        <form onSubmit={handleEmailSignIn} className="space-y-3">
                            <div className="relative group">
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500 group-focus-within:text-accent transition-colors">
                                    <Mail size={18} />
                                </div>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Email Address"
                                    required
                                    className={`w-full bg-background/80 border border-foreground/10 rounded-2xl ${compact ? 'py-3.5' : 'py-4'} pl-12 pr-4 text-foreground placeholder-neutral-500 focus:outline-none focus:border-accent/60 transition-all`}
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading || !turnstileToken}
                                className={`w-full bg-foreground text-background font-bold ${compact ? 'py-3.5' : 'py-4'} rounded-2xl hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed group`}
                            >
                                {isLoading ? (
                                    <Loader2 size={20} className="animate-spin" />
                                ) : (
                                    <>
                                        Sign in with Email
                                        <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </button>
                        </form>

                        {error && (
                            <p className="text-xs text-red-500 text-center">
                                {error === 'Email' ? 'Failed to send link. Check your email settings.' : error}
                            </p>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
