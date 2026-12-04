const allowedOriginPattern =
  /^https?:\/\/(?:localhost(?::\d+)?|127\.0\.0\.1(?::\d+)?|[a-z0-9-]+\.(?:web\.app|firebaseapp\.com)|(?:www\.)?ignous\.in)$/i;

export function corsHeaders(request: Request): Record<string, string> {
  const origin = request.headers.get('Origin') ?? '';
  if (origin && !allowedOriginPattern.test(origin)) {
    return { 'Vary': 'Origin' };
  }
  return {
    'Access-Control-Allow-Origin': origin || 'https://ignous.in',
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-api-key',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Content-Type': 'application/json; charset=utf-8',
    'Vary': 'Origin',
  };
}

export function jsonResponse(
  request: Request,
  body: unknown,
  status = 200,
): Response {
  const headers = corsHeaders(request);
  if (!headers['Access-Control-Allow-Origin']) {
    return new Response(JSON.stringify({ error: 'Origin is not allowed.' }), {
      status: 403,
      headers,
    });
  }
  return new Response(JSON.stringify(body), { status, headers });
}

export function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get('Origin');
  return !origin || allowedOriginPattern.test(origin);
}
