import { isAllowedOrigin, jsonResponse } from '../_shared/http.ts';

const supabaseUrl = Deno.env.get('SUPABASE_URL');
const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
const windowMinutes = 60;
const maxSubmissionsPerWindow = 5;

function cleanText(value: unknown, maxLength: number): string {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

Deno.serve(async (request: Request) => {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: jsonResponse(request, {}).headers });
  }
  if (!isAllowedOrigin(request)) {
    return jsonResponse(request, { error: 'Origin is not allowed.' }, 403);
  }
  if (request.method !== 'POST') {
    return jsonResponse(request, { error: 'Method not allowed.' }, 405);
  }
  if (!supabaseUrl || !serviceRoleKey) {
    console.error('SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is not configured.');
    return jsonResponse(request, { error: 'Support form is temporarily unavailable.' }, 503);
  }
  const contentLength = Number(request.headers.get('Content-Length') ?? 0);
  if (contentLength > 12_000) {
    return jsonResponse(request, { error: 'The message is too large.' }, 413);
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return jsonResponse(request, { error: 'Invalid request body.' }, 400);
  }

  const ticket = {
    student_name: cleanText(body.student_name, 120),
    email: cleanText(body.email, 254),
    enrollment_no: cleanText(body.enrollment_no, 32),
    programme: cleanText(body.programme, 80).toUpperCase(),
    subject_code: cleanText(body.subject_code, 40).toUpperCase(),
    category: cleanText(body.category, 120),
    subject: cleanText(body.subject, 200),
    message: cleanText(body.message, 5000),
  };
  const emailOrPhone =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ticket.email) ||
    /^\+?[0-9 ()-]{8,24}$/.test(ticket.email);
  if (
    ticket.student_name.length < 1 ||
    !emailOrPhone ||
    ticket.category.length < 1 ||
    ticket.subject.length < 1 ||
    ticket.message.length < 1
  ) {
    return jsonResponse(request, { error: 'Complete all required fields with valid values.' }, 400);
  }

  const clientAddress = (request.headers.get('x-forwarded-for') ?? 'unknown')
    .split(',')[0]
    .trim();
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(clientAddress),
  );
  const requesterHash = Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
  const adminHeaders = {
    apikey: serviceRoleKey,
    Authorization: `Bearer ${serviceRoleKey}`,
    'Content-Type': 'application/json',
  };
  const since = new Date(Date.now() - windowMinutes * 60_000).toISOString();
  const rateCheckUrl = new URL(
    `${supabaseUrl}/rest/v1/ticket_submission_limits`,
  );
  rateCheckUrl.search = new URLSearchParams({
    select: 'created_at',
    requester_hash: `eq.${requesterHash}`,
    created_at: `gte.${since}`,
  }).toString();

  const rateCheck = await fetch(rateCheckUrl, { headers: adminHeaders });
  if (!rateCheck.ok) {
    console.error('Could not check the support form rate limit.', rateCheck.status);
    return jsonResponse(request, { error: 'Support form is temporarily unavailable.' }, 503);
  }
  const recentSubmissions = await rateCheck.json();
  if (recentSubmissions.length >= maxSubmissionsPerWindow) {
    return jsonResponse(request, { error: 'Too many requests. Please try again later.' }, 429);
  }

  const rateInsert = await fetch(
    `${supabaseUrl}/rest/v1/ticket_submission_limits`,
    {
      method: 'POST',
      headers: { ...adminHeaders, Prefer: 'return=minimal' },
      body: JSON.stringify({ requester_hash: requesterHash }),
    },
  );
  if (!rateInsert.ok) {
    console.error('Could not record the support form rate limit.', rateInsert.status);
    return jsonResponse(request, { error: 'Support form is temporarily unavailable.' }, 503);
  }

  const insert = await fetch(`${supabaseUrl}/rest/v1/support_tickets`, {
    method: 'POST',
    headers: { ...adminHeaders, Prefer: 'return=representation' },
    body: JSON.stringify(ticket),
  });
  if (!insert.ok) {
    console.error('Could not save the support request.', insert.status);
    return jsonResponse(request, { error: 'Your message could not be saved. Please try again.' }, 503);
  }
  const [createdTicket] = await insert.json();
  return jsonResponse(request, {
    ticket_code: createdTicket.ticket_code,
    message: 'Your message was submitted successfully.',
  }, 201);
});
