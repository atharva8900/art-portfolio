import { supabaseAdmin } from '../supabase/admin';

export interface CommissionData {
    id: string;
    client_name: string;
    client_email: string;
    phone: string;
    instagram_id?: string;
    size: string;
    number_of_people: string;
    detailed_background?: boolean;
    detailed_clothes?: boolean;
    full_portrait?: boolean;
    timelapse_recording?: boolean;
    framing?: boolean;
    consent?: boolean;
    address: string;
    referral_code: string | null;
    referrer_info: {
        name?: string;
        email?: string;
        phone?: string;
        instagram?: string;
    } | null;
    status: 'pending' | 'accepted' | 'in_progress' | 'redrawing' | 'finished' | 'on_delivery' | 'completed' | 'rejected' | 'waitlist' | 'cancelled' | 'muted' | 'banned';
    submitted_at: string;
    updated_at?: string;
    admin_note?: string;
    payout_status?: 'unpaid' | 'requested' | 'paid';
    payout_details?: string;
    needed_by?: string;
    // Commission Calculation Fields
    base_price?: number;
    extras_total?: number;
    rush_fee?: number;
    commission_amount?: number;
    frame_image?: string;
    razorpay_order_id?: string;
    razorpay_payment_id?: string;
    razorpay_payment_link_id?: string;
    razorpay_payment_link_url?: string;
    payment_status?: 'pending' | 'reservation_paid' | 'deposit_paid' | 'fully_paid';
    payment_completed_at?: string;
    shipping_cost?: number;
    final_payment_link_id?: string;
    final_payment_link_url?: string;
    // Safety Flags
    is_self_referral_flag?: boolean;
    flag_reason?: string | null;
    // Promo/Offer Fields
    promo_ids?: string[] | null;
    promotion_codes?: string[] | null;
    discount_percent?: number | null;
    discount_percents?: number[] | null;
    submitter_email?: string | null;
    // WIP Gallery
    wip_images?: string[];
    // Device Tracking
    fingerprint_hash?: string | null;
}

// Get all commissions
export async function getAllCommissions(): Promise<CommissionData[]> {
    const { data, error } = await supabaseAdmin
        .from('commissions')
        .select('*')
        .order('submitted_at', { ascending: false });

    if (error) {
        console.error('Error reading commissions from Supabase:', error);
        return [];
    }

    return data as CommissionData[];
}

// Save a new commission
export async function saveCommission(commission: CommissionData): Promise<void> {
    const {
        id,
        client_name,
        client_email,
        phone,
        instagram_id,
        size,
        number_of_people,
        detailed_background,
        detailed_clothes,
        full_portrait,
        timelapse_recording,
        framing,
        consent,
        address,
        referral_code,
        referrer_info,
        status,
        submitted_at,
        updated_at,
        admin_note,
        payout_status,
        payout_details,
        needed_by,
        base_price,
        extras_total,
        rush_fee,
        commission_amount,
        frame_image,
        razorpay_order_id,
        razorpay_payment_id,
        payment_status,
        razorpay_payment_link_id,
        razorpay_payment_link_url,
        shipping_cost,
        final_payment_link_id,
        final_payment_link_url,
        is_self_referral_flag,
        flag_reason,
        promo_ids,
        submitter_email,
        wip_images,
        fingerprint_hash
    } = commission;

    const dbPayload = {
        id,
        client_name,
        client_email,
        phone: phone || null,
        instagram_id: instagram_id || null,
        size,
        number_of_people,
        detailed_background: !!detailed_background,
        detailed_clothes: !!detailed_clothes,
        full_portrait: !!full_portrait,
        timelapse_recording: !!timelapse_recording,
        framing: !!framing,
        consent: !!consent,
        address,
        referral_code: referral_code || null,
        referrer_info: referrer_info || null,
        status: status || 'pending',
        submitted_at: submitted_at || new Date().toISOString(),
        updated_at: updated_at || null,
        admin_note: admin_note || null,
        payout_status: payout_status || 'unpaid',
        payout_details: payout_details || null,
        needed_by: needed_by || null,
        base_price: base_price !== undefined ? base_price : null,
        extras_total: extras_total !== undefined ? extras_total : null,
        rush_fee: rush_fee !== undefined ? rush_fee : 0,
        commission_amount: commission_amount !== undefined ? commission_amount : null,
        frame_image: frame_image || null,
        razorpay_order_id: razorpay_order_id || null,
        razorpay_payment_id: razorpay_payment_id || null,
        payment_status: payment_status || 'pending',
        razorpay_payment_link_id: razorpay_payment_link_id || null,
        razorpay_payment_link_url: razorpay_payment_link_url || null,
        shipping_cost: shipping_cost !== undefined ? shipping_cost : null,
        final_payment_link_id: final_payment_link_id || null,
        final_payment_link_url: final_payment_link_url || null,
        is_self_referral_flag: !!is_self_referral_flag,
        flag_reason: flag_reason || null,
        promo_ids: promo_ids || [],
        submitter_email: submitter_email || null,
        wip_images: wip_images || [],
        fingerprint_hash: fingerprint_hash || null
    };

    const { error } = await supabaseAdmin
        .from('commissions')
        .insert([dbPayload]);

    if (error) {
        console.error('Error saving commission to Supabase:', error);
        throw error;
    }
}

