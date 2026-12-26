import type { Metadata } from 'next';
import { getBaseUrl } from '@/lib/utils/utils';

const baseUrl = getBaseUrl();
const pageDescription =
    'A detailed step-by-step guide to how a custom portrait commission works, from filling out the form to receiving your artwork at your door.';

export const metadata: Metadata = {
    title: 'Commission Process',
    description: pageDescription,
    alternates: {
        canonical: '/commission-process',
    },
    openGraph: {
        type: 'website',
        locale: 'en_US',
        url: `${baseUrl}/commission-process`,
        siteName: 'Atharva Sherlekar Art',
        title: 'Commission Process | Atharva Sherlekar Art',
        description: pageDescription,
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Commission Process | Atharva Sherlekar Art',
        description: pageDescription,
    },
};

const commissionHowToSteps = [
    {
        name: 'Fill Out the Commission Form',
        text: 'Choose your paper size (A5, A4, A3, or A2), number of people, add-ons, and upload up to 6 reference photos after signing in with Google or email.',
    },
    {
        name: 'Under Review',
        text: 'Your request enters the review queue where reference photos, size, and details are reviewed (usually 1 to 3 days).',
    },
    {
        name: 'Slot Confirmed: Deposit to Begin',
        text: 'If accepted, pay the 50% deposit via the secure Razorpay link in your dashboard to start work (or reserve a waitlist spot with a 25% fee if slots are full).',
    },
    {
        name: 'Artwork in Progress',
        text: 'Your portrait is hand-drawn over roughly 15 to 30 days with three work-in-progress snapshots uploaded to your Client Dashboard.',
    },
    {
        name: 'Artwork Ready: Final Payment',
        text: 'Once finished, shipping is calculated based on your location and a final payment link covers the remaining 50% balance plus shipping.',
    },
    {
        name: 'Shipped & On Its Way',
        text: 'After final payment, your portrait is carefully packed and dispatched via trusted couriers such as DTDC, DHL, or India Post.',
    },
    {
        name: 'Delivered: Your Art is Home',
        text: 'Confirm delivery so your commission is marked Delivered and archived with a downloadable invoice in your dashboard.',
    },
];

export default function CommissionProcessLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const structuredData = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'BreadcrumbList',
                itemListElement: [
                    {
                        '@type': 'ListItem',
                        position: 1,
                        name: 'Home',
                        item: baseUrl,
                    },
                    {
                        '@type': 'ListItem',
                        position: 2,
                        name: 'Commission Process',
                        item: `${baseUrl}/commission-process`,
                    },
                ],
            },
            {
                '@type': 'HowTo',
                name: 'How to Commission a Custom Graphite Portrait',
                description: pageDescription,
                totalTime: 'P30D',
                step: commissionHowToSteps.map((step, index) => ({
                    '@type': 'HowToStep',
                    position: index + 1,
                    name: step.name,
                    text: step.text,
                    url: `${baseUrl}/commission-process`,
                })),
            },
        ],
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify(structuredData),
                }}
            />
            {children}
        </>
    );
}
