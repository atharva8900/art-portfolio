import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { CommissionData } from '@/lib/db/commissions';
import type { OfferData } from '@/lib/db/offers';
import {
    calculatePackagingPrice,
    calculateDetailedBackgroundPrice,
    calculateDetailedClothesPrice,
    calculateFullPortraitPrice,
    FRAMING_PRICES,
    EARLY_ACCESS_PRICES,
    REGULAR_PRICES,
} from '@/lib/utils/pricing';

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const email = session.user.email.toLowerCase().trim();
        console.log('DEBUG: Fetching dashboard commissions for email:', email);

        // Fetch commissions matching the user's email (case-insensitive and trimmed)
        const { data: commissions, error } = await supabaseAdmin
            .from('commissions')
            .select('*')
            .ilike('client_email', email)
            .order('submitted_at', { ascending: false });

        if (error) {
            console.error('Error fetching client commissions:', error);
            return NextResponse.json({ error: 'Failed to fetch commissions' }, { status: 500 });
        }

        // Log count for debugging
        console.log(`DEBUG: Found ${commissions?.length || 0} commissions for ${email}`);

        // Dynamically import getOfferById to avoid circular dependencies if any
        const { getOfferById } = await import('@/lib/db/offers');

        // Enrich commissions with extras array
        const enrichedCommissions = await Promise.all((commissions || []).map(async (c: CommissionData) => {
            const extras: string[] = [];
            const offers: OfferData[] = [];
            let hasFreeBackground = false;
            let hasFreeFullPortrait = false;
            let hasFreeTimelapse = false;
            let hasFreeFraming = false;
            let hasFreeDelivery = false;
            let hasFreePackaging = false;

            if (c.promo_ids && Array.isArray(c.promo_ids)) {
                try {
                    for (const pid of c.promo_ids) {
                        const offer = await getOfferById(pid);
                        if (offer) {
                            offers.push(offer);
                            if (offer.free_extras?.background) hasFreeBackground = true;
                            if (offer.free_extras?.full_portrait) hasFreeFullPortrait = true;
                            if (offer.free_extras?.timelapse) hasFreeTimelapse = true;
                            if (offer.free_extras?.framing) hasFreeFraming = true;
                            if (offer.free_extras?.delivery) hasFreeDelivery = true;
                            if (offer.free_extras?.packaging) hasFreePackaging = true;
                        }
                    }
                } catch {
                    // Ignore offer fetch errors
                }
            }

            const sizeKey = (c.size as 'A5' | 'A4' | 'A3' | 'A2') || 'A4';
            const peopleCount = Math.max(1, Number(c.number_of_people || 1));
            const discountFactor = offers.reduce((acc, o) => acc * (1 - (o.discount_percent || 0) / 100), 1);
            const storedBase = Number(c.base_price || 0);
            const portraitPriceOriginal = discountFactor > 0 ? Math.round(storedBase / discountFactor) : storedBase;

            // Derive single-person tier base price from stored commission data (falling back to matching tier constant)
            const discountRate = (sizeKey === 'A4' || sizeKey === 'A3' || sizeKey === 'A2') ? 0.5 : 1.0;
            const multiplier = 1 + discountRate * (peopleCount - 1);
            const derivedSingleBase = portraitPriceOriginal > 0 ? Math.round(portraitPriceOriginal / multiplier) : 0;
            const earlyBase = parseInt((EARLY_ACCESS_PRICES[sizeKey] || '0').replace(/[^0-9]/g, ''), 10);
            const regularBase = parseInt((REGULAR_PRICES[sizeKey] || '0').replace(/[^0-9]/g, ''), 10);
            const basePriceForOne = Math.abs(derivedSingleBase - earlyBase) <= 2
                ? earlyBase
                : Math.abs(derivedSingleBase - regularBase) <= 2
                    ? regularBase
                    : derivedSingleBase;

            if (c.detailed_background) {
                const bgFee = calculateDetailedBackgroundPrice(basePriceForOne);
                extras.push(`Detailed Background ${hasFreeBackground ? '(FREE)' : `(+₹${bgFee})`}`);
            }
            if (c.detailed_clothes) {
                const clothesFee = calculateDetailedClothesPrice(portraitPriceOriginal);
                extras.push(`Detailed Clothes (+₹${clothesFee})`);
            }
            if (c.full_portrait) {
                const fullPortraitFee = calculateFullPortraitPrice(portraitPriceOriginal);
                extras.push(`Full Portrait ${hasFreeFullPortrait ? '(FREE)' : `(+₹${fullPortraitFee})`}`);
            }
            if (c.timelapse_recording) {
                extras.push(`Timelapse Recording ${hasFreeTimelapse ? '(FREE)' : '(+₹500)'}`);
            }
            if (c.framing) {
                const framingFee = FRAMING_PRICES[sizeKey];
                extras.push(`Framing ${hasFreeFraming ? '(FREE)' : `(+₹${framingFee})`}`);
            }
            if (hasFreePackaging) {
                extras.push('Protective Packaging (FREE)');
            } else if (c.size) {
                const pkgFee = calculatePackagingPrice(sizeKey, !!c.framing);
                extras.push(`Protective Packaging (+₹${pkgFee})`);
            }
            if (c.rush_fee && Number(c.rush_fee) > 0) {
                extras.push(`Rush Order Fee (+₹${Number(c.rush_fee)})`);
            }
            if (hasFreeDelivery) {
                extras.push('Delivery (FREE)');
            }

            return {
                ...c,
                extras,
                discount_percents: offers.map(o => o.discount_percent || 0)
            };
        }));

        return NextResponse.json({ commissions: enrichedCommissions });

    } catch (error: unknown) {
        console.error('API Error fetching client commissions:', error);
        return NextResponse.json({ error: (error as Error).message || 'Server error' }, { status: 500 });
    }
}

