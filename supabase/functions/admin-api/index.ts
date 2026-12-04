import { isAllowedOrigin, jsonResponse } from '../_shared/http.ts';

const supabaseUrl = Deno.env.get('SUPABASE_URL')?.replace(/\/$/, '');
const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function text(value: unknown, maxLength: number, fallback = ''): string {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : fallback;
}

function serviceHeaders(extra: Record<string, string> = {}): Headers {
  if (!serviceRoleKey) throw new Error('SUPABASE_SERVICE_ROLE_KEY is not configured.');
  const headers = new Headers({
    apikey: serviceRoleKey,
    Authorization: `Bearer ${serviceRoleKey}`,
    'Content-Type': 'application/json',
  });
  Object.entries(extra).forEach(([key, value]) => headers.set(key, value));
  return headers;
}

async function serviceRequest(path: string, init: RequestInit = {}): Promise<Response> {
  if (!supabaseUrl) throw new Error('SUPABASE_URL is not configured.');
  return await fetch(`${supabaseUrl}${path}`, {
    ...init,
    headers: serviceHeaders(
      Object.fromEntries(new Headers(init.headers).entries()),
    ),
  });
}

async function requireSiteAdmin(request: Request): Promise<boolean> {
  const authorization = request.headers.get('Authorization');
  if (!supabaseUrl || !serviceRoleKey || !authorization?.startsWith('Bearer ')) {
    return false;
  }
  const response = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: { apikey: serviceRoleKey, Authorization: authorization },
  });
  if (!response.ok) return false;
  const user: unknown = await response.json();
  return isRecord(user)
    && isRecord(user.app_metadata)
    && user.app_metadata.site_role === 'admin';
}

function hex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function sha256(value: string): Promise<string> {
  return hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))));
}

function randomApiKey(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const encoded = btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  return `ignous_${encoded}`;
}

