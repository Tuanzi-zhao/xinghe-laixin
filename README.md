# 星河来信 · For You

星光圣诞祝福站静态整站备份：写信 → 生成带片尾手写文字的专属影片 → 六款模板二维码海报。

## 本地预览

页面使用 ES 模块、Worker、WASM 与 Range 请求，**不能直接双击 `index.html`（file:// 打不开）**，需起本地静态服务：

```bash
# 任选其一，在本目录下执行
python3 -m http.server 5223
# 然后浏览器打开 http://127.0.0.1:5223/
```

## 目录说明

- `index.html` 入口页；`app.js` / `letter.js` / `studio.js` / `qr.js` 等为业务逻辑
- `original*.mp4` / `film*.mp4` 播放与合成素材（1080p / 720p / lite 多档）
- `encoder.bin` + `ffmpeg-core.js` 本地 WASM 视频编码器（片尾文字合成用，缺失则无法下载视频）
- `fonts/pieces/*` 片尾手写字体分片
- `frame-*.webp` / `poster.jpg` / `galaxy.jpg` 海报模板与主视觉素材

## 备注

- 本仓库为整站文件备份，素材版权归原作者所有，仅供个人自用。
- 制作记录只保存在本机浏览器，不上传服务器。
