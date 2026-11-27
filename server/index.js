import express from 'express';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';
import { isAllowedHost, parseSong, safeFilename } from './parser.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const app = express();

const PORT = Number(process.env.PORT) || 8080;
const ALLOWLIST = (
  process.env.UPSTREAM_ALLOWLIST || 'kg.qq.com,kg2.qq.com,node.kg.qq.com'
)
  .split(',')
  .map((host) => host.trim().toLowerCase())
  .filter(Boolean);

const UPSTREAM_HEADERS = {
  'user-agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
  accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'accept-language': 'zh-CN,zh;q=0.9',
  referer: 'https://node.kg.qq.com/',
};

// 手动跟随重定向，保证每一跳都在白名单内（kg2.qq.com -> kg.qq.com 就走这里）
async function fetchUpstream(startUrl, signal) {
  let current = startUrl;

  for (let hop = 0; hop <= 3; hop += 1) {
    if (!isAllowedHost(current.hostname, ALLOWLIST)) {
      throw Object.assign(new Error('重定向目标不在允许的域名内'), { safe: true });
    }

    const response = await fetch(current, {
      redirect: 'manual',
      signal,
      headers: UPSTREAM_HEADERS,
    });

    const location = response.headers.get('location');
    if (response.status >= 300 && response.status < 400 && location) {
      current = new URL(location, current);
      continue;
    }

    return response;
  }

  throw Object.assign(new Error('上游重定向次数过多'), { safe: true });
}

// 两个接口共用：作品链接 -> 歌曲信息
async function resolveSong(raw, signal) {
  let target;
  try {
    target = new URL(raw);
  } catch {
    return { message: '请输入正确的歌曲地址' };
  }

  if (target.protocol !== 'http:' && target.protocol !== 'https:') {
    return { message: '请输入正确的歌曲地址' };
  }

  if (!isAllowedHost(target.hostname, ALLOWLIST)) {
    return { message: '仅支持全民K歌（kg.qq.com / kg2.qq.com / node.kg.qq.com）的链接' };
  }

  let html;
  try {
    const upstream = await fetchUpstream(target, signal);
    if (!upstream.ok) {
      return { message: '歌曲页面暂时无法访问，请稍后重试' };
    }
    html = await upstream.text();
  } catch (error) {
    return {
      message: error?.safe
        ? error.message
        : error?.name === 'AbortError'
          ? '上游响应超时，请稍后重试'
          : '请输入正确的歌曲地址',
    };
  }

  const song = parseSong(html);
  if (!song) {
    return { message: '没有找到歌曲信息，请确认作品未被删除' };
  }
  if (!song.name || !song.singer || !song.url) {
    return { message: '歌曲信息获取不完全！作品可能已被原作者删除' };
  }

  return { song };
}

app.disable('x-powered-by');

// 保持与旧版 kgDownload.php 相同的响应外壳，前端只认 code / msg / data
const reply = (res, code, msg, data = null) => res.json({ code, msg, data });

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, uptime: Math.round(process.uptime()) });
});

app.get('/api/song', async (req, res) => {
  const raw = typeof req.query.music_url === 'string' ? req.query.music_url.trim() : '';
  if (!raw) return reply(res, 202, null);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);

  try {
    const { song, message } = await resolveSong(raw, controller.signal);
    if (!song) return reply(res, 201, message);
    return reply(res, 200, '获取歌曲信息成功', song);
  } finally {
    clearTimeout(timer);
  }
});

// 同源流式下载：浏览器拿不到跨域音频的 Content-Disposition，只能由服务端转发
app.get('/api/download', async (req, res) => {
  const raw = typeof req.query.music_url === 'string' ? req.query.music_url.trim() : '';
  if (!raw) return reply(res, 202, '缺少作品链接');

  const format = req.query.format === 'mp3' ? 'mp3' : 'm4a';

  const parseController = new AbortController();
  const parseTimer = setTimeout(() => parseController.abort(), 15000);

  let song;
  let message;
  try {
    ({ song, message } = await resolveSong(raw, parseController.signal));
  } finally {
    clearTimeout(parseTimer);
  }

  if (!song) return reply(res, 201, message);

  // 音频地址来自服务端解析结果，仍要限制在全民K歌域名内
  let audioUrl;
  try {
    audioUrl = new URL(song.url);
  } catch {
    return reply(res, 201, '音频地址无效');
  }

  const host = audioUrl.hostname.toLowerCase();
  if (
    (audioUrl.protocol !== 'http:' && audioUrl.protocol !== 'https:') ||
    (host !== 'kg.qq.com' && !host.endsWith('.kg.qq.com'))
  ) {
    return reply(res, 201, '音频地址不受支持');
  }

  const audioController = new AbortController();
  const audioTimer = setTimeout(() => audioController.abort(), 120000);

  let audio;
  try {
    audio = await fetch(audioUrl, {
      redirect: 'follow',
      signal: audioController.signal,
      headers: {
        'user-agent': UPSTREAM_HEADERS['user-agent'],
        referer: 'https://node.kg.qq.com/',
      },
    });
    if (!audio.ok || !audio.body) throw new Error('audio unavailable');
  } catch {
    clearTimeout(audioTimer);
    return reply(res, 201, '音频暂时无法下载，请稍后重试');
  }

  const filename = `${safeFilename(song.name)}.${format}`;
  res.status(200);
  res.setHeader(
    'Content-Type',
    format === 'mp3' ? 'audio/mpeg' : audio.headers.get('content-type') || 'audio/mpeg',
  );
  if (format === 'm4a') {
    const length = audio.headers.get('content-length');
    if (length) res.setHeader('Content-Length', length);
  }
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="audio.${format}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
  );
  res.setHeader('Cache-Control', 'no-store');

  const source = Readable.fromWeb(audio.body);
  const fail = (message) => {
    clearTimeout(audioTimer);
    if (!res.headersSent) {
      res.status(400);
      reply(res, 201, message);
    } else {
      res.destroy();
    }
  };

  if (format === 'mp3') {
    // 上游只给 m4a，用 ffmpeg 把音频流实时转成真正的 MP3，不落地临时文件
    const ffmpeg = spawn('ffmpeg', [
      '-hide_banner',
      '-loglevel',
      'error',
      '-i',
      'pipe:0',
      '-map',
      '0:a:0',
      '-vn',
      '-codec:a',
      'libmp3lame',
      '-q:a',
      '2',
      '-f',
      'mp3',
      'pipe:1',
    ]);

    ffmpeg.on('error', () => fail('转码服务不可用'));
    ffmpeg.on('close', (code) => {
      clearTimeout(audioTimer);
      if (code !== 0 && !res.headersSent) {
        res.status(400);
        reply(res, 201, '音频转码失败');
      }
    });
    source.on('error', () => {
      ffmpeg.stdin.destroy();
      fail('音频读取失败');
    });
    res.on('close', () => {
      audioController.abort();
      ffmpeg.kill();
      clearTimeout(audioTimer);
    });

    source.pipe(ffmpeg.stdin);
    ffmpeg.stdout.pipe(res);
  } else {
    source.on('end', () => clearTimeout(audioTimer));
    source.on('error', () => fail('音频读取失败'));
    res.on('close', () => {
      audioController.abort();
      clearTimeout(audioTimer);
    });
    source.pipe(res);
  }
});

const dist = path.resolve(here, '../dist');
app.use(express.static(dist));
app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));

app.listen(PORT, '0.0.0.0', () => {
  console.log(`kgdownload api + web listening on 0.0.0.0:${PORT}`);
});
