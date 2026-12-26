'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HelpCircle, ChevronDown, Plus, Minus } from 'lucide-react';
import Link from 'next/link';
import { COMMISSION_FAQS, type FaqItem } from '@/lib/config/faq';

function renderBoldSegments(text: string, keyPrefix: string) {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
            return (
                <strong key={`${keyPrefix}-${i}`} className="text-foreground dark:text-neutral-200">
                    {part.slice(2, -2)}
                </strong>
            );
        }
        return <span key={`${keyPrefix}-${i}`}>{part}</span>;
    });
}

function renderFaqAnswer(faq: FaqItem) {
    if (!faq.link) {
        return <p>{renderBoldSegments(faq.answer, 'p')}</p>;
    }
    const [before, after] = faq.answer.split(faq.link.placeholder);
    return (
        <span>
            {renderBoldSegments(before, 'before')}
            <Link
                href={faq.link.href}
                className="text-secondary dark:text-accent font-medium underline underline-offset-4 hover:text-foreground transition-colors"
            >
                {faq.link.label}
            </Link>
            {after ? renderBoldSegments(after, 'after') : null}
        </span>
    );
}

export default function FAQ() {
    const [isOpen, setIsOpen] = useState(false);
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    return (
        <section id="faq" className="pt-24 pb-12 px-6 md:px-12 bg-background">
            <div className="max-w-3xl mx-auto">
                {/* Toggle Button */}
                <div className="flex justify-center">
                    <motion.button
                        onClick={() => setIsOpen(!isOpen)}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className={`flex items-center gap-3 px-8 py-3 rounded-full border transition-all duration-300 ${isOpen
                            ? 'bg-accent text-background border-accent shadow-[0_0_20px_rgba(var(--accent-rgb),0.2)]'
                            : 'bg-surface text-foreground border-foreground/10 hover:border-accent/50'
                            }`}
                    >
                        <HelpCircle size={18} />
                        <span className="font-medium tracking-wide">Read FAQs & Guidelines</span>
                        <motion.div
                            animate={{ rotate: isOpen ? 180 : 0 }}
                            transition={{ duration: 0.3 }}
                        >
                            <ChevronDown size={18} />
                        </motion.div>
                    </motion.button>
                </div>

                {/* FAQ Content Drawer */}
                <AnimatePresence>
                    {isOpen && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
                            className="overflow-hidden"
                        >
                            <div className="mt-8 pt-8 border-t border-foreground/5 space-y-4">
                                {COMMISSION_FAQS.map((faq, idx) => {
                                    const isItemOpen = openIndex === idx;
                                    return (
                                        <div key={idx} className="border-b border-foreground/5 last:border-0 pb-4">
                                            <button
                                                onClick={() => setOpenIndex(isItemOpen ? null : idx)}
                                                className="w-full flex items-center justify-between py-4 text-left transition-colors hover:text-accent"
                                            >
                                                <h3 className={`text-lg font-serif italic transition-colors ${isItemOpen ? 'text-accent' : 'text-foreground/90'}`}>
                                                    {faq.question}
                                                </h3>
                                                <div className={`shrink-0 ml-4 transition-colors ${isItemOpen ? 'text-accent' : 'text-neutral-500'}`}>
                                                    {isItemOpen ? <Minus size={18} /> : <Plus size={18} />}
                                                </div>
                                            </button>
                                            <AnimatePresence>
                                                {isItemOpen && (
                                                    <motion.div
                                                        initial={{ height: 0, opacity: 0 }}
                                                        animate={{ height: 'auto', opacity: 1 }}
                                                        exit={{ height: 0, opacity: 0 }}
                                                        transition={{ duration: 0.3, ease: 'easeInOut' }}
                                                        className="overflow-hidden"
                                                    >
                                                        <div className="text-neutral-500 dark:text-neutral-400 leading-relaxed text-sm md:text-base pb-4 pr-8">
                                                            {renderFaqAnswer(faq)}
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    );
                                })}

                                <div className="pt-12 text-center">
                                    <p className="text-xs text-neutral-500 uppercase tracking-widest">
                                        Still have questions?{' '}
                                        <button
                                            onClick={() => window.dispatchEvent(new CustomEvent('open-chat'))}
                                            className="text-secondary dark:text-accent font-bold hover:underline focus:outline-none"
                                        >
                                            Start a chat
                                        </button>{' '}
                                        or DM on Instagram.
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </section>
    );
}
