/**
 * 从全民K歌页面里提取 window.__DATA__ 并读出歌曲信息。
 * 用「花括号配平」代替原来贪婪的正则，避免 JSON 里出现 } 时被截断或多吞内容。
 */

const MARKER = 'window.__DATA__';

export function extractJsonObject(source) {
  if (typeof source !== 'string') return null;

  const markerAt = source.indexOf(MARKER);
  if (markerAt < 0) return null;

  const openAt = source.indexOf('{', markerAt + MARKER.length);
  if (openAt < 0) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = openAt; i < source.length; i += 1) {
    const char = source[i];

    if (inString) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === '"') inString = false;
      continue;
    }

    if (char === '"') inString = true;
    else if (char === '{') depth += 1;
    else if (char === '}') {
      depth -= 1;
      if (depth === 0) return source.slice(openAt, i + 1);
    }
  }

  return null;
}

function asText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

export function isAllowedHost(hostname, allowlist) {
  const host = String(hostname || '').toLowerCase();
  return allowlist.some((allowed) => allowed.trim().toLowerCase() === host);
}

export function safeFilename(name) {
  const cleaned = String(name || '')
    .replace(/[\/\\:*?"<>|\u0000-\u001f]/g, '_')
    .trim()
    .slice(0, 80);
  return cleaned || 'audio';
}

export function parseSong(html) {
  const raw = extractJsonObject(html);
  if (!raw) return null;

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    return null;
  }

  const detail = payload?.detail;
  if (!detail || typeof detail !== 'object') return null;

  return {
    name: asText(detail.song_name),
    singer: asText(detail.nick),
    url: asText(detail.playurl) || asText(detail.playurl_video),
    cover: asText(detail.fb_cover) || asText(detail.cover),
  };
}
