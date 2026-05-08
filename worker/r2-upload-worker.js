const corsHeaders = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, PUT, DELETE, OPTIONS',
  'access-control-allow-headers': 'content-type, x-file-name',
}

function response(body, init = {}) {
  return new Response(body, {
    ...init,
    headers: {
      ...corsHeaders,
      ...(init.headers || {}),
    },
  })
}

function getFileKey(request) {
  const url = new URL(request.url)
  const match = url.pathname.match(/^\/files\/([^/]+)$/)
  return match ? decodeURIComponent(match[1]) : null
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return response(null, { status: 204 })
    }

    const key = getFileKey(request)
    if (!key) {
      return response('Not found', { status: 404 })
    }

    if (request.method === 'PUT') {
      const contentType = request.headers.get('content-type') || 'application/octet-stream'
      const fileName = decodeURIComponent(request.headers.get('x-file-name') || key)
      await env.BIRTHDAY_UPLOADS.put(key, request.body, {
        httpMetadata: { contentType },
        customMetadata: { fileName },
      })
      return response(JSON.stringify({ ok: true, key }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      })
    }

    if (request.method === 'GET') {
      const object = await env.BIRTHDAY_UPLOADS.get(key)
      if (!object) return response('Not found', { status: 404 })
      return response(object.body, {
        status: 200,
        headers: {
          'content-type': object.httpMetadata?.contentType || 'application/octet-stream',
          'cache-control': 'private, max-age=3600',
        },
      })
    }

    if (request.method === 'DELETE') {
      await env.BIRTHDAY_UPLOADS.delete(key)
      return response(JSON.stringify({ ok: true, key }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      })
    }

    return response('Method not allowed', { status: 405 })
  },
}
