// Christmas film lettering. All timings use the absolute edit including the 2.5 s opening.
const start=40.85,end=43.86,cx=831,pi=Math.PI;
const cjk=/[\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff\uff00-\uffef]/u;
const limits=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=v=>v*v*(3-2*v);
const segmenter=typeof Intl!=='undefined'&&Intl.Segmenter?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
function chars(s){
 if(segmenter)return Array.from(segmenter.segment(s),p=>p.segment);
 // Keep combining accents, joined family glyphs, variation selectors and flag pairs together on older WebViews.
 const out=[];let regional=false;
 for(const ch of s){const flag=/[\u{1f1e6}-\u{1f1ff}]/u.test(ch);
  if(out.length&&(/[\u0300-\u036f\u200d\u20e3\ufe00-\ufe0f\u{1f3fb}-\u{1f3ff}]/u.test(ch)||out[out.length-1].endsWith('\u200d')||(flag&&regional)))out[out.length-1]+=ch;
  else out.push(ch);regional=flag&&!regional;
 }return out;
}
const clean=(v,n)=>chars(String(v||'').normalize('NFC').trim().replace(/\s+/gu,' ')).slice(0,n).join('');
const signature=g=>JSON.stringify([g?.name||'',g?.wish||'']);
const link=f=>new URL('./fonts/'+f,import.meta.url).href;
const loading=new Map(),cache=new Map();
function surface(w,h){
 const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c;
}
// A single deadline covers the stylesheet, font subsets and optional full font.
async function bounded(task,deadline){
 let timer;
 try{return await Promise.race([task,new Promise(resolve=>{timer=setTimeout(()=>resolve(false),Math.max(0,deadline-Date.now()))})])}
 catch{return false}finally{clearTimeout(timer)}
}
async function font(name,file,deadline){
 if(!window.FontFace||!document.fonts||Date.now()>=deadline)return false;
 let task=loading.get(name);
 if(!task){
  task=(async()=>{
   const face=new FontFace(name,`url("${link(file)}") format("woff2")`);
   await face.load();if(loading.get(name)!==task)return false;
   document.fonts.add(face);return true;
  })();
  loading.set(name,task);
 }
 const ready=await bounded(task,deadline);
 if(!ready&&loading.get(name)===task)loading.delete(name);
 return ready;
}
let originalMask;
function engraving(){
 if(!originalMask)originalMask=new Promise(resolve=>{
  const im=new Image();im.onload=()=>{const c=surface(im.width,im.height),q=c.getContext('2d',{willReadFrequently:true});q.drawImage(im,0,0);const data=q.getImageData(0,0,c.width,c.height),a=data.data;
   for(let p=0;p<a.length;p+=4){a[p+3]=a[p];a[p]=a[p+1]=a[p+2]=255;}q.putImageData(data,0,0);resolve(c);};im.onerror=()=>resolve(null);im.src=link('noel-mask.png');
 });return originalMask;
}
function family(s,faces){
 if(cjk.test(s))return (faces.brush?'"Brush", "SnowBrush", ':'')+'"STKaiti", "Kaiti SC", "KaiTi", "Songti SC", "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", serif';
 return (faces.latin?'"NoelPinyon", ':'')+'"Snell Roundhand", "Apple Chancery", Georgia, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", serif';
}
function wrap(wish,faces){
 const q=surface(1,1).getContext('2d'),g=chars(wish);q.font=`${cjk.test(wish)?42:60}px ${family(wish,faces)}`;
 const width=s=>q.measureText(s).width;
 if(width(wish)<600||g.length<5)return [wish];
 let best=Infinity,result=[wish];
 for(let i=1;i<g.length;i++){
   const a=g.slice(0,i).join('').trim(),b=g.slice(i).join('').trim();if(!a||!b)continue;
   const A=width(a),B=width(b),cut=/[a-zA-Z0-9]/.test(g[i-1])&&/[a-zA-Z0-9]/.test(g[i]);
   const score=Math.abs(A-B)+(+cut)*490+(/^[，。？！；：、)）》】,.!?:;]/u.test(b)?900:0)+(/[“（【(]$/u.test(a)?900:0)-(/[，。！？；、!?.,;]$/u.test(a)?120:0);
   if(score<best){best=score;result=[a,b];}
 }return result;
}
// Measure ink, including the left and right swashes absent in advance widths.
function glyph(s,px,faces){
 const q=surface(2,2).getContext('2d'),font=`${px*3}px ${family(s,faces)}`;q.font=font;
 const m=q.measureText(s),a=Math.ceil(m.actualBoundingBoxAscent||px*3),b=Math.ceil(m.actualBoundingBoxDescent||px*1.3),left=Math.ceil(m.actualBoundingBoxLeft||0),right=Math.ceil(m.actualBoundingBoxRight||m.width);
 // Stay within mobile canvas limits even for a sequence of unusually wide glyphs.
 const factor=Math.min(1,4000/Math.max(1,left+right));
 const c=surface(Math.max(1,left+right)*factor+16,Math.max(1,a+b)*factor+16),p=c.getContext('2d',{willReadFrequently:true});p.font=font;p.fillStyle='#fff';p.scale(factor,factor);p.fillText(s,left+8/factor,a+8/factor);
 // Narrow non-letter graphemes, emoji and punctuation need an independent visible-ink crop.
 const {width:w,height:h}=c,data=p.getImageData(0,0,w,h).data;let x0=w,x1=0,y0=h,y1=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
 if(x0>x1)return c;
 const out=surface(x1-x0+1,y1-y0+1);out.getContext('2d').drawImage(c,-x0,-y0);c.width=1;return out;
}
function ornament(g,x,y,direction){
 g.save();g.translate(x,y);g.scale(direction,1);g.fillStyle='white';
 g.beginPath();g.moveTo(2,0);g.quadraticCurveTo(12,-1,35,0);g.quadraticCurveTo(12,1,2,0);g.fill();
 g.translate(46,0);g.beginPath();g.moveTo(0,-6);g.quadraticCurveTo(.9,-.5,5.5,0);g.quadraticCurveTo(.9,.6,0,6);g.quadraticCurveTo(-.9,.6,-5.5,0);g.quadraticCurveTo(-.9,-.5,0,-6);g.fill();
 g.beginPath();g.arc(9.5,0,.77,0,2*pi);g.fill();g.restore();
}
function seeded(n){return ()=>{n^=n<<13;n^=n>>>17;n^=n<<5;return (n>>>0)/4294967296;};}
function line(mask,center,maxW,maxH,role,span,withWings=false,sharedScale=1){
 const seed=seeded(9301+Math.round(center*59));
 const ratio=Math.min(maxW/mask.width,maxH/mask.height,sharedScale/3),w=mask.width*ratio,h=mask.height*ratio;
 const margin=withWings?112:42,W=Math.ceil(w+margin*2),H=Math.ceil(h+78),s=surface(W*2,H*2),g=s.getContext('2d',{willReadFrequently:true});
 g.scale(2,2);g.imageSmoothingQuality='high';g.drawImage(mask,(W-w)/2,(H-h)/2,w,h);
 if(withWings)for(const dir of [-1,1])ornament(g,W/2+dir*(w/2+15),H/2,dir);
 let img=g.getImageData(0,0,s.width,s.height),a=img.data;const dust=[],shines=[];
 const gold=role==='name';
 for(let i=0;i<a.length;i+=4){if(!a[i+3])continue;
  const x=(i/4%s.width)*.5,y=Math.floor(i/(4*s.width))*.5,f=seed();
  const weight=a[i+3]/255,tint=seed();a[i]=255;a[i+1]=gold?215+38*tint:209+46*tint;a[i+2]=gold?148+70*tint:206+47*tint;
  a[i+3]=Math.round(a[i+3]*(.72+.28*f));
  if(f<.085&&weight>.24){const r=seed(),q=seed(),phase=seed()*pi*2;dust.push({x,y,q,r,phase,size:.46+.86*seed()});}
 }
 for(let i=0;i<Math.min(7,Math.floor(dust.length/120)+2);i++){if(!dust.length)break;const p=dust[Math.floor(seed()*dust.length)];shines.push({...p,rate:1.1+seed()*2.8});}
 g.setTransform(1,0,0,1,0,0);g.putImageData(img,0,0);
 const ready=surface(W*2,H*2);let q=ready.getContext('2d');q.scale(2,2);q.imageSmoothingQuality='high';
 q.shadowColor=gold?'#ffad53aa':'#ff91aacc';q.shadowBlur=32;q.drawImage(s,0,0,W,H);
 q.shadowColor=gold?'#ffdc99cc':'#ffd3d4dd';q.shadowBlur=8;q.drawImage(s,0,0,W,H);
 q.shadowColor='transparent';q.globalAlpha=.68;q.drawImage(s,0,0,W,H);
 s.width=1;return {ready,span,W,H,dust,shines,center,margin:withWings?35:margin,role,work:surface(W*2,H*2)};
}
async function loadBrush(text,deadline){
 const css=document.getElementById('scriptFonts');
 if(css&&css.media==='print')await new Promise(resolve=>{
  const timer=setTimeout(done,3200);
  function done(){clearTimeout(timer);css.removeEventListener('load',done);resolve()}
  css.addEventListener('load',done,{once:true});
 });
 if(document.fonts?.load){
  try{const faces=await bounded(document.fonts.load('40px Brush',text),deadline);if(faces?.length)return true}catch{}
 }
 return font('SnowBrush','xing.woff2',deadline);
}
async function layout(name,wish){
 const text=name+wish,deadline=Date.now()+7000;
 const [template,latin,brush]=await Promise.all([
  wish?null:bounded(engraving(),deadline),
  (!wish||!cjk.test(wish)||name&&!cjk.test(name))?font('NoelPinyon','pinyon.woff2',deadline):true,
  cjk.test(text)?loadBrush(text,deadline):true
 ]);
 // Never ask canvas to use a face that may still be in the browser's invisible-text period.
 const faces={latin,brush},render=(s,px)=>glyph(s,px,faces);
 const rows=[];
 if(!wish){
  rows.push(line(template||render('Merry Christmas',92),name?87:112.667,name?465:540.67,name?88:101.34,'title',name?[0,.68]:[0,1]));
  if(name)rows.push(line(render(name,cjk.test(name)?51:63),182,467,52,'name',[.50,1],true));
 }else{
  const phrases=wrap(wish,faces),two=phrases.length===2;
  if(name)rows.push(line(render(name,cjk.test(name)?60:72),two?65:78,458,56,'name',[0,.50],true));
  const masks=phrases.map(s=>render(s,cjk.test(wish)?(two?50:62):(two?62:78)));
  const maxH=two?47:70,maxW=628;
  const scale=Math.min(1,...masks.map(m=>Math.min(maxW*3/m.width,maxH*3/m.height)));
  masks.forEach((m,i)=>{
   const cy=name?(two?137+i*56:165):(two?93+i*63:119);
   const span=name?(two?(i?[.64,1]:[.32,.76]):[.31,1]):(two?(i?[.42,1]:[0,.61]):[0,1]);
   rows.push(line(m,cy,maxW,maxH,'wish',span,false,scale));
  });
 }
 return {rows,retry:!brush||!latin};
}
export async function loadLetter(gift={}){
 const key=signature(gift);let entry=cache.get(key);
 if(!entry||entry.retry){
  // Leave the last complete fallback visible while a later save retries the fonts.
  entry={rows:entry?.rows};cache.set(key,entry);
  entry.task=layout(clean(gift.name,12),clean(gift.wish,40)).then(result=>{Object.assign(entry,result)}).catch(e=>{if(cache.get(key)===entry)cache.delete(key);throw e});
 }
 // Keep the default and the most recent personalised variants, without retaining a history of names.
 cache.delete(key);cache.set(key,entry);while(cache.size>3)cache.delete(cache.keys().next().value);
 await entry.task;
}
function flash(g,x,y,r,alpha){
 if(alpha<.01)return;
 g.save();g.translate(x,y);g.globalAlpha=alpha;
 const grad=g.createRadialGradient(0,0,0,0,0,r*1.8);grad.addColorStop(0,'#fffef4');grad.addColorStop(.15,'#ffe6b4bc');grad.addColorStop(.53,'#ffb97522');grad.addColorStop(1,'#ffa45f00');g.fillStyle=grad;g.fillRect(-r*2,-r*2,r*4,r*4);
 g.fillStyle='#ffffed';g.beginPath();g.moveTo(-r*1.36,0);g.quadraticCurveTo(-.7,-.3,0,-r);g.quadraticCurveTo(.7,-.3,r*1.36,0);g.quadraticCurveTo(.7,.38,0,r);g.quadraticCurveTo(-.7,.38,-r*1.36,0);g.fill();g.restore();
}
function drawRow(g,row,u,t){
 const {span,W,H,center,ready,margin,dust,shines,work}=row;const d=limits((u-span[0])/(span[1]-span[0]));if(d<=0)return;
 const x0=cx-W/2,y0=center-H/2,front=margin-24+(W-2*margin+60)*d;
 if(d>=1)g.drawImage(ready,x0,y0,W,H);else{
  const p=work.getContext('2d');p.setTransform(2,0,0,2,0,0);p.globalCompositeOperation='copy';p.drawImage(ready,0,0,W,H);p.globalCompositeOperation='destination-in';
  const grad=p.createLinearGradient(front-33,0,front+22,0);grad.addColorStop(0,'#fff');grad.addColorStop(1,'#fff0');p.fillStyle=grad;p.fillRect(0,0,W,H);p.globalCompositeOperation='source-over';g.drawImage(work,x0,y0,W,H);
 }
 g.save();g.translate(x0,y0);g.globalCompositeOperation='lighter';
 const drift=limits((1-d)*13),age=t-start;
 if(drift>0){
  g.fillStyle='#ffe9c9';for(const p of dust){const local=(p.x-front+13)/63;if(local<-.36||local>1.18)continue;
   const v=limits(local+.04*p.r),f=v*v*(3-2*v),a=.82*Math.sin(pi*limits((local+.36)/1.54))*(.29+.71*p.r)*drift*limits(d*12);
   g.globalAlpha=a;const x=p.x+f*(115*p.r+76*Math.sin(p.phase+age*.61)),y=p.y+f*(95*p.q-48+50*Math.cos(p.phase+age*.71));g.fillRect(x,y,p.size,p.size);
  }
  flash(g,front,H/2+Math.sin(front*.026)*H*.11,11,limits(d*7)*drift*.95);
 }
 g.globalAlpha=1;
 for(const p of shines){const a=limits((front-p.x)/30)*Math.pow(.5+.5*Math.sin(p.rate*age+p.phase),6);flash(g,p.x,p.y,3.1+p.r*5.3,a*.84);}
 g.restore();
}
export function drawLetter(ctx,t,gift={}){
 if(!Number.isFinite(t)||t<=start||t>48.5)return;
 const key=signature(gift),rows=cache.get(key)?.rows;if(!rows){if(!cache.has(key))loadLetter(gift).catch(()=>{});return;}
 const u=ease(limits((t-start)/(end-start)));
 ctx.save();ctx.beginPath();ctx.rect(360,0,920,286);ctx.clip();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 for(const row of rows)drawRow(ctx,row,u,t);ctx.restore();
}
