# 星河来信 · For You

星光圣诞祝福站静态整站备份。

## 本地预览

页面使用 ES 模块、Worker、WASM 与 Range 请求，不能直接双击 index.html（file:// 打不开），需起本地静态服务：

```bash
python3 -m http.server 5223
# 浏览器打开 http://127.0.0.1:5223/
```

## 目录说明

- index.html 入口；app.js / letter.js / studio.js / qr.js 等业务逻辑
- original*.mp4 / film*.mp4 播放与合成素材（1080p/720p/lite 多档）
- encoder.bin + ffmpeg-core.js 本地 WASM 视频编码器（缺失则无法下载视频）
- fonts/pieces/* 片尾手写字体分片
- frame-*.webp / poster.jpg / galaxy.jpg 海报模板与主视觉素材

本仓库为整站文件备份，素材版权归原作者，仅供个人自用。
