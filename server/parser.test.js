import test from 'node:test';
import assert from 'node:assert/strict';
import { extractJsonObject, isAllowedHost, parseSong, safeFilename } from './parser.js';

const wrap = (payload) => `<script>window.__DATA__ = ${payload};</script>`;

test('解析服务端注入的标准歌曲数据', () => {
  const html = wrap(JSON.stringify({
    detail: {
      song_name: '晴天',
      nick: '小张',
      playurl: 'https://example.com/song.mp3',
      playurl_video: '',
      fb_cover: '//example.com/cover.jpg',
    },
  }));

  assert.deepEqual(parseSong(html), {
    name: '晴天',
    singer: '小张',
    url: 'https://example.com/song.mp3',
    cover: '//example.com/cover.jpg',
  });
});

test('字符串里的花括号不会提前结束解析', () => {
  const html = wrap(JSON.stringify({
    detail: {
      song_name: '词 { 括号 } 测试',
      nick: '歌手',
      playurl: 'https://example.com/a.mp3',
      fb_cover: '//example.com/c.jpg',
    },
  }));

  assert.equal(parseSong(html).name, '词 { 括号 } 测试');
});

test('playurl 为空时回退到 playurl_video', () => {
  const html = wrap(JSON.stringify({
    detail: {
      song_name: '作品',
      nick: '歌手',
      playurl: '',
      playurl_video: 'https://example.com/video.mp4',
      fb_cover: '//example.com/c.jpg',
    },
  }));

  assert.equal(parseSong(html).url, 'https://example.com/video.mp4');
});

test('页面缺少 __DATA__ 或 detail 时返回 null', () => {
  assert.equal(parseSong('<html>页面改版了</html>'), null);
  assert.equal(parseSong(wrap('{"lang":"zh"}')), null);
  assert.equal(extractJsonObject('window.__DATA__ = {broken'), null);
});

test('域名白名单包含 kg2.qq.com，且跳转目标也按白名单校验', () => {
  const allowlist = ['kg.qq.com', 'kg2.qq.com', 'node.kg.qq.com'];

  assert.equal(isAllowedHost('kg2.qq.com', allowlist), true);
  assert.equal(isAllowedHost('KG2.QQ.COM', allowlist), true);
  assert.equal(isAllowedHost('kg2.qq.com.evil.com', allowlist), false);
  assert.equal(isAllowedHost('127.0.0.1', allowlist), false);
});

test('下载文件名清理非法字符并限制长度', () => {
  assert.equal(safeFilename('等你下课 (with 杨瑞代)'), '等你下课 (with 杨瑞代)');
  assert.equal(safeFilename('a/b:c*d?e"f<g>h|i'), 'a_b_c_d_e_f_g_h_i');
  assert.equal(safeFilename('   '), 'audio');
  assert.equal(safeFilename('x'.repeat(200)).length, 80);
});
