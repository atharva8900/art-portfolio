import type { Metadata } from 'next';
import { getBaseUrl } from '@/lib/utils/utils';

const baseUrl = getBaseUrl();
const pageDescription =
    'Learn why rush orders require a 30% rush fee, how the 7-day framing and delivery buffer works, and why to guarantee delivery by your date, drawing must finish 7 days earlier.';

export const metadata: Metadata = {
    title: 'Rush Fee & 7-Day Delivery Buffer',
    description: pageDescription,
    alternates: {
        canonical: '/rush-fee',
    },
    openGraph: {
        type: 'website',
        locale: 'en_US',
        url: `${baseUrl}/rush-fee`,
        siteName: 'Atharva Sherlekar Art',
        title: 'Rush Fee & 7-Day Delivery Buffer | Atharva Sherlekar Art',
        description: pageDescription,
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Rush Fee & 7-Day Delivery Buffer | Atharva Sherlekar Art',
        description: pageDescription,
    },
};

export default function RushFeeLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const breadcrumbSchema = {
        '@context': 'https://schema.org',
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
            {
                '@type': 'ListItem',
                position: 3,
                name: 'Rush Fee & 7-Day Delivery Buffer',
                item: `${baseUrl}/rush-fee`,
            },
        ],
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify(breadcrumbSchema),
                }}
            />
            {children}
        </>
    );
}
