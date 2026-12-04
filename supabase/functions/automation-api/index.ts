import { isAllowedOrigin, jsonResponse } from '../_shared/http.ts';

const supabaseUrl = Deno.env.get('SUPABASE_URL')?.replace(/\/$/, '');
const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
const maxRows = 10_000;
type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function text(value: unknown, maxLength: number, fallback = ''): string {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : fallback;
}

function adminHeaders(extra: Record<string, string> = {}): Headers {
  if (!serviceRoleKey) throw new Error('SUPABASE_SERVICE_ROLE_KEY is not configured.');
  const headers = new Headers({
    apikey: serviceRoleKey,
    Authorization: `Bearer ${serviceRoleKey}`,
    'Content-Type': 'application/json',
  });
  Object.entries(extra).forEach(([key, value]) => headers.set(key, value));
  return headers;
}

async function rest(path: string, init: RequestInit = {}): Promise<Response> {
  if (!supabaseUrl) throw new Error('SUPABASE_URL is not configured.');
  return await fetch(`${supabaseUrl}${path}`, {
    ...init,
    headers: adminHeaders(Object.fromEntries(new Headers(init.headers).entries())),
  });
}

async function readRows(kind: string): Promise<JsonRecord[]> {
  const rows: JsonRecord[] = [];
  for (let offset = 0; offset < maxRows; offset += 1000) {
    const query = new URLSearchParams({
      select: 'content_key,payload',
      kind: `eq.${kind}`,
      order: 'content_key.asc',
      limit: '1000',
      offset: String(offset),
    });
    const response = await rest(`/rest/v1/site_content?${query}`);
    if (!response.ok) throw new Error(`Could not read ${kind} content (${response.status}).`);
    const page: unknown = await response.json();
    if (!Array.isArray(page)) throw new Error(`Invalid ${kind} content response.`);
    rows.push(...page.filter(isRecord));
    if (page.length < 1000) return rows;
  }
  throw new Error(`${kind} has more than ${maxRows} records; narrow the query before reading.`);
}

async function reserveIds(count: number): Promise<number[]> {
  const response = await rest('/rest/v1/rpc/reserve_site_assignment_ids', {
    method: 'POST',
    body: JSON.stringify({ p_count: count }),
  });
  if (!response.ok) throw new Error(`Could not allocate assignment IDs (${response.status}).`);
  const result: unknown = await response.json();
  if (!Array.isArray(result)) throw new Error('Assignment ID reservation returned invalid data.');
  return result.map((row) => {
    if (!isRecord(row)) {
      throw new Error('Assignment ID reservation returned an invalid ID.');
    }
    const id = Number(row.assignment_id);
    if (!Number.isSafeInteger(id) || id < 1) throw new Error('Assignment ID reservation returned an invalid ID.');
    return id;
  });
}

function assignmentPayload(entry: JsonRecord, id: number): JsonRecord | null {
  const subjectCode = text(entry.subject_code, 40).toUpperCase();
  const programme = text(entry.programme, 255, 'BAG').toUpperCase();
  const url = text(entry.url, 2000);
  if (!/^[A-Z0-9_-]+$/.test(subjectCode) || !/^https?:\/\//i.test(url)) return null;
  return {
    id,
    sr_no: text(entry.sr_no, 32, String(id)),
    programme,
    programmes_list: programme.split(',').map((item) => item.trim()).filter(Boolean),
    subject_code: subjectCode,
    subject_name: text(entry.subject_name, 255, `IGNOU ${subjectCode} Course`),
    medium: text(entry.medium, 64, 'English'),
    valid_for_session: text(entry.valid_for_session, 128, 'July 2026, January 2027'),
    max_marks: text(entry.max_marks, 32, '100.0'),
    weightage: text(entry.weightage, 32, '30.0'),
    due_date_june: text(entry.due_date_june, 64),
    due_date_dec: text(entry.due_date_dec, 64),
    last_modified: new Date().toLocaleDateString('en-GB'),
    url,
    category: text(entry.category, 64, 'Assignments'),
    is_paid_solved_in_app: entry.is_paid_solved_in_app !== false,
    youtube_url: text(entry.youtube_url, 500),
  };
}

async function insertContent(items: JsonRecord[]): Promise<void> {
  const response = await rest('/rest/v1/site_content?on_conflict=kind%2Ccontent_key', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify(items),
  });
  if (!response.ok) throw new Error(`Could not save content (${response.status}).`);
}

