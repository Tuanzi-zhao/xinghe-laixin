import {available,unavailable,edgeFile,supported} from './routes.js?v=19';
// Public media only. The editor's text, images and rendered output never enter this cache.
export const sizes={'film-hd.mp4':43819344,'original-hd.mp4':44201983,'original.mp4':22727000,'film.mp4':22580026,'encoder.bin':10184930};
const first=64*1024, block=1024*1024;
// CRC32 for each public block, regenerated with the media. The two editions share many blocks.
const checks={
 'film-hd.mp4':'5df09a40b138d12e298c89f312988a1cc264e62a3e592576cb46f6f0e6bff233816cedf18eecd21bac51501a7678301e4f0a72baaa88f9afe7ecd645da62b1d9f5cc2351fc75b0caf1e0a2b553f87294e7e6e7ba5683884331762c25c4be90c41f193a7f89ca68b7307c8ff1704d20e3cfe5d4cdcd63ed3a39e804d3ca0527c5b0b22493a9e0f2fbfe9278f31e07ca73206c79c469181a73f5be019a3b3b84fa800dc99954842fda292837fe',
 'original-hd.mp4':'c09796b4b138d12e298c89f312988a1cc264e62a3e592576cb46f6f0e6bff233816cedf18eecd21bac51501a7678301e4f0a72baaa88f9afe7ecd645da62b1d9f5cc2351fc75b0caf1e0a2b553f87294e7e6e7ba5683884331762c25c4be90c41f193a7f89ca68b7307c8ff1704d20e3cfe5d4cdcd63ed3a39e804d3ca0527c5b0b22493a9e0f2fbfe9278f31e07ca73206c79c4ac3ee2617046e5d47f4f47d869ed6b9510eb0b85159fe4224758f1b4',
 'original.mp4':'3dbf2bd337fb256267b510193283461fe77ebc24d48412efadc1c13b2338b0f8358b118884851882876ce2c667bc99a41c75ece916c0f8fc8858276f3d0b9b92d59c50b653959c3093aed67ef50c75dbd2d641aa9532a80914e1416b',
 'film.mp4':'55bd8ec737fb256267b510193283461fe77ebc24d48412efadc1c13b2338b0f8358b118884851882876ce2c667bc99a41c75ece916c0f8fc8858276f3d0b9b92d59c50b653959c3093aed67e2a390e65d9120ebf3029ebbba37ecb17',
 'encoder.bin':'02ac5a4a8d1c6b47661a86926961d20301967e77f946934b7539d887024abea2c582ba422eed137150d428c6',
};
const crcTable=Uint32Array.from({length:256},(_,x)=>{
 for(let j=0;j<8;j++)x=(x>>>1)^((x&1)?0xedb88320:0);
 return x;
});
async function matches(blob,part){
 if(blob?.size!==part.length)return false;
 const bytes=new Uint8Array(await (blob.arrayBuffer?blob:new Response(blob)).arrayBuffer());
 let x=-1;
 for(let j=0;j<bytes.length;j++)x=(x>>>8)^crcTable[(x^bytes[j])&255];
 return (~x>>>0)===part.crc;
}
const memory=new Map(),running=new Map(),fromZip=new Map();
// A ZIP never contributes bytes to a film until readPack has verified all of it.
export async function installPack(file,progress){
 const {readPack}=await import('./import-pack.js?v=19');
 const pack=await readPack(file,progress);
 for(const [name,blob] of Object.entries(pack))fromZip.set(name,blob);
 // Preserve the ability to export again in this tab even if storage is full.
 void (async()=>{
  const cache=await optional(()=>caches.open('noel-1222'),500);if(!cache)return;
  const seen=new Set();
  for(const [name,blob] of Object.entries(pack)){
   const family=name.replace('original','film');
   let i=0;for(const hex of checks[name].match(/.{8}/g)){
    const a=i?first+(i-1)*block:0,b=Math.min(blob.size,first+i*block),key=`./${family}?block=${a}-${hex}`;i++;
    if(!seen.has(key)){seen.add(key);if(!await optional(async()=>{await cache.put(key,new Response(blob.slice(a,b)));return true},3500))return}
   }
  }
 })().catch(()=>{});
}
async function checkedEngine(blob){
 if(!globalThis.crypto?.subtle||!supported)return blob;
 const data=await (blob.arrayBuffer?blob:new Response(blob)).arrayBuffer();
 const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',data));
 if(Array.from(hash,n=>n.toString(16).padStart(2,'0')).join('')!=='f27da83721a18ad1baac9aa85e08ffa379f838f4c902cb8642e4fada4a6335b4')throw Error('Encoder integrity check failed');
 return blob;
}
const cancelled=()=>new DOMException('Cancelled','AbortError');
function pause(ms,signal){
 return new Promise(resolve=>{
  const timer=setTimeout(finish,ms);
  function finish(){clearTimeout(timer);signal.removeEventListener('abort',finish);resolve()}
  signal.addEventListener('abort',finish,{once:true});
 });
}
// Safari private mode, quota errors and slow storage must never block an export.
async function optional(action,ms){
 let timer;
 try{return await Promise.race([action(),new Promise(resolve=>{timer=setTimeout(resolve,ms)})])}
 catch{return undefined}finally{clearTimeout(timer)}
}
// Android WebViews with high per-request latency can request several adjacent
// blocks on one connection. Cache keys and validation remain 1 MiB per block.
export const android=typeof navigator!=='undefined'&&/Android|HarmonyOS|OpenHarmony/i.test(navigator.userAgent);
async function download(url,state,signal,progress,onTail,backup){
 const n=sizes[url],video=url.endsWith('.mp4'),type=video?'video/mp4':'application/octet-stream';
 const oldKey=`./${url}?cached=1222-${n}`,family=url.replace('original','film');
 const parts=checks[url].match(/.{8}/g).map((hex,i)=>{
  const from=i?first+(i-1)*block:0,to=Math.min(n,first+i*block)-1;
  return {i,from,to,length:to-from+1,crc:parseInt(hex,16),key:`./${family}?block=${from}-${hex}`};
 });
 const chunks=state.chunks,pending=state.pending||(state.pending=[]),writes=[];
 const have=p=>pending[p.i]?.bytes||0;
 const counts=parts.map(p=>chunks[p.i]?.size||have(p));
 const report=()=>progress(Math.min(n-1,counts.reduce((a,b)=>a+b,0)));
 const guard=()=>{if(signal.aborted)throw cancelled()};
 // Both masters have an IDR at 40.5 s. The header/first GOP probe and the
 // full tail suffice for a precise seek. These indices are tied to the CRC
 // manifest above: first frame at 37,918,224 (HD), 19,647,278 (SD).
 const firstTail=onTail&&({'film-hd.mp4':37,'film.mp4':19})[url];
 function tryTail(){
  if(!onTail||!firstTail||!chunks[0]||!chunks[1]||!parts.slice(firstTail).every(p=>chunks[p.i]))return;
  const resolve=onTail;onTail=null;
  if(parts.every(p=>chunks[p.i]))return;
  // Blob slices reuse one shared zero block for the gap. Never cache this
  // temporary seek input or pass it to the final concatenation stage.
  const gap=new Blob([new Uint8Array(block)]);
  resolve(new Blob([chunks[0],chunks[1],...Array(firstTail-2).fill(gap),...chunks.slice(firstTail)],{type}));
 }
 function keep(p,blob,write=true){guard();delete pending[p.i];chunks[p.i]=blob;counts[p.i]=p.length;if(write)save(p.key,blob);report();tryTail()}

 let cache=await optional(()=>caches.open('noel-1222'),250);
 async function cached(key,ms){
  if(!cache)return;
  const result=await optional(async()=>{const r=await cache.match(key);return r?await r.blob():null},ms);
  if(result===undefined)cache=null;
  return result;
 }
 function save(key,blob){
  if(cache)writes.push(optional(async()=>{await cache.put(key,new Response(blob));return true},2500).then(ok=>{if(!ok)cache=null}));
 }
 async function checkFull(blob){
  if(blob?.size!==n)return false;
  for(const p of parts){guard();if(!await matches(blob.slice(p.from,p.to+1),p))return false}
  return true;
 }
 guard();report();tryTail();
 const previous=await cached(oldKey,1200);
 if(previous&&await optional(()=>checkFull(previous),1800))return previous.slice(0,n,type);
 // One probe gates concurrency, including on resume. A server ignoring Range gets one reader.
 let probe,owner,whole,slow=false,split=false;
 const active=new Set();
 // WebViews without Fetch streams expose transfer progress via XHR. Its own
 // timeout stays disabled; only a real gap between packets arms a retry.
 let legacy=android&&typeof XMLHttpRequest!=='undefined'&&(typeof ReadableStream==='undefined'||!('body' in Response.prototype));
 function xhr(path,headers,ctl,reset,from,p){
  return new Promise((resolve,reject)=>{
   const req=new XMLHttpRequest();req.open('GET',path);req.responseType='blob';
   for(const k of Object.keys(headers))req.setRequestHeader(k,headers[k]);
   req.onprogress=e=>{reset();if(req.status===200)progress(Math.min(n-1,e.loaded));else if(req.status===206){counts[p.i]=from-p.from+e.loaded;report()}};
   req.onload=()=>resolve({status:req.status,headers:{get:k=>req.getResponseHeader(k)},blob:async()=>req.response});
   req.onerror=req.onabort=()=>reject(Error('Interrupted download'));
   ctl.signal.addEventListener('abort',()=>req.abort(),{once:true});req.send();
  });
 }
 async function transfer(p){
  for(let attempt=0;attempt<3;attempt++){
   guard();if(owner&&owner!==p)return;
   // Only ask for the alternate WASM on an actual cache miss. All lanes
   // share the same verified response and only one switches the job over.
   if(backup&&!owner&&!available()){
    const alternative=await backup();guard();if(owner)return;
    if(alternative){owner=p;whole=alternative;for(const other of active)other.abort();return}
   }
   const ctl=new AbortController(),stop=()=>ctl.abort();active.add(ctl);
   signal.addEventListener('abort',stop,{once:true});
   const started=Date.now();
   const edge=available()&&(video||!!globalThis.crypto?.subtle)&&!owner&&attempt===0;
   let timer,responded=false;const reset=()=>{clearTimeout(timer);timer=setTimeout(stop,edge?(responded?6500:3700):9000+3000*attempt)};
   try{
    // Keep the normal requests intact. On the last attempt, retry a bad block in
    // 128 KiB ranges, sequentially within its existing worker to bound concurrency.
    const step=(attempt===2||legacy&&attempt>0)&&!owner?128*1024:p.length,fragments=[];
    for(let from=p.from+(android&&!owner&&!p.members?have(p):0);from<=p.to;from+=step){
     guard();if(ctl.signal.aborted)throw cancelled();
     const to=Math.min(from+step-1,p.to);
     const headers=owner?{}:{Range:`bytes=${from}-${to}`};
     const query=attempt?`?part=${from}&retry=${attempt}`:'';
     reset();
     const address=edge?edgeFile(url):url+query;
     const res=legacy?await xhr(address,headers,ctl,reset,from,p):await fetch(address,{headers,signal:ctl.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',mode:'cors'});
     responded=true;if(edge&&res.status!==206)throw Error('Edge needs range support');
     guard();if(ctl.signal.aborted)throw cancelled();
     if(android&&!legacy&&!res.body?.getReader&&typeof XMLHttpRequest!=='undefined'){legacy=true;throw Error('Use observable XHR')}
     const full=res.status===200,want=full?n:to-from+1;
     if(!full&&(owner||res.status!==206||res.headers.get('content-range')!==`bytes ${from}-${to}/${n}`))throw Error('Wrong media range');
     const length=res.headers.get('content-length');
     if(length!==null&&!res.headers.get('content-encoding')&&Number(length)!==want)throw Error('Wrong media length');
     if(full){owner=p;for(const other of active)if(other!==ctl)other.abort()}
     reset();let blob;
     if(!full&&android){
      // Keep partial bytes in RAM across temporary failures and cancellation.
      // Only a block whose entire CRC matches can enter persistent storage.
      const members=p.members||[p];let index=0,received=0;
      async function append(value){
       guard();if(ctl.signal.aborted)throw cancelled();received+=value.byteLength;
       if(received>want)throw Error('Oversized media');
       for(let offset=0;offset<value.byteLength;){
        const part=members[index];if(!part)throw Error('Oversized media');
        const saved=pending[part.i]||(pending[part.i]={pieces:[],bytes:0});
        const size=Math.min(value.byteLength-offset,part.length-saved.bytes);
        saved.pieces.push(value.subarray(offset,offset+size));offset+=size;saved.bytes+=size;
        if(saved.bytes===part.length){
         const piece=new Blob(saved.pieces,{type});delete pending[part.i];
         if(!await matches(piece,part))throw Error('Corrupt media block');
         keep(part,piece);index++;
        }else{counts[part.i]=saved.bytes;report()}
       }
      }
      if(res.body?.getReader){
       const reader=res.body.getReader();
       for(;;){const {done,value}=await reader.read();if(done)break;
        if(value.byteLength){reset();await append(value)}
       }
      }else{
       // A non-streaming response exposes no observable stall while buffering.
       if(!edge)clearTimeout(timer);const group=await res.blob();
       const buf=await (group.arrayBuffer?group:new Response(group)).arrayBuffer();await append(new Uint8Array(buf));
      }
      if(received!==want)throw Error('Truncated media');
      if(!p.i&&(attempt||Date.now()-started>2200))slow=true;
      continue;
     }
     if(res.body?.getReader){
      const stream=res.body.getReader(),pieces=[];let received=0;
      for(;;){
       const {done,value}=await stream.read();if(done)break;
       reset();received+=value.byteLength;if(received>want)throw Error('Oversized media');
       pieces.push(value);
       if(full)progress(Math.min(n-1,received));else{counts[p.i]=from-p.from+received;report()}
      }
      blob=new Blob(pieces,{type});
     }else{if(!edge)clearTimeout(timer);blob=await res.blob()}
     clearTimeout(timer);guard();if(ctl.signal.aborted)throw cancelled();
     if(blob.size!==want)throw Error('Truncated media');
     if(full){
      if(!await checkFull(blob))throw Error('Corrupt media');
      whole=blob.slice(0,n,type);save(oldKey,whole);return;
     }
     fragments.push(blob);
    }
    if(android&&!owner)return;
    const blob=fragments.length===1?fragments[0]:new Blob(fragments,{type});
    if(!await matches(blob,p))throw Error('Corrupt media block');
    guard();if(!p.i&&(attempt||Date.now()-started>2200))slow=true;
    keep(p,blob);
    return;
   }catch(error){
    stop();guard();if(owner&&owner!==p)return;
    if(edge&&error?.message!=='Use observable XHR')unavailable();
    if(p.members&&!owner){split=true;break}
    if(android&&!owner&&chunks[p.i])return;
    if(attempt===2)throw error;
   }finally{clearTimeout(timer);active.delete(ctl);signal.removeEventListener('abort',stop)}
   await pause(attempt?850:350,signal);
  }
  if(p.members)for(const part of p.members){if(owner)return;if(!chunks[part.i])await transfer(part)}
 }
 async function restore(p){
  if(chunks[p.i])return;
  const saved=await cached(p.key,1100);guard();if(owner)return;
  if(saved&&await optional(()=>matches(saved,p),1250)){
   keep(p,saved,false);return;
  }
 }
 async function take(p){
  await restore(p);if(owner||chunks[p.i])return;
  if(!probe)await (probe=transfer(p));
  else{await probe;if(!owner)await transfer(p)}
 }
 await take(parts[0]);
 // Keep the small range support probe. Prioritize the tail and engine so
 // the first 40.5 s can download while the worker encodes the dedication.
 const queue=[];
 function group(a,z,stride){for(let i=a;i<z;i+=stride)queue.push(parts.slice(i,Math.min(i+stride,z)))}
 if(legacy)group(1,parts.length,1);
 else if(android&&firstTail){group(1,2,1);group(firstTail,parts.length,3);group(2,firstTail,4)}
 else group(1,parts.length,android?4:1);
 async function worker(){
  while(queue.length&&!owner){
   guard();const candidates=queue.shift();if(candidates.length===1){await take(candidates[0]);continue}
   await Promise.all(candidates.map(restore));guard();if(owner)return;
   for(let i=0;i<candidates.length&&!owner;){
    const first=candidates[i++];if(chunks[first.i])continue;
    // If the first block was cached, one real request must still probe the server.
    if(!probe){await (probe=transfer(first));continue}
    await probe;if(owner)return;
    const members=[first];
    while(!legacy&&!split&&!have(first)&&i<candidates.length&&!chunks[candidates[i].i]&&!have(candidates[i]))members.push(candidates[i++]);
    const to=members[members.length-1].to;
    await transfer(members.length===1?first:{from:first.from,to,length:to-first.from+1,members});
   }
  }
 }
 // Reduce contention on slow links. Editing a dedication also fetches the encoder in parallel.
 const lanes=slow&&!android?(video?2:1):(video?4:2);
 await Promise.all(Array.from({length:lanes},worker));guard();
 if(writes.length)await optional(()=>Promise.all(writes),120);
 guard();
 if(whole)return whole;
 if(!parts.every(p=>chunks[p.i]?.size===p.length))throw Error('Incomplete media');
 return new Blob(chunks,{type});
}
// Each subscriber can leave independently. A cancelled job keeps its verified blocks for retry.
export async function asset(url,signal,progress=()=>{},onTail=null){
 if(typeof url!=='string'||!Object.prototype.hasOwnProperty.call(checks,url))throw Error('Unknown media');
 if(signal?.aborted)throw cancelled();
 if(fromZip.has(url)){progress(sizes[url]);return fromZip.get(url)}
 let state=memory.get(url),job=running.get(url);
 if(state?.ready){progress(sizes[url]);return state.ready}
 if(!job){
  if(url.endsWith('.mp4'))for(const key of memory.keys())if(key.endsWith('.mp4')&&key!==url)memory.delete(key);
  state=state||{chunks:[]};memory.set(url,state);
  job={ctl:new AbortController(),listeners:new Set(),bytes:0};running.set(url,job);
  const report=bytes=>{if(bytes<=job.bytes)return;job.bytes=bytes;for(const fn of job.listeners)fn(bytes)};
  async function read(){
   const signal=job.ctl.signal;
   if(url!=='encoder.bin')return download(url,state,signal,report,android?onTail:null);
   // A verified CDN is used once, only after local data and the fast route.
   let pendingBackup,verified;
   const backup=supported&&globalThis.crypto?.subtle?()=>{
    if(!pendingBackup)pendingBackup=import('./engine-cdn.js?v=19')
     .then(({cdnEngine})=>cdnEngine(signal,report)).then(b=>verified=b)
     .catch(()=>{if(signal.aborted)throw cancelled();return null});
    return pendingBackup;
   }:null;
   try{
    const blob=await download(url,state,signal,report,null,backup);
    return blob===verified?blob:await checkedEngine(blob);
   }catch(error){
    if(signal.aborted||!backup)throw error;
    const cached=await backup();if(cached)return cached;throw error;
   }
  }
  job.promise=read().then(blob=>{
   if(job.ctl.signal.aborted)throw cancelled();
   state.ready=blob;state.chunks=[];state.pending=[];report(sizes[url]);return blob;
  }).finally(()=>{if(running.get(url)===job)running.delete(url);job.ctl.abort()});
 }
 return new Promise((resolve,reject)=>{
  const report=bytes=>{try{progress(bytes)}catch{}};
  const leave=()=>{signal?.removeEventListener('abort',abort);job.listeners.delete(report)};
  function abort(){
   leave();reject(cancelled());
   if(!job.listeners.size){if(running.get(url)===job)running.delete(url);job.ctl.abort()}
  }
  job.listeners.add(report);signal?.addEventListener('abort',abort,{once:true});
  job.promise.then(blob=>{leave();resolve(blob)},error=>{leave();reject(error)});
  if(job.bytes)report(job.bytes);
 });
}
