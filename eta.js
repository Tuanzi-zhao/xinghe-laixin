// Estimate only the current phase. Bytes and encoded video time have different rates.
const now=()=>performance.now();
function duration(seconds){
 const s=Math.max(1,Math.ceil(seconds));
 if(s<60)return `${s} 秒`;
 if(s>=3600){const minutes=Math.ceil(s/60);return `${Math.floor(minutes/60)} 小时${minutes%60?' '+minutes%60+' 分钟':''}`}
 if(s>=300)return `${Math.ceil(s/60)} 分钟`;
 const rounded=Math.ceil(s/5)*5;
 return `${Math.floor(rounded/60)} 分钟${rounded%60?' '+rounded%60+' 秒':''}`;
}
export function createETA({personal=false,hd=true,mobile=false}={}){
 let background=0,downloaded=0,bytesTotal=0;
 const bytes=()=>{
  const first=points[0];
  const bytesPerSecond=phase==='download'&&points.length>=2&&last-first.t>=900&&now()-last<=idle()?Math.max(0,Math.round((loaded-first.value)*1000/(last-first.t))):0;
  return {loaded:downloaded,total:bytesTotal,bytesPerSecond,background};
 };
 let phase='download',loaded=0,total=0,last=now(),points=[];
 const idle=()=>phase==='download'?5500:(mobile&&hd?12000:8500);
 const windowMs=mobile?10000:8000;
 function sample({phase:next,loaded:value=0,total:target=0,background:bg=0}){
  const t=now();
  if(next==='download'&&Number.isFinite(bg))background=Math.max(background,bg);
  if(next!==phase){phase=next;points=[];loaded=total=0;last=t}
  if(phase!=='download'&&phase!=='encode')return;
  if(!Number.isFinite(value)||!Number.isFinite(target)||target<=0)return;
  value=Math.max(0,Math.min(value,target));
  if(total===target&&value<=loaded)return; // Duplicate events never hide a stall.
  if(total!==target||t-last>idle())points=[];
  total=target;loaded=value;last=t;
  if(phase==='download'){downloaded=loaded;bytesTotal=total}
  // A fresh download starts its speed measurement after the initial cache hit.
  if(phase==='download'&&(!loaded||loaded===total))return;
  const tail=points[points.length-1];
  if(!tail||t-tail.start>=250)points.push({t,value,start:t});
  else if(points.length===1&&phase==='download'){tail.t=t;tail.value=value}
  while(points.length>2&&t-points[1].t>=windowMs)points.shift();
 }
 function text(){
  if(phase==='done')return '视频已准备好';
  if(phase==='mux')return '正在封装视频…';
  if(phase==='prepare')return '正在准备合成…';
  const download=phase==='download',name=download?'下载':'合成';
  if(total&&loaded>=total&&download&&background)return '正在衔接片尾…';
  if(total&&loaded>=total)return download?(personal?'正在准备片尾文字…':'正在整理视频…'):'正在完成合成…';
  if(now()-last>idle())return download?'网络较慢，正在等待数据…':'正在合成，请保持页面打开…';
  const extra=download&&background>=38?(background>=93?' · 片尾已合成':' · 同步合成片尾'):'';
  const first=points[0],elapsed=first?last-first.t:0;
  if(points.length<3||elapsed<1200||loaded<=first.value)return extra?(background>=93?'片尾已合成，正在下载影片…':'正在同步下载与合成…'):`正在估算${name}时间…`;
  const seconds=(total-loaded)/(loaded-first.value)*elapsed/1000;
  // A tiny first response or a long connection setup must not be extrapolated
  // into a multi-minute forecast. Once sustained, even very slow rates are real.
  if(download&&seconds>=120&&elapsed<(seconds>=300?8000:4500))return `正在测量下载速度…${extra}`;
  if(!download&&seconds>=120&&(elapsed<6500||loaded-first.value<3))return '正在估算合成时间…';
  return `${name}预计还需约 ${duration(seconds)}${extra}`;
 }
 return {sample,text,bytes};
}