// Get commission by ID
export async function getCommissionById(id: string): Promise<CommissionData | null> {
    const { data, error } = await supabaseAdmin
        .from('commissions')
        .select('*')
        .eq('id', id)
        .single();

    if (error) {
        console.error('Error getting commission from Supabase:', error);
        return null;
    }

    return data as CommissionData;
}

// Update commission status
export async function updateCommissionStatus(
    id: string,
    status: 'pending' | 'accepted' | 'in_progress' | 'redrawing' | 'finished' | 'on_delivery' | 'completed' | 'rejected' | 'waitlist' | 'cancelled' | 'muted' | 'banned',
    adminNote?: string
): Promise<CommissionData | null> {
    const updateData: {
        status: typeof status;
        updated_at: string;
        admin_note?: string;
    } = {
        status,
        updated_at: new Date().toISOString()
    };
    if (adminNote) updateData.admin_note = adminNote;

    const { data, error } = await supabaseAdmin
        .from('commissions')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

    if (error) {
        console.error('Error updating commission status in Supabase:', error);
        return null;
    }

    return data as CommissionData;
}

// Update commission submitted_at date (Admin override)
export async function updateCommissionSubmittedAt(
    id: string,
    submittedAt: string
): Promise<CommissionData | null> {
    const { data, error } = await supabaseAdmin
        .from('commissions')
        .update({
            submitted_at: submittedAt,
            updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

    if (error) {
        console.error('Error updating commission submitted_at in Supabase:', error);
        return null;
    }

    return data as CommissionData;
}

// Update commission client_name (Admin override)
export async function updateCommissionClientName(
    id: string,
    clientName: string
): Promise<CommissionData | null> {
    const { data, error } = await supabaseAdmin
        .from('commissions')
        .update({
            client_name: clientName,
            updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

    if (error) {
        console.error('Error updating commission client_name in Supabase:', error);
        return null;
    }

    return data as CommissionData;
}

// Generate unique commission ID
export function generateCommissionId(): string {
    const timestamp = Date.now().toString(36);
    const randomStr = Math.random().toString(36).substring(2, 7);
    return `COM_${timestamp}_${randomStr}`.toUpperCase();
}

// Delete a commission by ID
export async function deleteCommission(id: string): Promise<boolean> {
    const { error } = await supabaseAdmin
        .from('commissions')
        .delete()
        .eq('id', id);

    if (error) {
        console.error('Error deleting commission from Supabase:', error);
        return false;
    }

    return true;
}

// Remove referral from a commission
export async function removeReferralFromCommission(id: string): Promise<boolean> {
    const { error } = await supabaseAdmin
        .from('commissions')
        .update({
            referral_code: null,
            referrer_info: null,
            commission_amount: null,
            updated_at: new Date().toISOString()
        })
        .eq('id', id);

    if (error) {
        console.error('Error removing referral from commission in Supabase:', error);
        return false;
    }

    return true;
}

// Update commission payout status
export async function updateCommissionPayoutStatus(
    id: string,
    status: 'unpaid' | 'requested' | 'paid'
): Promise<boolean> {
    const { error } = await supabaseAdmin
        .from('commissions')
        .update({
            payout_status: status,
            updated_at: new Date().toISOString()
        })
        .eq('id', id);

    if (error) {
        console.error('Error updating payout status in Supabase:', error);
        return false;
    }

    return true;
}

// Update commission payment status manually
export async function updateCommissionPaymentStatus(
    id: string,
    status: 'pending' | 'reservation_paid' | 'deposit_paid' | 'fully_paid'
): Promise<CommissionData | null> {
    const updateData: Record<string, unknown> = {
        payment_status: status,
        updated_at: new Date().toISOString()
    };

    // If marking as paid (any stage), set the completion timestamp
    // This activates the 48-hour refund window correctly in the dashboard
    if (status !== 'pending') {
        updateData.payment_completed_at = new Date().toISOString();
    }

    const { data, error } = await supabaseAdmin
        .from('commissions')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

    if (error) {
        console.error('Error updating payment status in Supabase:', error);
        return null;
    }

    return data as CommissionData;
}

// Get count of accepted commissions for the current month
export async function getAcceptedCommissionCountForCurrentMonth(): Promise<number> {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

    const { count, error } = await supabaseAdmin
        .from('commissions')
        .select('*', { count: 'exact', head: true })
        .gte('submitted_at', startOfMonth)
        .in('status', ['accepted', 'completed']);

    if (error) {
        console.error('Error counting monthly commissions in Supabase:', error);
        return 0;
    }

    return count || 0;
}

// Get count of ACTIVE workload (Review + Working + Waitlist)
export async function getActiveWorkloadCount(): Promise<number> {
    const { count, error } = await supabaseAdmin
        .from('commissions')
        .select('*', { count: 'exact', head: true })
        .in('status', ['pending', 'accepted', 'in_progress', 'redrawing', 'finished', 'on_delivery', 'waitlist']);

    if (error) {
        console.error('Error counting active workload in Supabase:', error);
        return 0;
    }

    return count || 0;
}

// Get count of PENDING REVIEW commissions specifically
export async function getPendingReviewCount(): Promise<number> {
    const { count, error } = await supabaseAdmin
        .from('commissions')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pending');

    if (error) {
        console.error('Error counting pending review in Supabase:', error);
        return 0;
    }

    return count || 0;
}

// Promote the oldest waitlist person if a review slot is available
export async function promoteNextInWaitlist(): Promise<CommissionData | null> {
    const pendingCount = await getPendingReviewCount();

    if (pendingCount >= 2) return null;

    // Find the oldest waitlist commission
    const { data: nextUp, error: fetchError } = await supabaseAdmin
        .from('commissions')
        .select('*')
        .eq('status', 'waitlist')
        .order('submitted_at', { ascending: true })
        .limit(1)
        .maybeSingle();

    if (fetchError || !nextUp) return null;

    // Promotion target depends on age (48h window)
    const submissionDate = new Date(nextUp.submitted_at);
    const now = new Date();
    const hoursElapsed = (now.getTime() - submissionDate.getTime()) / (1000 * 60 * 60);

    // If waitlisted person has been waiting > 48 hours, promote directly to accepted
    // Else promote to pending (Review Queue)
    const targetStatus = hoursElapsed > 48 ? 'accepted' : 'pending';

    return await updateCommissionStatus(nextUp.id, targetStatus);
}

// Get count of ACTIVE commissions (status === 'accepted', 'in_progress', 'on_delivery')
export async function getActiveCommissionCount(): Promise<number> {
    const { count, error } = await supabaseAdmin
        .from('commissions')
        .select('*', { count: 'exact', head: true })
        .in('status', ['accepted', 'in_progress', 'redrawing', 'finished', 'on_delivery']);

    if (error) {
        console.error('Error counting active commissions in Supabase:', error);
        return 0;
    }

    return count || 0;
}

// Get count of WAITLIST commissions
export async function getWaitlistCommissionCount(): Promise<number> {
    const { count, error } = await supabaseAdmin
        .from('commissions')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'waitlist');

    if (error) {
        console.error('Error counting waitlist in Supabase:', error);
        return 0;
    }

    return count || 0;
}

// Check if a client email already has an active commission
export async function hasActiveCommission(email: string): Promise<boolean> {
    const emailLower = email.toLowerCase().trim();
    const { count, error } = await supabaseAdmin
        .from('commissions')
        .select('*', { count: 'exact', head: true })
        .eq('client_email', emailLower)
        .in('status', ['pending', 'accepted', 'in_progress', 'redrawing', 'finished', 'on_delivery', 'waitlist']);

    if (error) {
        console.error('Error checking active commission in Supabase:', error);
        return false;
    }

    return (count || 0) > 0;
}

// Get the status of the active commission for an email
export async function getActiveCommissionStatus(email: string): Promise<string | null> {
    const emailLower = email.toLowerCase().trim();
    const { data, error } = await supabaseAdmin
        .from('commissions')
        .select('status')
        .eq('client_email', emailLower)
        .in('status', ['pending', 'accepted', 'in_progress', 'redrawing', 'finished', 'on_delivery', 'waitlist'])
        .maybeSingle();

    if (error) {
        console.error('Error getting active status from Supabase:', error);
        return null;
    }

    return data ? data.status : null;
}

// Update Commission Add-Ons & Financials
export async function updateCommissionAddOns(
    id: string,
    addOns: {
        detailed_background?: boolean;
        detailed_clothes?: boolean;
        full_portrait?: boolean;
        timelapse_recording?: boolean;
        framing?: boolean;
        extras_total?: number;
        commission_amount?: number;
    }
): Promise<CommissionData | null> {
    const { data, error } = await supabaseAdmin
        .from('commissions')
        .update({
            ...addOns,
            updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

    if (error) {
        console.error('Error updating commission add-ons in Supabase:', error);
        return null;
    }

    return data as CommissionData;
}
