import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseSong } from './parser.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const app = express();

const PORT = Number(process.env.PORT) || 8080;
const ALLOWLIST = (process.env.UPSTREAM_ALLOWLIST || 'kg.qq.com,node.kg.qq.com')
  .split(',')
  .map((host) => host.trim().toLowerCase())
  .filter(Boolean);

app.disable('x-powered-by');

// 保持与旧版 kgDownload.php 相同的响应外壳，前端只认 code / msg / data
const reply = (res, code, msg, data = null) => res.json({ code, msg, data });

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, uptime: Math.round(process.uptime()) });
});

app.get('/api/song', async (req, res) => {
  const raw = typeof req.query.music_url === 'string' ? req.query.music_url.trim() : '';
  if (!raw) return reply(res, 202, null);

  let target;
  try {
    target = new URL(raw);
  } catch {
    return reply(res, 201, '请输入正确的歌曲地址');
  }

  if (target.protocol !== 'http:' && target.protocol !== 'https:') {
    return reply(res, 201, '请输入正确的歌曲地址');
  }

  // 旧版把任意 URL 直接交给 cURL，这里限制域名，避免接口被当成内网探针
  if (!ALLOWLIST.includes(target.hostname.toLowerCase())) {
    return reply(res, 201, '仅支持全民K歌（kg.qq.com / node.kg.qq.com）的链接');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);

  let html;
  try {
    const upstream = await fetch(target, {
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'user-agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
        accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'accept-language': 'zh-CN,zh;q=0.9',
        referer: 'https://node.kg.qq.com/',
      },
    });

    if (!upstream.ok) {
      return reply(res, 201, '歌曲页面暂时无法访问，请稍后重试');
    }
    html = await upstream.text();
  } catch (error) {
    const message = error?.name === 'AbortError'
      ? '上游响应超时，请稍后重试'
      : '请输入正确的歌曲地址';
    return reply(res, 201, message);
  } finally {
    clearTimeout(timer);
  }

  const song = parseSong(html);
  if (!song) {
    return reply(res, 201, '没有找到歌曲信息，请确认作品未被删除');
  }
  if (!song.name || !song.singer || !song.url) {
    return reply(res, 201, '歌曲信息获取不完全！作品可能已被原作者删除');
  }

  return reply(res, 200, '获取歌曲信息成功', song);
});

const dist = path.resolve(here, '../dist');
app.use(express.static(dist));
app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));

app.listen(PORT, '0.0.0.0', () => {
  console.log(`kgdownload api + web listening on 0.0.0.0:${PORT}`);
});
