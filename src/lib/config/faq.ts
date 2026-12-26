export interface FaqItem {
    question: string;
    /** Display text supporting **bold** segments (used by FAQ UI) */
    answer: string;
    /** Plain text version used for FAQPage JSON-LD structured data */
    plainAnswer: string;
    /** Optional inline link configuration for rich UI rendering */
    link?: {
        placeholder: string;
        href: string;
        label: string;
    };
}

export const COMMISSION_FAQS: FaqItem[] = [
    {
        question: "How does the waitlist work?",
        answer: "When main slots are full, you can reserve a spot with a **25% non-refundable fee**. When a slot opens, I'll notify you to pay the remaining 25% (total 50% deposit) to start work.",
        plainAnswer: "When main slots are full, you can reserve a spot with a 25% non-refundable fee. When a slot opens, I'll notify you to pay the remaining 25% (total 50% deposit) to start work.",
    },
    {
        question: "How long does a portrait take?",
        answer: "Typically **2-4 weeks** depending on size (A5/A4/A3/A2) and complexity. I'll provide a specific estimate when your commission is accepted.",
        plainAnswer: "Typically 2-4 weeks depending on size (A5/A4/A3/A2) and complexity. I'll provide a specific estimate when your commission is accepted.",
    },
    {
        question: "What payment methods are accepted?",
        answer: "I use **Razorpay**, which supports UPI, Bank Transfers, Credit/Debit cards, and other online payment options.",
        plainAnswer: "I use Razorpay, which supports UPI, Bank Transfers, Credit/Debit cards, and other online payment options.",
    },
    {
        question: "Do you ship internationally?",
        answer: "Yes! I ship **all over India and worldwide**. Shipping costs are calculated based on your **location and the weight** of the parcel.",
        plainAnswer: "Yes! I ship all over India and worldwide. Shipping costs are calculated based on your location and the weight of the parcel.",
    },
    {
        question: "Can I see progress updates?",
        answer: "Yes, I send a **rough sketch for approval** before starting the final rendering. I upload it in your **commission dashboard** where you can access it and track your order status.",
        plainAnswer: "Yes, I send a rough sketch for approval before starting the final rendering. I upload it in your commission dashboard where you can access it and track your order status.",
    },
    {
        question: "What kind of photo should I provide?",
        answer: "High-resolution photos with **clear lighting and visible facial features** work best. Avoid blurry or heavily filtered images.",
        plainAnswer: "High-resolution photos with clear lighting and visible facial features work best. Avoid blurry or heavily filtered images.",
    },
    {
        question: "Is the deposit refundable?",
        answer: "Your initial payment is **100% refundable if cancelled within 48 hours**. After that period, or once work has begun, it becomes non-refundable as it secures materials and dedicated time. Please {{REFUND_POLICY_LINK}} for more details.",
        plainAnswer: "Your initial payment is 100% refundable if cancelled within 48 hours. After that period, or once work has begun, it becomes non-refundable as it secures materials and dedicated time. Please read our full refund policy for more details.",
        link: {
            placeholder: "{{REFUND_POLICY_LINK}}",
            href: "/legal/refund-policy",
            label: "read our full refund policy",
        },
    },
];
