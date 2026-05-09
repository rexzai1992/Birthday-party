const corsHeaders = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, PUT, DELETE, OPTIONS',
  'access-control-allow-headers': 'content-type, x-file-name',
}

const MB = 1024 * 1024
const IMAGE_LIMIT = 10 * MB
const VIDEO_LIMIT = 100 * MB
const AUDIO_LIMIT = 20 * MB
const acceptedImages = new Set(['image/jpeg', 'image/png', 'image/webp'])
const acceptedVideos = new Set(['video/mp4', 'video/quicktime', 'video/webm'])
const acceptedAudio = new Set(['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/webm', 'audio/mp4', 'audio/x-m4a'])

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
      const contentLength = Number(request.headers.get('content-length') || 0)
      const isImage = acceptedImages.has(contentType)
      const isVideo = acceptedVideos.has(contentType)
      const isAudio = acceptedAudio.has(contentType)
      const maxSize = isImage ? IMAGE_LIMIT : isVideo ? VIDEO_LIMIT : isAudio ? AUDIO_LIMIT : 0

      if (!maxSize) {
        return response('Unsupported file type', { status: 415 })
      }

      if (contentLength > maxSize) {
        return response('File is too large', { status: 413 })
      }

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
