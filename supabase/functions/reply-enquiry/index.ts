// Supabase Edge Function: reply-enquiry
// Sends an authenticated admin email reply via Resend and persists reply status in Supabase.
// Required Edge Function Secrets (configure via `supabase secrets set` or Dashboard):
//   RESEND_API_KEY
//   RESEND_FROM_EMAIL (e.g. "Divya Dharshini V. <onboarding@resend.dev>" or verified domain sender)
//   ADMIN_REPLY_TO_EMAIL (optional, e.g. "divyadd23082004@gmail.com")

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const resendApiKey = Deno.env.get('RESEND_API_KEY')?.trim();
  const resendFromEmail = Deno.env.get('RESEND_FROM_EMAIL')?.trim();
  const replyToEmail = Deno.env.get('ADMIN_REPLY_TO_EMAIL')?.trim();

  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse({ error: 'Supabase server environment is not configured.' }, 500);
  }

  // 1. Authenticate caller via Bearer JWT
  const authHeader = req.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return jsonResponse({ error: 'Missing authorization token.' }, 401);
  }
  const token = authHeader.replace('Bearer ', '').trim();

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: userData, error: userError } = await adminClient.auth.getUser(token);
  if (userError || !userData?.user) {
    return jsonResponse({ error: 'Invalid or expired authentication session.' }, 401);
  }

  // 2. Verify caller is listed in public.admin_users
  const user = userData.user;
  const userEmail = (user.email ?? '').toLowerCase();
  const { data: adminRow, error: adminErr } = await adminClient
    .from('admin_users')
    .select('id')
    .or(`user_id.eq.${user.id},email.ilike.${userEmail}`)
    .limit(1)
    .maybeSingle();

  if (adminErr || !adminRow) {
    return jsonResponse({ error: 'Forbidden: caller is not an authorized portfolio admin.' }, 403);
  }

  // 3. Parse and validate request payload
  let payload: { enquiryId?: string; subject?: string; replyMessage?: string };
  try {
    payload = await req.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload.' }, 400);
  }

  const enquiryId = payload.enquiryId?.trim() ?? '';
  const subject = payload.subject?.trim() ?? '';
  const replyMessage = payload.replyMessage?.trim() ?? '';

  if (!enquiryId || !subject || replyMessage.length < 2) {
    return jsonResponse(
      { error: 'enquiryId, subject, and replyMessage are required.' },
      400
    );
  }

  // 4. Verify Resend email provider is actually configured before claiming delivery
  if (!resendApiKey || !resendFromEmail) {
    return jsonResponse(
      {
        error:
          'Email delivery is not configured yet. Set RESEND_API_KEY and RESEND_FROM_EMAIL in Supabase Edge Function secrets.',
      },
      503
    );
  }

  // 5. Look up enquiry recipient from database
  const { data: enquiry, error: fetchError } = await adminClient
    .from('portfolio_enquiries')
    .select('*')
    .eq('id', enquiryId)
    .maybeSingle();

  if (fetchError || !enquiry) {
    return jsonResponse({ error: 'Enquiry record was not found.' }, 404);
  }

  // 6. Send email via Resend REST API
  const htmlBody = `
    <div style="font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif; color: #151B2A; line-height: 1.6; max-width: 600px;">
      <p>Hello ${escapeHtml(enquiry.full_name)},</p>
      <div style="white-space: pre-wrap;">${escapeHtml(replyMessage)}</div>
      <hr style="border: none; border-top: 1px solid #DCE2F6; margin: 24px 0;" />
      <p style="font-size: 13px; color: #404757; margin: 0;">
        Divya Dharshini V.<br />
        Data Science | Data Analytics | AI/ML | Python
      </p>
    </div>
  `.trim();

  const resendBody: Record<string, unknown> = {
    from: resendFromEmail,
    to: [enquiry.email],
    subject,
    text: `Hello ${enquiry.full_name},\n\n${replyMessage}\n\n--\nDivya Dharshini V.\nData Science | Data Analytics | AI/ML | Python`,
    html: htmlBody,
  };

  if (replyToEmail) {
    resendBody.reply_to = replyToEmail;
  }

  let resendResponse: Response;
  let resendJson: Record<string, unknown> = {};
  try {
    resendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(resendBody),
    });
    resendJson = (await resendResponse.json()) as Record<string, unknown>;
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : 'Network error calling email provider';
    return jsonResponse({ error: `Failed to reach email provider: ${errMsg}` }, 502);
  }

  if (!resendResponse.ok) {
    const providerMsg =
      typeof resendJson.message === 'string'
        ? resendJson.message
        : 'Email provider rejected the message.';
    return jsonResponse({ error: `Email delivery failed: ${providerMsg}` }, 502);
  }

  // 7. Persist reply text, subject, timestamp, and Replied status in PostgreSQL
  const repliedAt = new Date().toISOString();
  const { data: updatedEnquiry, error: updateError } = await adminClient
    .from('portfolio_enquiries')
    .update({
      admin_reply: replyMessage,
      reply_subject: subject,
      replied_at: repliedAt,
      status: 'Replied',
    })
    .eq('id', enquiryId)
    .select('*')
    .single();

  if (updateError) {
    return jsonResponse(
      {
        error: `Email was sent, but saving reply status to database failed: ${updateError.message}`,
      },
      500
    );
  }

  return jsonResponse({
    success: true,
    emailId: resendJson.id ?? null,
    enquiry: updatedEnquiry,
  });
});
