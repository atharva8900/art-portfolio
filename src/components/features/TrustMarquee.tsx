'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { Globe, Lock, ScrollText, ShieldCheck } from 'lucide-react';

function TrustItemList({ keyPrefix }: { keyPrefix: string }) {
    return (
        <>
            <div
                key={`${keyPrefix}-privacy`}
                className="flex items-center gap-2.5 shrink-0 text-foreground/85 whitespace-nowrap"
            >
                <Lock size={16} className="text-secondary dark:text-accent shrink-0" aria-hidden="true" />
                <span className="text-xs sm:text-sm font-medium tracking-wide">
                    100% Reference Photos Privacy
                </span>
            </div>

            <span
                key={`${keyPrefix}-dot-1`}
                className="w-1 h-1 rounded-full bg-foreground/20 shrink-0"
                aria-hidden="true"
            />

            <div
                key={`${keyPrefix}-paper`}
                className="flex items-center gap-2.5 shrink-0 text-foreground/85 whitespace-nowrap"
            >
                <ScrollText size={16} className="text-secondary dark:text-accent shrink-0" aria-hidden="true" />
                <span className="text-xs sm:text-sm font-medium tracking-wide">
                    Archival Quality Paper
                </span>
            </div>

            <span
                key={`${keyPrefix}-dot-2`}
                className="w-1 h-1 rounded-full bg-foreground/20 shrink-0"
                aria-hidden="true"
            />

            <div
                key={`${keyPrefix}-shipping`}
                className="flex items-center gap-2.5 shrink-0 text-foreground/85 whitespace-nowrap"
            >
                <Globe size={16} className="text-secondary dark:text-accent shrink-0" aria-hidden="true" />
                <span className="text-xs sm:text-sm font-medium tracking-wide">
                    Shipped All Over India and Worldwide
                </span>
            </div>

            <span
                key={`${keyPrefix}-dot-3`}
                className="w-1 h-1 rounded-full bg-foreground/20 shrink-0"
                aria-hidden="true"
            />

            <div
                key={`${keyPrefix}-razorpay`}
                className="flex items-center gap-2.5 shrink-0 text-foreground/85 whitespace-nowrap"
            >
                <ShieldCheck size={16} className="text-secondary dark:text-accent shrink-0" aria-hidden="true" />
                <span className="text-xs sm:text-sm font-medium tracking-wide">
                    Secured by
                </span>
                <span className="inline-flex items-center bg-white/95 px-2.5 py-1 rounded-md border border-black/10 shadow-sm">
                    <Image
                        src="/logos/razorpay-logo.png"
                        alt="Razorpay"
                        width={123}
                        height={27}
                        className="h-[18px] w-auto object-contain"
                    />
                </span>
            </div>

            <span
                key={`${keyPrefix}-dot-4`}
                className="w-1 h-1 rounded-full bg-foreground/20 shrink-0"
                aria-hidden="true"
            />
        </>
    );
}

export function TrustMarquee() {
    return (
        <div className="w-full pt-12 pb-14 relative overflow-hidden">
            <p className="text-center text-[10px] uppercase tracking-[0.3em] text-neutral-500 mb-6 font-medium">
                Craftsmanship &amp; Trust
            </p>

            {/* Theme-blended seamless scrolling marquee track */}
            <div className="relative flex overflow-hidden py-5 bg-surface/40 border-y border-foreground/5">
                {/* Soft left and right fade masks blending into footer background */}
                <div
                    className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-24 bg-gradient-to-r from-background to-transparent z-10"
                    aria-hidden="true"
                />
                <div
                    className="pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-24 bg-gradient-to-l from-background to-transparent z-10"
                    aria-hidden="true"
                />

                <motion.div
                    className="flex shrink-0 items-center"
                    style={{ willChange: 'transform' }}
                    animate={{ x: ['0%', '-50%'] }}
                    transition={{ duration: 36, ease: 'linear', repeat: Infinity }}
                >
                    {/* First identical half (2 repeats ensures zero gaps on ultrawide monitors) */}
                    <div className="flex shrink-0 items-center gap-10 md:gap-14 pr-10 md:pr-14">
                        <TrustItemList keyPrefix="a1" />
                        <TrustItemList keyPrefix="a2" />
                    </div>
                    {/* Second identical half for mathematically seamless -50% loop */}
                    <div className="flex shrink-0 items-center gap-10 md:gap-14 pr-10 md:pr-14" aria-hidden="true">
                        <TrustItemList keyPrefix="b1" />
                        <TrustItemList keyPrefix="b2" />
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
