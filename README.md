# kgdownload（声集）

全民K歌作品音频解析。React 19 + Vite + Tailwind CSS 前端，Node.js + Express API，**不再依赖 PHP**。

## 运行

```bash
docker compose up -d --build
# 打开 http://localhost:8080/
docker compose logs -f web
docker compose down
```

依赖全部由容器提供，宿主机不需要安装 Node.js 或 npm。

## 本地开发（需要 Node.js 22+）

```bash
npm install
npm test          # 解析逻辑单元测试
npm run dev       # http://localhost:5173，/api 自动代理到 8080
npm run build && npm start
```

## 接口

`GET /api/song?music_url=...` 返回 `{ code, msg, data }`，`data` 含 `name / singer / url / cover`。
只允许 `kg.qq.com`、`kg2.qq.com`、`node.kg.qq.com` 域名，`kg2.qq.com` 的 302 跳转目标同样按白名单校验；可用 `UPSTREAM_ALLOWLIST` 环境变量覆盖。

结果面板可直接在页面内播放/暂停、拖动进度；点唱片中央或进度条旁的小按钮都能切换播放。解析成功的作品会保存在浏览器 localStorage（最多 20 条），可在「最近解析」里恢复或清空。

下载：`GET /api/download?music_url=...&format=m4a|mp3` 由服务端返回 `Content-Disposition: attachment`，文件名取歌名，浏览器点击即保存。`m4a` 直接转发上游音频，`mp3` 由服务端用 ffmpeg 实时转码成真正的 MP3。

本站不托管任何歌曲，音频所有权归原作者所有。

License
------------
`kgdownload` is licensed under [The MIT License (MIT)](LICENSE).