function normalizeAssignment(value: unknown): JsonRecord | null {
  if (!isRecord(value)) return null;
  const subjectCode = text(value.subject_code, 40).toUpperCase();
  const programme = text(value.programme, 255, 'BAG').toUpperCase();
  const url = text(value.url, 2000);
  if (!/^[A-Z0-9_-]+$/.test(subjectCode) || !/^https?:\/\//i.test(url)) return null;
  const programmes = programme.split(',').map((item) => item.trim()).filter(Boolean);
  return {
    sr_no: text(value.sr_no, 32),
    programme,
    programmes_list: programmes,
    subject_code: subjectCode,
    subject_name: text(value.subject_name, 255, `IGNOU ${subjectCode} Course`),
    medium: text(value.medium, 64, 'English'),
    valid_for_session: text(value.valid_for_session, 128, 'July 2026, January 2027'),
    max_marks: text(value.max_marks, 32, '100.0'),
    weightage: text(value.weightage, 32, '30.0'),
    due_date_june: text(value.due_date_june, 64),
    due_date_dec: text(value.due_date_dec, 64),
    last_modified: text(value.last_modified, 64, new Date().toLocaleDateString('en-GB')),
    url,
    category: text(value.category, 64, 'Assignments'),
    is_paid_solved_in_app: value.is_paid_solved_in_app !== false,
    youtube_url: text(value.youtube_url, 500),
  };
}

async function importAssignments(rows: unknown[]): Promise<Response> {
  if (rows.length < 1 || rows.length > 250) {
    return new Response(JSON.stringify({ error: 'Import between 1 and 250 records per request.' }), { status: 400 });
  }
  const payloads = rows.map(normalizeAssignment);
  if (payloads.some((payload) => payload === null)) {
    return new Response(JSON.stringify({ error: 'Every row needs a valid subject_code and an HTTP(S) URL.' }), { status: 400 });
  }

  const reserveResponse = await serviceRequest('/rest/v1/rpc/reserve_site_assignment_ids', {
    method: 'POST',
    body: JSON.stringify({ p_count: payloads.length }),
  });
  if (!reserveResponse.ok) {
    console.error('Could not reserve assignment IDs.', reserveResponse.status);
    return new Response(JSON.stringify({ error: 'Could not allocate assignment IDs.' }), { status: 503 });
  }
  const reserved: unknown = await reserveResponse.json();
  if (!Array.isArray(reserved) || reserved.length !== payloads.length) {
    console.error('Assignment ID reservation returned an unexpected result.');
    return new Response(JSON.stringify({ error: 'Could not allocate assignment IDs.' }), { status: 503 });
  }

  const items = payloads.map((payload, index) => {
    const reservedRow = reserved[index];
    if (!isRecord(reservedRow)) {
      throw new Error('Assignment ID reservation returned an invalid ID.');
    }
    const id = Number(reservedRow.assignment_id);
    if (!Number.isSafeInteger(id) || id < 1) {
      throw new Error('Assignment ID reservation returned an invalid ID.');
    }
    return {
      kind: 'assignments',
      content_key: String(id).padStart(10, '0'),
      payload: { ...payload!, id, sr_no: payload!.sr_no || String(id) },
    };
  });
  const saveResponse = await serviceRequest(
    '/rest/v1/site_content?on_conflict=kind%2Ccontent_key',
    {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify(items),
    },
  );
  if (!saveResponse.ok) {
    console.error('Could not save imported assignments.', saveResponse.status);
    return new Response(JSON.stringify({ error: 'The assignment batch could not be saved.' }), { status: 503 });
  }
  return new Response(JSON.stringify({ imported: items.length }), {
    headers: { 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (request: Request) => {
  if (request.method === 'OPTIONS') return jsonResponse(request, {});
  if (!isAllowedOrigin(request)) return jsonResponse(request, { error: 'Origin is not allowed.' }, 403);
  if (request.method !== 'POST') return jsonResponse(request, { error: 'Method not allowed.' }, 405);
  if (!supabaseUrl || !serviceRoleKey) {
    console.error('SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is not configured.');
    return jsonResponse(request, { error: 'Admin services are temporarily unavailable.' }, 503);
  }

  try {
    if (!await requireSiteAdmin(request)) {
      return jsonResponse(request, { error: 'Administrator access is required.' }, 403);
    }
    const contentLength = Number(request.headers.get('Content-Length') ?? 0);
    if (contentLength > 2_000_000) {
      return jsonResponse(request, { error: 'The request is too large.' }, 413);
    }
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return jsonResponse(request, { error: 'Invalid request body.' }, 400);
    }
    if (!isRecord(body)) return jsonResponse(request, { error: 'Invalid request body.' }, 400);

    if (body.action === 'import-assignments') {
      if (!Array.isArray(body.rows)) return jsonResponse(request, { error: 'An array of rows is required.' }, 400);
      const response = await importAssignments(body.rows);
      const result: unknown = await response.json();
      return jsonResponse(request, result, response.status);
    }

    if (body.action === 'list-api-keys') {
      const response = await serviceRequest(
        '/rest/v1/automation_api_keys?select=id,name,key_prefix,created_at,last_used_at,revoked_at&order=created_at.desc&limit=100',
      );
      if (!response.ok) {
        console.error('Could not list automation API keys.', response.status);
        return jsonResponse(request, { error: 'API keys could not be loaded.' }, 503);
      }
      return jsonResponse(request, { keys: await response.json() });
    }

    if (body.action === 'create-api-key') {
      const name = text(body.name, 80);
      if (!name) return jsonResponse(request, { error: 'Enter a name for the API key.' }, 400);
      const secret = randomApiKey();
      const response = await serviceRequest('/rest/v1/automation_api_keys', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify({
          name,
          key_prefix: `${secret.slice(0, 14)}...`,
          secret_hash: await sha256(secret),
        }),
      });
      if (!response.ok) {
        console.error('Could not create an automation API key.', response.status);
        return jsonResponse(request, { error: 'The API key could not be created.' }, 503);
      }
      const [key] = await response.json();
      return jsonResponse(request, { key, secret }, 201);
    }

    if (body.action === 'revoke-api-key') {
      const id = text(body.id, 36);
      if (!/^[0-9a-f-]{36}$/i.test(id)) return jsonResponse(request, { error: 'A valid key ID is required.' }, 400);
      const response = await serviceRequest(
        `/rest/v1/automation_api_keys?id=eq.${encodeURIComponent(id)}&revoked_at=is.null`,
        {
          method: 'PATCH',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify({ revoked_at: new Date().toISOString() }),
        },
      );
      if (!response.ok) {
        console.error('Could not revoke an automation API key.', response.status);
        return jsonResponse(request, { error: 'The API key could not be revoked.' }, 503);
      }
      const changed = await response.json();
      if (!Array.isArray(changed) || changed.length === 0) {
        return jsonResponse(request, { error: 'The API key was not found or is already revoked.' }, 404);
      }
      return jsonResponse(request, { revoked: true });
    }

    return jsonResponse(request, { error: 'Unknown admin action.' }, 400);
  } catch (error) {
    console.error('Admin API request failed.', error);
    return jsonResponse(request, { error: 'The admin request could not be completed.' }, 500);
  }
});
