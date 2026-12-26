import Navbar from '@/components/layout/Navbar';
import Hero from '@/components/sections/Hero';
import About from '@/components/sections/About';
import Portfolio from '@/components/sections/Portfolio';
import Testimonials from '@/components/sections/Testimonials';
import CommissionCTA from '@/components/shared/CommissionCTA';

import Timeline from '@/components/sections/Timeline';
import Categories from '@/components/sections/Categories';
import Pricing from '@/components/sections/Pricing';
import FAQ from '@/components/sections/FAQ';
import CommissionForm from '@/components/forms/CommissionForm';
import Footer from '@/components/layout/Footer';
import ReferralTracker from '@/components/features/ReferralTracker';
import ReferralGenerator from '@/components/features/ReferralGenerator';
import { Metadata } from 'next';
import { getCurrentPrices } from '@/lib/utils/pricing';
import { EARLY_ACCESS_PRICES } from '@/lib/utils/pricing-shared';
import { COMMISSION_FAQS } from '@/lib/config/faq';
import { getBaseUrl } from '@/lib/utils/utils';

const baseUrl = getBaseUrl();
const homepageDescription =
  'Commission hyper-realistic hand-drawn graphite portraits from your photos. A5, A4, A3 & A2 pencil sketches for birthdays, anniversaries & gifts. India & worldwide delivery.';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: {
    absolute: 'Commission Custom Hand-Drawn Portraits | Atharva Sherlekar Art',
  },
  description: homepageDescription,
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: baseUrl,
    siteName: 'Atharva Sherlekar Art',
    title: 'Commission Custom Hand-Drawn Portraits | Atharva Sherlekar Art',
    description: homepageDescription,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Commission Custom Hand-Drawn Portraits | Atharva Sherlekar Art',
    description: homepageDescription,
  },
};

function parsePriceValue(priceStr: string): string {
  return priceStr.replace(/[^0-9.]/g, '');
}

const PORTFOLIO_SCHEMA_ITEMS = [
  {
    name: 'Andrew Spider-Man',
    image: '/images/spiderman_andrew_final.jpg',
    size: 'A3 (38 x 28 cm)',
    description: 'Hand-drawn realistic graphite portrait of Andrew Garfield as Spider-Man (80+ hours, A3).',
  },
  {
    name: 'Mr Bean Portrait',
    image: '/images/mr_bean_final.jpg',
    size: 'A3 (40 x 28 cm)',
    description: 'Hand-drawn realistic graphite portrait of Mr Bean (45+ hours, A3).',
  },
  {
    name: 'Tobey Portrait',
    image: '/images/spiderman_tobey_final.jpg',
    size: 'A4 (30 x 18 cm)',
    description: 'Hand-drawn realistic graphite portrait of Tobey Maguire (18+ hours, A4).',
  },
];

const SIZE_DESCRIPTIONS: Record<'A5' | 'A4' | 'A3' | 'A2', string> = {
  A5: 'A5 Graphite Portrait - Perfect for tabletops and small spaces',
  A4: 'A4 Graphite Portrait - Best for couple portraits and fanart',
  A3: 'A3 Graphite Portrait - Ideal for highly detailed artwork',
  A2: 'A2 Graphite Portrait - Best for grand group portraits',
};

export default async function Home() {
  let prices = EARLY_ACCESS_PRICES;
  try {
    prices = await getCurrentPrices();
  } catch {
    prices = EARLY_ACCESS_PRICES;
  }

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        '@id': `${baseUrl}/#commission-service`,
        name: 'Custom Hand-Drawn Graphite Portrait Commissions',
        serviceType: 'Custom Portrait Drawing',
        description: homepageDescription,
        provider: {
          '@id': `${baseUrl}/#person`,
        },
        areaServed: [
          { '@type': 'Country', name: 'India' },
          { '@type': 'Place', name: 'Worldwide' },
        ],
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'Portrait Commission Sizes',
          itemListElement: (['A5', 'A4', 'A3', 'A2'] as const).map((size) => ({
            '@type': 'Offer',
            name: `${size} Custom Graphite Portrait`,
            description: SIZE_DESCRIPTIONS[size],
            price: parsePriceValue(prices[size]),
            priceCurrency: 'INR',
            url: `${baseUrl}/#pricing`,
          })),
        },
      },
      {
        '@type': 'FAQPage',
        '@id': `${baseUrl}/#faq`,
        mainEntity: COMMISSION_FAQS.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.plainAnswer,
          },
        })),
      },
      {
        '@type': 'ItemList',
        '@id': `${baseUrl}/#portfolio`,
        name: 'Featured Hand-Drawn Graphite Portraits',
        itemListElement: PORTFOLIO_SCHEMA_ITEMS.map((item, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          item: {
            '@type': 'VisualArtwork',
            name: item.name,
            description: item.description,
            image: `${baseUrl}${item.image}`,
            artMedium: 'Graphite on paper',
            artform: 'Drawing',
            size: item.size,
            creator: {
              '@id': `${baseUrl}/#person`,
            },
          },
        })),
      },
    ],
  };

  return (
    <main className="min-h-screen bg-background text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData),
        }}
      />
      <ReferralTracker />
      <Navbar />
      <Hero />
      <About />
      <Portfolio />
      <Testimonials />
      <CommissionCTA />
      {/* <Process /> - Moved video to About section */}
      <Categories />
      <Timeline />
      <Pricing />
      <ReferralGenerator />
      <CommissionForm />
      <FAQ />
      <Footer />
    </main>
  );
}