function slugify(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 120);
}

async function countKind(kind: string): Promise<number> {
  const query = new URLSearchParams({ select: 'content_key', kind: `eq.${kind}`, limit: '1' });
  const response = await rest(`/rest/v1/site_content?${query}`, {
    headers: { Prefer: 'count=exact' },
  });
  if (!response.ok) throw new Error(`Could not count ${kind} (${response.status}).`);
  const contentRange = response.headers.get('Content-Range') ?? '';
  const total = contentRange.split('/').at(-1);
  if (!total || total === '*') throw new Error(`Could not read the ${kind} count.`);
  return Number(total);
}

async function handleGet(request: Request, endpoint: string): Promise<Response> {
  const url = new URL(request.url);
  if (endpoint === 'stats') {
    const [assignments, subjects, programmes, posts, notifications] = await Promise.all([
      countKind('assignments'),
      countKind('subjects'),
      countKind('programmes'),
      countKind('posts'),
      countKind('notifications'),
    ]);
    return jsonResponse(request, {
      status: 'success',
      site: 'IGNOUS (ignous.in)',
      counts: {
        assignments,
        pyq_and_subject_blogs: subjects,
        programmes,
        posts_and_pages: posts,
        notifications,
      },
      endpoints: [
        'GET /functions/v1/automation-api?endpoint=materials&q=MCS-201&programme=BCA_NEW',
        'POST /functions/v1/automation-api?endpoint=materials (X-API-Key required)',
        'GET /functions/v1/automation-api?endpoint=posts&category=PYQ',
        'POST /functions/v1/automation-api?endpoint=posts (X-API-Key required)',
        'GET /functions/v1/automation-api?endpoint=notifications',
        'POST /functions/v1/automation-api?endpoint=notifications (X-API-Key required)',
        'GET /functions/v1/automation-api?endpoint=official_links',
      ],
    });
  }

  if (['materials', 'subjects', 'assignments'].includes(endpoint)) {
    const page = Math.max(1, Number(url.searchParams.get('page') || 1));
    const perPage = Math.min(100, Math.max(1, Number(url.searchParams.get('per_page') || 25)));
    const query = (url.searchParams.get('q') || '').trim().toUpperCase();
    const programme = (url.searchParams.get('programme') || '').trim().toUpperCase();
    const medium = (url.searchParams.get('medium') || '').trim().toLowerCase();
    const session = (url.searchParams.get('session') || '').trim().toLowerCase();
    const records = await readRows('assignments');
    const matching = records.map((row) => row.payload).filter((payload): payload is JsonRecord => isRecord(payload))
      .filter((payload) => {
        const programmes = Array.isArray(payload.programmes_list) ? payload.programmes_list : [];
        const haystack = `${payload.subject_code || ''} ${payload.subject_name || ''} ${payload.programme || ''}`.toUpperCase();
        return (!query || haystack.includes(query))
          && (!programme || programmes.some((item) => String(item).toUpperCase() === programme) || String(payload.programme || '').toUpperCase().includes(programme))
          && (!medium || String(payload.medium || '').toLowerCase().includes(medium))
          && (!session || String(payload.valid_for_session || '').toLowerCase().includes(session));
      });
    const start = (page - 1) * perPage;
    return jsonResponse(request, {
      status: 'success',
      data: matching.slice(start, start + perPage),
      page,
      per_page: perPage,
      total: matching.length,
    });
  }

  if (['posts', 'blogs'].includes(endpoint)) {
    const category = (url.searchParams.get('category') || '').trim().toLowerCase();
    const type = (url.searchParams.get('type') || 'post').trim().toLowerCase();
    const limit = Math.min(100, Math.max(1, Number(url.searchParams.get('limit') || 20)));
    const posts = (await readRows('posts'))
      .map((row) => row.payload)
      .filter((payload): payload is JsonRecord => isRecord(payload))
      .filter((payload) =>
        (payload.status === undefined || payload.status === 'published')
        && (!category || String(payload.category || '').toLowerCase() === category)
        && (!type || String(payload.type || 'post').toLowerCase() === type))
      .slice(0, limit);
    return jsonResponse(request, { status: 'success', posts });
  }

  if (endpoint === 'notifications') {
    const notifications = (await readRows('notifications'))
      .map((row) => row.payload)
      .filter(isRecord);
    return jsonResponse(request, { status: 'success', notifications });
  }

  if (endpoint === 'official_links') {
    const officialLinks = (await readRows('official_links'))
      .map((row) => row.payload)
      .filter(isRecord);
    return jsonResponse(request, { status: 'success', official_links: officialLinks });
  }

  return jsonResponse(request, { status: 'error', message: `Unknown API endpoint: ${endpoint}` }, 404);
}

