// Separate WASM process per export, released immediately on completion or cancellation.
importScripts('ffmpeg-core.js');
const stage=p=>postMessage({p});
const grab=async url=>{const r=await fetch(url);if(!r.ok) throw Error(`${url} ${r.status}`);return new Uint8Array(await r.arrayBuffer());};
async function init(engine){
 let z=engine ? new Uint8Array(await engine.arrayBuffer()) : await grab('encoder.bin');
 if(z[0]===31&&z[1]===139){
  if(typeof DecompressionStream!=='undefined')z=new Uint8Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  else {importScripts('inflate.js');z=self.pako.ungzip(z)}
 }
 if(z[0]!==0||z[1]!==97)throw Error('Encoder not available');
 const core=await createFFmpegCore({wasmBinary:z});z=null;return core;
}
self.onmessage=async({data})=>{
 let log=[];
 try{
  stage(10);const core=await init(data.engine),fs=core.FS;
  const hd=!!data.hd;let source='base.mp4';
  async function mount(blob){
  source='base.mp4';
  // Mount the read-only original without a second full copy on supported phones.
  if(blob && typeof FileReaderSync!=='undefined' && fs.filesystems?.WORKERFS){
   try{try{fs.mkdir('/input')}catch{}fs.mount(fs.filesystems.WORKERFS,{blobs:[{name:'base.mp4',data:blob}]},'/input');source='/input/base.mp4'}catch{}
  }
  if(source==='base.mp4')fs.writeFile(source,blob?new Uint8Array(await blob.arrayBuffer()):await grab(hd?'film-hd.mp4':'film.mp4'),{canOwn:true});
  }
  await mount(data.base);
  async function complete(){
   if(!data.port)return;
   postMessage({waiting:true});
   const blob=await new Promise((resolve,reject)=>{
    data.port.onmessage=e=>resolve(e.data);
    data.port.onmessageerror=()=>reject(Error('Video transfer failed'));
   });
   data.port.close();data.port=null;
   if(blob.size!==data.base.size)throw Error('Incomplete source');
   if(source==='base.mp4')fs.unlink(source);else fs.unmount('/input');
   data.base=null;await mount(blob);
  }
  const run=(...args)=>{core.reset();let ret=core.exec('-hide_banner','-loglevel','warning','-threads','1',...args);if(ret!==0)throw Error('Encoding '+ret+' '+log.slice(-4).join(' '));};
  core.setLogger(e=>{log.push(e.message);if(log.length>14)log.shift()});
  stage(33);
  data.frames.forEach((v,i)=>fs.writeFile(`f${i}.png`,new Uint8Array(v),{canOwn:true}));
  
  stage(38);
  core.setProgress(ev=>{if(ev.time>0)stage(Math.round(38+Math.min(1,ev.time/8000000)*55))});
  const encode=()=>run('-ss','40.5','-i',source,'-framerate',String(data.rate),'-i','f%d.png','-filter_complex',`[0:v][1:v]overlay=x=${hd?540:360}:y=0:repeatlast=1:format=yuv420[out]`,'-map','[out]','-an','-c:v','libx264','-threads','1','-preset','veryfast','-tune','zerolatency','-crf',hd?'18':'17','-bf','0','-g','120','-refs','3','-profile:v','high','-level:v',hd?'4.0':'3.1','-pix_fmt','yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-color_range','tv','-video_track_timescale','15360','-frames:v','240','tail.mp4');
  try{encode()}catch(error){
   // An older demuxer may probe beyond the first range. Retry with every
   // byte present and the same settings if it rejected the seek input.
   if(!data.port)throw error;
   await complete();try{fs.unlink('tail.mp4')}catch{}encode();
  }
  await complete();
  stage(94);core.setProgress(()=>{});
  data.frames.forEach((_,i)=>fs.unlink(`f${i}.png`));data.frames=[];
  fs.writeFile('join.txt',`ffconcat version 1.0\nfile '${source}'\noutpoint 40.5\nduration 40.5\nfile 'tail.mp4'\nduration 8.0\n`);
  run('-copyts','-f','concat','-safe','0','-i','join.txt','-i',source,'-map','0:v:0','-map','1:a:0','-c','copy','-movflags','+faststart','-metadata','title=For You','out.mp4');
  const out=fs.readFile('out.mp4');if(out.length<14000000)throw Error('Incomplete video');
  postMessage({out:out.buffer},[out.buffer]);
 }catch(e){postMessage({error:String(e),log:log.slice(-3)})}
};
