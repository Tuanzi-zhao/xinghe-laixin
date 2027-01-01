// One specific, uncompressed ZIP. Never extract arbitrary paths or trust sizes or
// checksums provided by the ZIP. The header hash includes the directory and docs.
const size = 60488510;
const ranges = [ [41,43819385], [43819426,54004356], [54004402,54069938], [54069984,60457695] ];
const metadata = '2443f1219bb5fecbaab8e06d871b56290043c069209124fd0a83aab0f6441896';
const digests = {
  'film-hd.mp4':'8aa609c04e8df6ca8865f68c3cd1e41b259cbba228fdd54c5ac0c8194c5a08c9',
  'encoder.bin':'f27da83721a18ad1baac9aa85e08ffa379f838f4c902cb8642e4fada4a6335b4',
  'original-hd.mp4':'e426bcb1a661db97299b691fbebb6b6b54fbc7d994d502d996f650b966ba2ccb'
};
const invalid = '素材包不完整或版本不符，请重新选择原始的 For-You-HD.zip。';

async function verify(blob, trusted, subtle) {
  let digest;
  try {
    const bytes = blob.arrayBuffer ? await blob.arrayBuffer() : await new Response(blob).arrayBuffer();
    digest = await subtle.digest('SHA-256', bytes);
  } catch {
    throw new Error('无法校验素材包，请将文件保存到本机后用系统浏览器重试。');
  }
  const hex = Array.from(new Uint8Array(digest), v => v.toString(16).padStart(2,'0')).join('');
  if (hex !== trusted) throw new Error(invalid);
}

export async function readPack(file, onProgress = () => {}) {
  onProgress(0);
  if (!file || file.size !== size || typeof file.slice !== 'function') throw new Error(invalid);
  const subtle = globalThis.crypto?.subtle;
  if (typeof subtle?.digest !== 'function') throw new Error('当前浏览器不支持安全校验，请用系统浏览器打开 HTTPS 网页。');
  const headers = [];
  let at = 0;
  const [film, encoder, head, tail] = ranges.map(([start, end], i) => {
    headers.push(file.slice(at, start));
    at = end;
    return file.slice(start, end, i === 0 ? 'video/mp4' : 'application/octet-stream');
  });
  headers.push(file.slice(at));
  await verify(new Blob(headers), metadata, subtle);
  onProgress(2);
  // Sequential verification keeps at most one complete movie in a JS buffer.
  await verify(encoder, digests['encoder.bin'], subtle);
  onProgress(12);
  await verify(film, digests['film-hd.mp4'], subtle);
  onProgress(56);
  const original = new Blob([head, film.slice(65536,37814272), tail], {type:'video/mp4'});
  await verify(original, digests['original-hd.mp4'], subtle);
  onProgress(100);
  return {'film-hd.mp4':film, 'encoder.bin':encoder, 'original-hd.mp4':original};
}