async function requireApiKey(request: Request): Promise<boolean> {
  const authorization = request.headers.get('Authorization') || '';
  const provided = request.headers.get('X-API-Key')
    || (authorization.match(/^Bearer\s+(.+)$/i)?.[1] ?? '');
  if (!provided || !supabaseUrl || !serviceRoleKey) return false;
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(provided)));
  const hash = Array.from(digest, (byte) => byte.toString(16).padStart(2, '0')).join('');
  const query = new URLSearchParams({
    select: 'id',
    secret_hash: `eq.${hash}`,
    revoked_at: 'is.null',
    limit: '1',
  });
  const response = await rest(`/rest/v1/automation_api_keys?${query}`);
  if (!response.ok) throw new Error(`Could not validate the automation key (${response.status}).`);
  const rows: unknown = await response.json();
  if (!Array.isArray(rows) || rows.length !== 1 || !isRecord(rows[0]) || typeof rows[0].id !== 'string') {
    return false;
  }
  const updated = await rest(`/rest/v1/automation_api_keys?id=eq.${encodeURIComponent(rows[0].id)}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({ last_used_at: new Date().toISOString() }),
  });
  if (!updated.ok) throw new Error(`Could not update automation key usage (${updated.status}).`);
  return true;
}

async function handlePost(request: Request, endpoint: string): Promise<Response> {
  if (!await requireApiKey(request)) {
    return jsonResponse(request, { status: 'error', message: 'Unauthorized: invalid or missing X-API-Key header.' }, 401);
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse(request, { status: 'error', message: 'Invalid request body.' }, 400);
  }
  if (!isRecord(body)) return jsonResponse(request, { status: 'error', message: 'Invalid request body.' }, 400);

  if (['materials', 'subjects', 'assignments'].includes(endpoint)) {
    const entries = Array.isArray(body.items) ? body.items : [body];
    if (entries.length < 1 || entries.length > 250 || !entries.every(isRecord)) {
      return jsonResponse(request, { status: 'error', message: 'Provide 1 to 250 material records per request.' }, 400);
    }
    const ids = await reserveIds(entries.length);
    if (ids.length !== entries.length) throw new Error('Could not reserve assignment IDs.');
    const items = entries.map((entry, index) => {
      const id = ids[index];
      const payload = assignmentPayload(entry, id);
      if (!payload) return null;
      return {
        kind: 'assignments',
        content_key: String(id).padStart(10, '0'),
        payload,
      };
    });
    if (items.some((item) => item === null)) {
      return jsonResponse(request, { status: 'error', message: 'Every material needs a valid subject_code and HTTP(S) URL.' }, 400);
    }
    await insertContent(items);
    return jsonResponse(request, {
      status: 'success',
      message: `Successfully automated posting of ${items.length} IGNOU subject material(s)!`,
      added_count: items.length,
    }, 201);
  }

  if (['posts', 'blogs'].includes(endpoint)) {
    const title = text(body.title, 255);
    if (!title) return jsonResponse(request, { status: 'error', message: 'Field "title" is required.' }, 400);
    const slug = slugify(text(body.slug, 120) || title);
    if (!slug) return jsonResponse(request, { status: 'error', message: 'A valid post slug is required.' }, 400);
    const existingQuery = new URLSearchParams({
      select: 'content_key',
      kind: 'eq.posts',
      content_key: `eq.${slug}`,
      limit: '1',
    });
    const existing = await rest(`/rest/v1/site_content?${existingQuery}`);
    if (!existing.ok) throw new Error(`Could not check post slug (${existing.status}).`);
    if ((await existing.json()).length > 0) {
      return jsonResponse(request, { status: 'error', message: 'That post slug already exists.' }, 409);
    }
    const post: JsonRecord = {
      id: Date.now(),
      title,
      slug,
      type: body.type === 'page' ? 'page' : 'post',
      category: text(body.category, 64, 'PYQ'),
      programme: text(body.programme, 64, 'ALL').toUpperCase(),
      subject_code: text(body.subject_code, 64, 'ALL').toUpperCase(),
      thumbnail: text(body.thumbnail, 2000),
      youtube_url: text(body.youtube_url, 500),
      excerpt: text(body.excerpt, 2000, title),
      meta_title: text(body.meta_title, 255, `${title} | IGNOUS`),
      meta_description: text(body.meta_description, 2000, text(body.excerpt, 2000, title)),
      keywords: text(body.keywords, 1000, 'IGNOU, IGNOUS, ignous.in'),
      status: body.status === 'draft' ? 'draft' : 'published',
      created_at: new Date().toISOString().slice(0, 10),
      updated_at: new Date().toISOString().slice(0, 10),
      views: 0,
      raw_html: text(body.raw_html, 1_000_000),
      blocks: Array.isArray(body.blocks) ? body.blocks : [],
    };
    await insertContent([{ kind: 'posts', content_key: slug, payload: post }]);
    return jsonResponse(request, {
      status: 'success',
      message: 'Automated SEO Post/Page created successfully!',
      post_url: `/blog/${encodeURIComponent(slug)}/`,
      post,
    }, 201);
  }

  if (endpoint === 'notifications') {
    const title = text(body.title, 255);
    if (!title) return jsonResponse(request, { status: 'error', message: 'Field "title" is required for notification.' }, 400);
    const slug = slugify(title);
    if (!slug) return jsonResponse(request, { status: 'error', message: 'A valid notification title is required.' }, 400);
    const id = Date.now();
    const notification: JsonRecord = {
      id,
      title,
      slug,
      category: text(body.category, 64, 'Exams'),
      badge: text(body.badge, 32, 'New'),
      date: text(body.date, 32, new Date().toISOString().slice(0, 10)),
      summary: text(body.summary, 5000, title),
      official_url: text(body.official_url, 2000, 'https://ignous.in/notifications/'),
      is_pinned: body.is_pinned === true,
    };
    await insertContent([{
      kind: 'notifications',
      content_key: `api-${id}-${crypto.randomUUID()}`,
      payload: notification,
    }]);
    return jsonResponse(request, {
      status: 'success',
      message: 'Automated IGNOU Notification posted successfully!',
      notification,
    }, 201);
  }

  return jsonResponse(request, { status: 'error', message: `Unknown API endpoint: ${endpoint}` }, 404);
}

Deno.serve(async (request: Request) => {
  if (request.method === 'OPTIONS') return jsonResponse(request, {});
  if (!isAllowedOrigin(request)) return jsonResponse(request, { status: 'error', message: 'Origin is not allowed.' }, 403);
  if (!supabaseUrl || !serviceRoleKey) {
    console.error('SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is not configured.');
    return jsonResponse(request, { status: 'error', message: 'Automation API is temporarily unavailable.' }, 503);
  }
  if (request.method !== 'GET' && request.method !== 'POST') {
    return jsonResponse(request, { status: 'error', message: 'Method not allowed.' }, 405);
  }
  const contentLength = Number(request.headers.get('Content-Length') ?? 0);
  if (contentLength > 2_000_000) {
    return jsonResponse(request, { status: 'error', message: 'The request is too large.' }, 413);
  }
  const url = new URL(request.url);
  const endpoint = (url.searchParams.get('endpoint') || url.pathname.split('/').filter(Boolean).at(-1) || 'stats')
    .toLowerCase();
  try {
    return request.method === 'GET'
      ? await handleGet(request, endpoint)
      : await handlePost(request, endpoint);
  } catch (error) {
    console.error('Automation API request failed.', error);
    return jsonResponse(request, { status: 'error', message: 'The automation request could not be completed.' }, 500);
  }
});
