import { isAllowedOrigin, jsonResponse } from '../_shared/http.ts';

const supabaseUrl = Deno.env.get('SUPABASE_URL');
const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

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
    return jsonResponse(request, { error: 'Ticket tracking is temporarily unavailable.' }, 503);
  }

  let body: { ticket_code?: unknown };
  try {
    body = await request.json();
  } catch {
    return jsonResponse(request, { error: 'Invalid request body.' }, 400);
  }

  const ticketCode =
    typeof body.ticket_code === 'string' ? body.ticket_code.trim().toUpperCase() : '';
  if (!/^(?:IGN|CNT)-[A-F0-9]{32}$/.test(ticketCode)) {
    return jsonResponse(request, { error: 'Enter the ticket ID shown after submitting your request.' }, 400);
  }

  const query = new URL(`${supabaseUrl}/rest/v1/support_tickets`);
  query.search = new URLSearchParams({
    select: 'ticket_code,subject,status,admin_reply,created_at,subject_code,programme',
    ticket_code: `eq.${ticketCode}`,
    limit: '1',
  }).toString();
  const response = await fetch(query, {
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
    },
  });
  if (!response.ok) {
    console.error('Could not look up the support ticket.', response.status);
    return jsonResponse(request, { error: 'Ticket tracking is temporarily unavailable.' }, 503);
  }
  const [ticket] = await response.json();
  if (!ticket) {
    return jsonResponse(request, { error: 'No ticket was found. Check the ticket ID and try again.' }, 404);
  }
  return jsonResponse(request, { ticket });
});
