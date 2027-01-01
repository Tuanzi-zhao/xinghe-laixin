// Public @ffmpeg/core 0.12.10 UMD, pinned to the decompressed local encoder.bin.
// The page and its projects never enter the request. assets.js shares each job
// and keeps the verified Blob in memory for other saves in the same tab.
const sources = [
  'https://registry.npmmirror.com/@ffmpeg/core/0.12.10/files/dist/umd/ffmpeg-core.wasm',
  'https://unpkg.com/@ffmpeg/core@0.12.10/dist/umd/ffmpeg-core.wasm'
];
const rawSize = 32232419, progressSize = 10184930;
const sha = '9f57947a5bd530d8f00c5b3f2cb2a3492faa7e5d823315342d6a8656d0a6b7b7';
const cacheKey = './encoder.bin?wasm=' + sha;
const cancelled = () => new DOMException('Encoder request cancelled', 'AbortError');
function guard(signal) { if (signal?.aborted) throw cancelled(); }

// Bound storage calls too. Some embedded browsers expose CacheStorage but can
// leave an open/match promise pending indefinitely in private browsing mode.
async function bounded(signal, totalMs, idleMs, task) {
  guard(signal);
  const ctl = new AbortController();
  let timer, idle, fail;
  const stop = new Promise((_, reject) => { fail = reject; });
  const abort = () => { fail(cancelled()); ctl.abort(); };
  const expire = () => { fail(Error('Encoder transfer timed out')); ctl.abort(); };
  function pulse() {
    clearTimeout(idle);
    if (idleMs && !ctl.signal.aborted) idle = setTimeout(expire, idleMs);
  }
  signal?.addEventListener('abort', abort, {once:true});
  timer = setTimeout(expire, totalMs);
  pulse();
  try {
    return await Promise.race([stop, task(ctl.signal, pulse)]);
  } finally {
    signal?.removeEventListener('abort', abort);
    clearTimeout(timer);
    clearTimeout(idle);
    ctl.abort();
  }
}

export async function cdnEngine(signal, onBytes = () => {}) {
  guard(signal);
  if (!globalThis.crypto?.subtle || typeof ReadableStream === 'undefined' ||
      typeof Response === 'undefined' || !('body' in Response.prototype)) {
    throw Error('Verified streaming is unavailable');
  }
  // The network delivers decoded chunks, while the export UI budgets the
  // compressed size. Keep the last byte pending until verification succeeds.
  let highest = 0, lastUpdate = 0, buffer, cache;
  function report(value) {
    if (value <= highest || signal?.aborted) return;
    // A compressed response can produce thousands of small decoded chunks.
    const now = Date.now();
    if (value < progressSize && highest && now - lastUpdate < 60) return;
    lastUpdate = now;
    highest = value;
    try { onBytes(value); } catch {}
  }
  async function verify(response, ctl, pulse, fromNetwork) {
    guard(ctl);
    if (response.status !== 200 || response.redirected ||
        !/^application\/wasm(?:\s*;|$)/i.test(response.headers.get('content-type') || '') ||
        response.headers.has('content-range') || !response.body?.getReader) {
      throw Error('Unexpected encoder response');
    }
    // Content-Length, if exposed, may count gzip or Brotli bytes. The decoded
    // stream has one exact length, enforced before every write into one buffer.
    const length = response.headers.get('content-length');
    if (length !== null && (!/^\d+$/.test(length) || +length <= 0 || +length > rawSize)) {
      throw Error('Unexpected encoder size');
    }
    const reader = response.body.getReader();
    const cancel = () => { reader.cancel().catch(() => {}); };
    ctl.addEventListener('abort', cancel, {once:true});
    let count = 0, finished = false;
    try {
      for (;;) {
        const {value, done} = await reader.read();
        guard(ctl);
        if (done) { finished = true; break; }
        if (!(value instanceof Uint8Array) || value.byteLength > rawSize - count) {
          throw Error('Oversized encoder stream');
        }
        if (value.byteLength === 0) continue;
        if (!buffer) buffer = new Uint8Array(rawSize);
        buffer.set(value, count);
        count += value.byteLength;
        if (count >= 8 && count - value.byteLength < 8 &&
            (buffer[0] || buffer[1] !== 97 || buffer[2] !== 115 || buffer[3] !== 109 ||
             buffer[4] !== 1 || buffer[5] || buffer[6] || buffer[7])) throw Error('Invalid WASM header');
        pulse();
        if (fromNetwork) report(Math.min(progressSize - 1, Math.floor(count * progressSize / rawSize)));
        guard(ctl);
      }
    } finally {
      ctl.removeEventListener('abort', cancel);
      if (!finished && !ctl.aborted) cancel();
      reader.releaseLock();
    }
    if (count !== rawSize) throw Error('Incomplete encoder');
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', buffer));
    guard(ctl);
    if (Array.from(digest, v => v.toString(16).padStart(2, '0')).join('') !== sha) {
      throw Error('Encoder verification failed');
    }
    const blob = new Blob([buffer], {type:'application/wasm'});
    buffer = null;
    return blob;
  }
  try {
    if (typeof caches !== 'undefined') {
      cache = await bounded(signal, 350, 0, () => caches.open('noel-core-v1'));
      const hit = await bounded(signal, 500, 0, () => cache.match(cacheKey));
      if (hit) {
        const blob = await bounded(signal, 5000, 2400, (ctl, pulse) => verify(hit, ctl, pulse, false));
        guard(signal);
        report(progressSize);
        return blob;
      }
    }
  } catch { guard(signal); }
  let reason;
  for (const url of sources) {
    try {
      const blob = await bounded(signal, 45000, 6500, async (ctl, pulse) => {
        const response = await fetch(url, {
          signal:ctl, mode:'cors', credentials:'omit', referrerPolicy:'no-referrer',
          redirect:'error', cache:'no-store'
        });
        guard(ctl);
        if (response.url && response.url !== url) throw Error('Unexpected encoder source');
        pulse();
        return verify(response, ctl, pulse, true);
      });
      guard(signal);
      if (cache) {
        try { cache.put(cacheKey, new Response(blob)).catch(() => {}); } catch {}
      }
      report(progressSize);
      return blob;
    } catch (err) {
      guard(signal);
      reason = err;
    }
  }
  throw reason || Error('No verified encoder available');
}
