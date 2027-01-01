// Preview canvases own the encoded matrix. Releasing a preview releases the cache.
const grids = new WeakMap();
function encode(url) {
  if (typeof url !== 'string' || !url) throw new TypeError('Missing QR link');
  const bytes = new TextEncoder().encode(url);
  if (bytes.length > 2953) throw new RangeError('QR link too long');
  // Prefer high error correction for decorated posters, reducing it only for very long links.
  const level = bytes.length <= 1273 ? 'H' : bytes.length <= 1663 ? 'Q' : bytes.length <= 2331 ? 'M' : 'L';
  const code = window.qrcode(0, level);
  code.addData(String.fromCharCode(...bytes), 'Byte');
  code.make();
  return code;
}

// The export context is in physical pixels. Never resize the preview raster on export.
export function drawCode(ctx, preview, url, left, top, size) {
  let grid = grids.get(preview);
  if (!grid || grid.url !== url) {
    grid = {url, code: encode(url)};
    // A different export target must never relabel a previous preview.
    if (ctx.canvas === preview) grids.set(preview, grid);
  }
  const {code} = grid;
  const count = code.getModuleCount();
  const unit = Math.floor(size / (count + 8));
  if (unit < 1) throw new RangeError('QR area too small');
  const start = Math.floor((size - count * unit) / 2);
  ctx.fillStyle = '#fff';
  ctx.fillRect(left, top, size, size);
  ctx.fillStyle = '#0b1024';
  for (let y = 0; y < count; y++) {
    for (let x = 0; x < count; x++) {
      if (code.isDark(y, x)) ctx.fillRect(left + start + x * unit, top + start + y * unit, unit, unit);
    }
  }
}

export function makeCode(url, previous) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1200;
  const cached = grids.get(previous);
  if (cached && cached.url === url) grids.set(canvas, cached);
  drawCode(canvas.getContext('2d'), canvas, url, 0, 0, canvas.width);
  return canvas;
}

// Inspect the composited pixels. No user content is sent to a QR service.
export async function checkCode(canvas, url, rect) {
  const { x, y, size } = rect || { x: 0, y: 0, size: Math.min(canvas.width, canvas.height) };
  if (![x, y, size].every(Number.isFinite) || size < 21 || x < 0 || y < 0 ||
      x + size > canvas.width + 0.5 || y + size > canvas.height + 0.5) return false;
  const { default: decode } = await import('./jsqr.js');
  if (typeof decode !== 'function') throw new Error('QR decoder unavailable');
  const sample = document.createElement('canvas');
  // The first pass includes a sliver of the actual background. On a busy poster, retry
  // just the QR square at a different scale to avoid moiré and reduce peak memory use.
  const pad = Math.max(0, Math.min(size * 0.025, x, y, canvas.width - x - size, canvas.height - y - size));
  const native = Math.min(832, Math.max(256, Math.round((size + 2 * pad) / 8) * 8));
  try {
    for (const [side, margin, smooth] of [[native, pad], [640, 0], [896, 0], [1120, 0, true]]) {
      sample.width = sample.height = side;
      const ctx = sample.getContext('2d', {willReadFrequently: true});
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, side, side);
      ctx.imageSmoothingEnabled = smooth || side < size;
      ctx.drawImage(canvas, x - margin, y - margin, size + 2 * margin, size + 2 * margin, 0, 0, side, side);
      const pixels = ctx.getImageData(0, 0, side, side).data;
      const result = decode(pixels, side, side, {inversionAttempts: 'dontInvert'});
      if (result) return result.data === url;
    }
    return false;
  } finally {
    sample.width = sample.height = 1;
  }
}


// Verify the actual bytes handed to Save/Share, including the full URL fragment.
// A failure never yields a file. Each invocation owns its bitmap and its target.
async function readPNG(blob) {
  if (typeof createImageBitmap === 'function') {
    try { return await createImageBitmap(blob); } catch { /* fall through for mobile WebViews */ }
  }
  const image = new Image(), src = URL.createObjectURL(blob);
  try {
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = () => reject(Error('Could not read QR image'));
      image.src = src;
    });
    return image;
  } finally { URL.revokeObjectURL(src); }
}

export async function verifiedPNG(canvas, url, rect, {current = () => true, photos = false} = {}) {
  const guard = () => { if (!current(url)) throw new DOMException('Share target changed', 'AbortError'); };
  guard();
  const width = canvas.width, height = canvas.height;
  const area = rect ? {...rect} : undefined;
  const blob = await new Promise((resolve, reject) => canvas.toBlob(
    value => value?.size && value.type === 'image/png' ? resolve(value) : reject(Error('PNG unavailable')), 'image/png'));
  guard();
  const image = await readPNG(blob);
  try {
    guard();
    if (image.width !== width || image.height !== height || !(await checkCode(image, url, area))) {
      throw Object.assign(Error('QR target mismatch'), {name:'QRTargetError'});
    }
    guard();
    if (photos && area) {
      // An uploaded photo can contain an older QR. Inspect the rest of the artwork too.
      const {default:decode} = await import('./jsqr.js');
      const sample = document.createElement('canvas'), scale = Math.min(1, 1040 / width);
      const w = sample.width = Math.round(width * scale), h = sample.height = Math.round(height * scale);
      try {
        const c = sample.getContext('2d', {willReadFrequently:true});
        c.drawImage(image,0,0,w,h);
        c.fillStyle='#fff';c.fillRect(area.x*scale,area.y*scale,area.size*scale,area.size*scale);
        const other = decode(c.getImageData(0,0,w,h).data,w,h);
        if (other && other.data !== url) throw Object.assign(Error('Multiple QR destinations'), {name:'QRConflictError'});
      } finally { sample.width = sample.height = 1; }
    }
    guard();
    return blob;
  } finally { image.close?.(); }
}
