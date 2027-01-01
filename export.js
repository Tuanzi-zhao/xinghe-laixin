import {drawLetter,loadLetter} from './letter.js?v=13';
const png=c=>new Promise((resolve,reject)=>c.toBlob(blob=>blob?resolve(blob.arrayBuffer()):reject(Error('Failed to render lettering')),'image/png'));
export function sourceURL(personal,hd){return (personal?'film':'original')+(hd?'-hd':'')+'.mp4'}
export async function exportFilm(gift,progress,signal,hd=true,onSample=()=>{}){
 const guard=()=>{if(signal.aborted)throw new DOMException('Cancelled','AbortError')};guard();
 const {asset,sizes,android}=await import('./assets.js?v=20');guard();
 const personal=!!(gift.name||gift.wish),movie=sourceURL(personal,hd);
 const total=sizes[movie]+(personal?sizes['encoder.bin']:0);
 const sample=(phase,loaded=0,limit=0)=>{if(!signal.aborted)try{onSample({phase,loaded,total:limit})}catch{}};
 sample('download',0,total);
 const name=`For-You-${hd?'1080p':'720p'}.mp4`;
 const finish=b=>{sample('done');try{return new File([b],name,{type:'video/mp4'})}catch{return new Blob([b],{type:'video/mp4'})}};
 if(!personal){const b=await asset(movie,signal,n=>{sample('download',n,total);progress(1+Math.floor(98*n/total))});guard();return finish(b)}
 if(!window.Worker||!window.WebAssembly)throw Error('No local video encoder');
 let doneFilm=0,doneEngine=0,doneInk=0,background=0;
 const overlap=android&&typeof MessageChannel==='function';
 const report=()=>{if(signal.aborted)return;const loaded=doneFilm+doneEngine;if(background){try{onSample({phase:'download',loaded,total,background})}catch{}}else sample('download',loaded,total);progress(1+Math.floor(50*loaded/total)+doneInk)};
 // Start only after Save. If a WebView supports transferable ports, let
 // the encoder seek the verified tail while the rest is still in flight.
 let ready,complete;
 const tail=new Promise(resolve=>{ready=resolve});
 const engineTask=asset('encoder.bin',signal,b=>{doneEngine=b;report()});
 const original=asset(movie,signal,b=>{doneFilm=b;report()},overlap?ready:null).then(blob=>{complete=blob;return blob});
 const preload=Promise.all([engineTask,overlap?Promise.race([original,tail]):original]).catch(error=>({error}));
 await loadLetter(gift);guard();
 const scale=hd?1.5:1,part=document.createElement('canvas');part.width=920*scale;part.height=288*scale;
 const g=part.getContext('2d');g.scale(scale,scale);g.translate(-360,0);g.imageSmoothingQuality='high';
 const frames=[],rate=15;
 for(let i=0;i<=rate*4;i++){
  guard();g.clearRect(360,0,920,288);drawLetter(g,40.5+i/rate,gift);frames.push(await png(part));doneInk=Math.round(i*6/60);report();
 }
 part.width=part.height=1;const result=await preload;guard();if(result.error)throw result.error;const [engine,initial]=result;const base=complete||initial;
 const channel=complete?null:new MessageChannel();
 if(!channel)sample('prepare');
 return await new Promise((resolve,reject)=>{
  const worker=new Worker('./render-worker.js?v=18');let watch,ended=false,waiting=false,latest=0,delivered=!channel;
  const done=(reason,b)=>{if(ended)return;ended=true;channel?.port1.close();worker.terminate();clearTimeout(watch);signal.removeEventListener('abort',cancel);if(reason)reject(reason);else resolve(finish(b))};
  const cancel=()=>done(new DOMException('Cancelled','AbortError'));
  const arm=()=>{clearTimeout(watch);watch=setTimeout(()=>done(Error('Export timeout')),150000)};arm();
  signal.addEventListener('abort',cancel,{once:true});
  worker.onerror=e=>done(new Error(e.message||'Worker unavailable'));worker.onmessageerror=()=>done(Error('Video transfer failed'));
  function update(p){
   if(!delivered){background=p;report();return}
   const data={p};
   // Only the worker's 38–93 range tracks actual encoded video time.
   if(data.p>=94)sample('mux');else if(data.p>=38)sample('encode',data.p-38,55);
   progress(57+Math.floor(data.p*.42));
  }
  worker.onmessage=({data})=>{
   if(ended)return;arm();
   if(data.out)done(null,data.out);
   else if(data.error)done(new Error(data.error));
   else if(data.waiting){waiting=true;if(!delivered)clearTimeout(watch)}
   else if(data.p){latest=data.p;update(latest)}
  };
  const payload={frames,rate,engine,base,hd};
  if(!channel){try{worker.postMessage(payload,frames)}catch(e){done(e)}return}
  let serial=false;
  try{worker.postMessage({...payload,port:channel.port2},[...frames,channel.port2])}
  catch{serial=true;channel.port2.close();clearTimeout(watch)}
  original.then(blob=>{
   if(ended)return;
   delivered=true;sample('prepare');if(latest)update(latest);if(waiting||serial)arm();
   if(serial)worker.postMessage({...payload,base:blob},frames);
   else channel.port1.postMessage(blob);
  }).catch(e=>done(e));
 });
}
