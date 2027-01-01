// Fixed-size print artwork. All positions are in the 1200 x 1600 design space.
// Keeping the seed local lets an editor redraw without shifting the snow or stars.
function drawBackdrop(ctx,theme,images={}){
 const c=ctx,W=1200,H=1600,TAU=Math.PI*2;
 const paper=theme==='paper',cabin=theme==='cabin';
 const ready=image=>image&&image.complete!==false&&(image.naturalWidth??image.width)>0?image:null;
 const sky=ready(images?.sky),end=ready(images?.end);
 let seed=331122;
 function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function wash(x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
 }
 function shade(x0,y0,x1,y1,stops){const g=c.createLinearGradient(x0,y0,x1,y1);for(const [f,k] of stops)g.addColorStop(f,k);c.fillStyle=g;c.fillRect(0,0,W,H)}
 function dot(x,y,r,ink){c.fillStyle=ink;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
 function line(x,y,u,v,color,w=1){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
 function star(x,y,r,color,glow=false){
  if(glow)wash(x,y,r*2.8,'#feacb052');
  c.save();c.translate(x,y);c.scale(r,r);c.fillStyle=color;c.beginPath();c.moveTo(0,-1.2);
  c.quadraticCurveTo(.08,-.09,1.04,0);c.quadraticCurveTo(.08,.09,0,1.2);
  c.quadraticCurveTo(-.08,.09,-1.04,0);c.quadraticCurveTo(-.08,-.09,0,-1.2);
  c.fill();c.restore();
 }
 function specks(n,light=false){
  for(let i=0;i<n;i++){
   const x=rnd()*W,y=rnd()*H,r=rnd()**5;
   if(x>242&&x<958&&((y<375||y>1380)&&r>.15))continue;
   if(light)dot(x,y,r*2+.3,rnd()>.5?'#ba825053':'#fffcf9cc');
   else dot(x,y,r*(cabin?2.9:1.95)+.48,['#fff7e280','#fffaff82','#d6d4ff68','#fddccb57'][i%4]);
  }
 }
 // Place a full film still, extending its edges into the surrounding night sky.
 function film(still,isCabin){
  const ink=isCabin?'#0a1431':'#090c23';c.fillStyle=ink;c.fillRect(0,0,W,H);
  if(still){
   if(isCabin){
    c.drawImage(still,-150,236,1493.333,840);
    shade(0,236,0,1076,[[0,ink],[.095,ink+'00'],[.6,ink+'00'],[.73,'#23193734'],[.92,'#101932b5'],[1,ink]]);
   }else{
    c.drawImage(still,116,345,906.667,510);
    shade(0,345,0,855,[[0,ink],[.09,ink+'00'],[.79,ink+'00'],[1,ink]]);
    shade(0,0,W,0,[[0,ink],[.097,ink],[.21,ink+'00'],[.746,ink+'00'],[.85,ink],[1,ink]]);
   }
  }
  if(!still){
   for(let i=0;i<1600;i++){
    const p=rnd()**.65,angle=TAU*(p*4.5+rnd()*.11),x=600+Math.cos(angle)*p*201,y=409+p*313+Math.sin(angle)*p*34+rnd()*21;
    dot(x,y,rnd()*2+.3,i%4?'#ffc5dbc0':'#fff8df');
   }
   wash(600,420,100,'#ffedd99b');star(600,415,39,'#fff8df',true);
  }
  wash(97,4,540,'#78324949');wash(1080,150,470,'#62429059');
  wash(630,1210,650,isCabin?'#233466a1':'#472652a1');
  if(!isCabin){wash(1000,780,490,'#9661ad30');wash(180,870,465,'#8b599733')}
 }
 function stardust(){
  // Foil and light on the two arcs sweeping past the sides of the print.
  wash(589,761,231,'#ffa8c023');
  for(const side of [1,-1]){
   c.save();c.translate(600,900);c.scale(side,1);
   const arc=(t,a,b,d,e)=>a*(1-t)**3+b*3*t*(1-t)**2+d*3*t*t*(1-t)+e*t**3;
   for(let i=0;i<2440;i++){
    const t=rnd(),dispersion=(9+t*46)*(rnd()>.75?2.7:1);
    const x=arc(t,77,564,648,203)+dispersion*(rnd()+rnd()+rnd()-1.5);
    const y=arc(t,-165,-185,309,649)+dispersion*(rnd()+rnd()+rnd()-1.5);
    if(y>625||x>577||(y>490&&x<376))continue;
    dot(x,y,.35+rnd()**5*1.85,['#ffddb880','#d9d2ff65','#f6bedd45','#ffe8c33b'][i%4]);
   }
   for(let j=0;j<2;j++){
    c.lineWidth=j?1.3:.8;c.strokeStyle=j?'#efc99369':'#fff3ca5a';c.beginPath();c.moveTo(90,-165);
    c.bezierCurveTo(570,-178,620+j*65,298,266+j*40,649);c.stroke();
   }
   c.restore();
  }
 }
 function fir(x,y,h,ink){
  c.save();c.translate(x,y-h);c.fillStyle=ink;c.beginPath();c.moveTo(0,0);
  for(const s of [1,-1]){
   for(let j=1;j<=32;j++){
    const p=j/32,dx=h*(.01+p*.19)*(.62+rnd()*.45)*s;
    c.lineTo(dx*.33,h*(p-.065));c.lineTo(dx,h*p);c.lineTo(dx*.68,h*(p-.013));c.lineTo(dx*.84,h*(p+.007));
   }
   c.lineTo(0,h);c.closePath();c.moveTo(0,0);
  }
  c.fill();c.restore();
 }
 function forest(){
  for(const [dy,ink] of [[0,'#121c39'],[98,'#0c1731'],[185,'#0a1025']]){
   for(let x=-30;x<1260;x+=20+rnd()*35){
    const d=Math.abs(x-600)/600,h=(140+240*rnd())*(.31+d*.65);
    fir(x,1260+dy-d**3*55,h,ink);
   }
   c.fillStyle=ink;c.beginPath();c.moveTo(0,1195+dy);c.quadraticCurveTo(623,1295+dy,1200,1194+dy);c.lineTo(W,H);c.lineTo(0,H);c.fill();
  }
 }
 function sprig(x,y,rot,len){
  c.save();c.translate(x,y);c.rotate(rot);const gold='#a37143a0';
  line(0,0,0,-len,gold,1.7);
  for(let i=0;i<18;i++){
   const t=i/18,a=-(.05+.85*t)*len;
   for(const side of [-1,1]){
    const dx=(1-t*.5)*(.19+rnd()*.06)*len*side,dy=-(.11+.05*rnd())*len;
    c.beginPath();c.moveTo(0,a);c.quadraticCurveTo(dx*.54,a+dy*.18,dx,a+dy);
    c.quadraticCurveTo(dx*.35,a+dy*.24,0,a);c.fillStyle=rnd()>.5?'#8767398d':'#aa8052bb';c.fill();
   }
  }
  c.restore();
 }
 function letterpress(){
  shade(0,0,W,H,[[0,'#f6e5d1'],[.29,'#fff7e7'],[.73,'#fef4e3'],[1,'#f7dfcb']]);
  wash(48,1458,555,'#daa89168');wash(1135,125,500,'#e2af9673');specks(6800,true);
  for(let i=0;i<2;i++){
   c.save();if(i){c.translate(1200,1600);c.rotate(Math.PI)}
   sprig(51,1358,.17,203);sprig(46,1370,.53,244);sprig(55,1366,1.17,163);
   sprig(45,1370,.83,146);sprig(65,1385,1.87,182);
   for(const [x,y,r] of [[123,1328,12],[112,1304,9],[144,1310,9],[174,1219,7],[185,1201,9]]){
    dot(x,y,r,'#a24948');dot(x-r*.25,y-r*.32,r*.31,'#f8d5bcac');
   }
   c.restore();
  }
  const still=end||sky;
  function arch(gap){
   c.beginPath();c.moveTo(99-gap,517-gap);c.bezierCurveTo(323,359-gap,877,359-gap,1101+gap,517-gap);
   c.lineTo(1101+gap,692+gap);c.bezierCurveTo(886,771+gap,314,771+gap,99-gap,692+gap);c.closePath();
  }
  c.save();arch(0);c.clip();
  c.fillStyle='#132044';c.fillRect(60,374,1080,430);
  if(still){
   c.drawImage(still,92,still===end?398:382,1016,437);
   c.fillStyle='#cc816220';c.fillRect(75,370,1040,420);
  }else{specks(2000);star(600,541,50,'#fff7df',true)}
  c.restore();
  for(const gap of [6,12]){arch(gap);c.strokeStyle='#a47542b0';c.lineWidth=gap===12?2.4:1;c.stroke()}
 }
 function trim(){
  const foil=paper?'#a97646':'#ecc999',lit=paper?'#9a5935':'#ffeacc';
  c.strokeStyle=foil+'aa';c.lineWidth=1.8;c.strokeRect(42,42,1116,1516);
  for(const x of [42,1158])for(const y of [42,1558]){
   c.save();c.translate(x,y);c.scale(x===42?1:-1,y===42?1:-1);
   c.beginPath();c.moveTo(0,83);c.bezierCurveTo(40,83,83,40,83,0);c.stroke();
   star(23,23,13,lit);c.restore();
  }
  for(const y of [90,1510]){
   star(600,y,20,lit,!paper);
   for(const d of [-1,1]){
    line(600+37*d,y,600+137*d,y,foil+'ad',1.3);dot(600+147*d,y,2.6,foil);
    star(600+23*d,y,4.7,foil);
   }
  }
  for(const [x,y,r] of [[115,196,12],[192,240,6],[983,330,8],[1014,1040,21],[1047,1073,6],[167,1001,10],[214,1099,20],[1011,1315,13],[161,894,23]]){
   if(paper&&y<500)continue;
   star(x,y,r,lit,!paper);
  }
 }
 c.save();c.globalAlpha=1;c.globalCompositeOperation='source-over';c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 if(paper)letterpress();
 else{
  const still=cabin?end||sky:sky||end;
  film(still,still?still===end:cabin);
  if(cabin)forest();else stardust();
  specks(cabin?1240:2230);
 }
 trim();c.restore();
}

import {verifiedPNG,makeCode,drawCode} from './qr-tools.js?v=18';
const W=1200,H=1600,pi=Math.PI,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const frames={knit:[598,714,530],bear:[600,780,640],candy:[594,562,660]};
const themes=[['knit','毛绒小屋'],['bear','小熊来信'],['candy','糖霜派对'],['galaxy','星河之树','#fff1da','#f3d5c0'],['cabin','雪夜木屋','#fff5de','#f4e0c8'],['paper','冬日信笺','#65343f','#714743']];
const icons={back:'M20 12H4m7-7-7 7 7 7',undo:'M8 5 3 10l5 5M3 10h11a6 6 0 1 1 0 12h-3',redo:'m16 5 5 5-5 5m5-5H10a6 6 0 1 0 0 12h3',template:'M3 3h18v18H3zM3 10h18m-8 0v11',pic:'M3 4h18v16H3zM4 17l5-5 4 4 3-3 5 4M16 9a1.6 1.6 0 1 1-3.2 0A1.6 1.6 0 1 1 16 9',decor:'M10 3q0 8 8 8-8 0-8 9 0-9-8-9 8 0 8-8Zm9 0v5m-2.5-2.5h5M19 16v5m-2.5-2.5h5',type:'M4 7V4h16v3m-8-3v16m-4 0h8',stack:'M12 3 1 9l11 6 11-6Zm-10 10 10 5.5L22 13M2 17l10 5.5L22 17',yes:'m4 12 5 5L20 6',rotate:'M20 9a8 8 0 1 0 0 6M20 3v6h-6',upload:'M12 16V2M6 8l6-6 6 6M3 15v6h18v-6',save:'M12 2v13m-5-5 5 5 5-5M3 15v6h18v-6',edit:'M3 21l6-1L21 8l-5-5L4 15zM13 6l5 5',del:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',close:'M5 5l14 14M19 5 5 19'};
const icon=name=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
const tabs=[['template','模板'],['pic','图片'],['decor','装饰'],['type','文字'],['stack','图层']];
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const photo=src=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error('Unable to read image'));i.src=src});
export function prepareStudio(){if(document.getElementById('artStyles'))return;
 const style=document.createElement('style');style.id='artStyles';style.textContent="body.inStudio{overflow:hidden}body.inStudio #overlay{visibility:hidden}\n#studio{--peach:#ffdfc5;--muted:#b5aec2;--rim:#f8e7e21f;position:fixed;z-index:16;inset:0;display:flex;flex-direction:column;background:#0a0c18;color:#f8f2ea;line-height:1.45;font:14px/1.5 system-ui,'PingFang SC','Microsoft YaHei',sans-serif;overscroll-behavior:contain}\n#studio svg{width:19px;height:19px;stroke-width:1.6;pointer-events:none}#studio button{user-select:none;min-height:40px;min-width:36px;font:inherit;gap:7px;cursor:pointer;touch-action:manipulation}#studio button[disabled]{opacity:.4;cursor:default}#studio button:hover:not(:disabled){filter:brightness(1.13)}\n.st-head{height:calc(74px + env(safe-area-inset-top));padding:env(safe-area-inset-top) clamp(20px,4vw,66px) 0;display:flex;align-items:center;gap:20px;border-bottom:1px solid var(--rim);background:#111422;flex-shrink:0}#stTitle{font:550 22px/1.4 system-ui,sans-serif;margin:0 auto 0 6px;letter-spacing:.09em;color:var(--peach)}#stBack{color:#d5cedd}#stBack:after{content:'';height:22px;width:1px;margin-left:16px;background:var(--rim)}.st-steps{display:flex;gap:4px}.st-steps button{border-radius:50%}#studio .st-main,#studio .st-soft{border-radius:10px;min-height:43px;padding:0 18px;line-height:1.2}#studio .st-main{background:linear-gradient(115deg,#ffe2bc,#ffcfc7 58%,#f6ccd7);color:#412434;font-weight:550}#studio .st-soft{background:#fce1d507;border:1px solid #ffdeca40;color:var(--peach);padding:0 10px}\n.st-body{display:grid;grid-template-columns:minmax(0,1fr) clamp(335px,32vw,456px);min-height:0;flex:1}.st-work{position:relative;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:19px;min-width:0;min-height:0;background:radial-gradient(ellipse at 45% 25%,#32263966,transparent 66%),radial-gradient(#d5caef15 .8px,transparent 1px) center/20px 20px,#0c0e1e;overflow:hidden;container-type:size}\n.st-frame{--r:.75;position:relative;width:min(52vw,calc((100vh - 183px)*var(--r)));width:min(calc(100cqw - 80px),calc((100cqh - 94px)*var(--r)));flex:none;isolation:isolate;box-shadow:0 20px 64px #0009,0 0 0 1px #fff2;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}\n#stCanvas{display:block;width:100%;height:auto;cursor:grab;touch-action:none}#stCanvas:active{cursor:grabbing}#stBox{position:absolute;pointer-events:none;outline:1.5px solid #fff;box-shadow:0 0 0 2px #19244170;z-index:3}#stBox i{border-radius:50%;width:7px;height:7px;position:absolute;background:white;box-shadow:0 1px 4px #141020a1}#stBox i:nth-child(1){top:-3px;left:-3px}#stBox i:nth-child(2){top:-3px;right:-3px}#stBox i:nth-child(3){bottom:-3px;left:-3px}#studio #stHandle{position:absolute;right:-16px;bottom:-16px;pointer-events:auto;width:32px;min-width:32px;height:32px;min-height:32px;border-radius:50%;background:#fff9ee;box-shadow:0 2px 10px #060a2140;color:#594335;cursor:nwse-resize;touch-action:none}\n#stHint{font-size:12px;color:#c0b9cd;letter-spacing:.04em;text-align:center;padding:0 8px;flex:none;max-width:100%}.st-side{display:flex;flex-direction:column;background:#141624;border-left:1px solid var(--rim);min-height:0;min-width:0}.st-tabs{display:grid;grid-template-columns:repeat(5,1fr);padding:9px 15px 0;border-bottom:1px solid var(--rim);flex:none}#studio .st-tabs button{border-bottom:2px solid transparent;color:var(--muted);display:flex;flex-direction:column;gap:5px;font-size:13px;padding:10px 0 12px}#studio .st-tabs button[aria-pressed=true]{color:var(--peach);border-color:var(--peach)}.st-scroll{overflow:auto;scrollbar-width:thin;overscroll-behavior:contain;padding:22px clamp(18px,2vw,34px) max(18px,env(safe-area-inset-bottom));-webkit-overflow-scrolling:touch}\n#studio h3{font-size:15px;letter-spacing:.04em;font-weight:500;color:#faf1eb;margin:0 0 15px}#studio .st-tab p{color:var(--muted);font-size:12.5px;line-height:1.8;margin:13px 0 0}.st-themes{display:grid;grid-template-columns:repeat(3,1fr);gap:14px 10px;margin-bottom:20px}#studio [data-theme]{flex-direction:column;gap:7px;color:#cec8d6;font-size:12px;min-width:0}#studio [data-theme] canvas{width:100%;border-radius:6px;display:block;box-shadow:0 0 0 1px #fff1;object-fit:contain}#studio [data-theme][aria-pressed=true] canvas{outline:1.5px solid var(--peach);outline-offset:3px}#studio [data-theme][aria-pressed=true]{color:var(--peach)}.st-two{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:center}#studio .st-tab>.st-soft{width:100%}#studio .st-sub{color:var(--peach);margin-top:10px;text-decoration:underline;text-underline-offset:4px}\n#stGallery{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}#studio #stGallery button{flex-direction:column;gap:4px;border-radius:9px;padding:8px 4px;font-size:12px;color:#dcd6e6;background:#ffffff06;border:1px solid #ffffff0d}#stGallery img{width:min(63px,92%);aspect-ratio:1}#stText{display:block;width:100%;margin:12px 0;border:1px solid #fce1c540;background:#090b1666;min-height:72px;border-radius:9px;resize:vertical;padding:10px 12px;font:16px/1.55 system-ui}#stFont,.st-color{background:#ffffff08;border:1px solid var(--rim);border-radius:8px;padding:6px 11px;height:42px;min-width:0;font-size:14px;color:white}.st-color{display:flex;justify-content:space-between;align-items:center;gap:8px}#stColor{background:none;border:none;min-width:0;padding:0;height:30px;width:40px;cursor:pointer}#stPalette{display:flex;justify-content:space-between;padding:13px 2px 6px}#studio #stPalette button{border:1px solid #fff6;border-radius:50%;min-width:26px;width:26px;height:26px;min-height:26px}#stInspector{margin-top:19px;border-top:1px solid var(--rim);padding:12px 0 0}.st-which{display:flex;align-items:center;gap:8px;margin-bottom:5px}.st-which strong{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:500;margin-right:auto}#studio .st-which button{font-size:13px;color:var(--peach)}#studio #stDelete{color:#ffb3ae}.st-slider{display:grid;grid-template-columns:35px 1fr 49px;gap:10px;align-items:center;min-height:42px;color:#cdc6d7;font-size:13px}.st-slider input[type=range]{appearance:auto;-webkit-appearance:auto;accent-color:var(--peach);border:0;height:25px;width:100%;min-width:0;padding:0;margin:0;background:none;touch-action:pan-y;cursor:pointer}.st-slider output{text-align:right;font-variant-numeric:tabular-nums}#stOrder{margin-top:10px}#stLayers{display:flex;flex-direction:column;gap:6px;max-height:250px;overflow:auto;margin-bottom:12px}#studio #stLayers button{justify-content:flex-start;text-align:left;background:#ffffff06;border:1px solid var(--rim);padding:6px 12px;border-radius:8px;font-size:13px}#studio #stLayers button[aria-pressed=true]{color:var(--peach);border-color:#ffdfc590;background:#f5ccb418}\n#stReview{position:absolute;inset:0;display:grid;place-items:center;padding:16px;background:#06081ad9;backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);z-index:6;overflow:auto}#stReviewBox{text-align:center;background:#151726;border:1px solid #ffdeb733;border-radius:20px;width:min(100%,460px);padding:19px 22px 22px;box-shadow:0 12px 45px #03040b70}#stCheckTitle{font:550 20px/1.4 system-ui,sans-serif;color:var(--peach);margin:0 auto 14px}#stPrint{display:block;width:auto;height:auto;max-width:100%;max-height:calc(100vh - 235px);max-height:calc(100dvh - 235px);margin:auto;object-fit:contain;-webkit-touch-callout:default;user-select:auto;-webkit-user-select:auto}#stCheck{white-space:pre-line;color:#dacdd9;margin:15px auto;font-size:13px}#stReviewBox .st-main{padding:0 10px}\n@media(max-width:760px) and (orientation:portrait){.st-body{display:flex;flex-direction:column}.st-work{flex:1;gap:12px;min-height:132px}.st-side{height:clamp(226px,41vh,440px);height:clamp(204px,41dvh,440px);border-left:0;border-top:1px solid var(--rim)}.st-frame{width:min(90vw,calc((56vh - 91px)*var(--r)));width:min(calc(100cqw - 42px),calc((100cqh - 56px)*var(--r)))}#stHint{font-size:11px;letter-spacing:0}.st-themes{gap:10px 11px;grid-template-columns:repeat(6,minmax(85px,1fr));overflow-x:auto;padding:5px 5px 9px;margin:0 -4px 4px;scrollbar-width:thin;scroll-snap-type:x proximity}#studio [data-theme]{scroll-snap-align:start}#studio .st-tabs button{flex-direction:column;gap:3px;font-size:12px;padding:6px 0 7px}.st-tabs{padding:2px 12px 0}.st-scroll{padding:13px 17px max(20px,env(safe-area-inset-bottom))}#studio h3{margin-bottom:10px;font-size:14px}.st-tab p{margin:10px 0}.st-tab #stGallery{grid-template-columns:repeat(6,1fr);gap:5px}#studio #stGallery button{font-size:10px;padding:4px 0}#studio #stInspector{margin-top:10px;padding:2px 0 0}.st-slider{min-height:38px}#studio .st-which button{min-height:34px}#stText{min-height:55px;height:60px;margin:8px 0}#stLayers{max-height:102px}.st-tab #stPalette{padding-top:10px}}\n@media(max-width:780px),(max-height:525px){.st-head{height:calc(56px + env(safe-area-inset-top));padding:env(safe-area-inset-top) max(12px,env(safe-area-inset-left)) 0;gap:8px}#stBack:after,#stBack span{display:none}#stTitle{margin-left:0;font-size:22px;letter-spacing:.02em}.st-steps{gap:0}#studio #stConfirm{font-size:13px;min-height:36px;padding:0 12px}#studio #stConfirm svg{display:none}#studio .st-steps button{min-width:32px}.st-which{margin:0}#stReviewBox{padding:15px 14px 18px}#stPrint{max-height:calc(100dvh - 214px)}#studio #stReview button{font-size:13px;gap:5px}#studio .st-head svg{width:18px;height:18px}}\n@media(orientation:landscape) and (max-height:525px){.st-body{grid-template-columns:minmax(0,1fr) minmax(274px,45vw)}.st-tabs{padding-top:0}#studio .st-tabs button{padding:6px 0;font-size:11px;gap:3px}.st-frame{width:min(45vw,calc((100vh - 100px)*var(--r)))}#stHint{display:none}.st-scroll{padding:10px 16px}#stReviewBox{display:grid;grid-template-columns:1fr 1fr;max-width:700px;width:100%;gap:9px 20px;align-items:center}#stPrint{grid-column:1;grid-row:1/4;max-height:calc(100dvh - 78px)}#stCheckTitle,#stCheck,#stReviewBox .st-two{grid-column:2;margin:0}#stReviewBox .st-two{grid-template-columns:1fr}}\n\n#studio a.st-main{min-width:36px;font:inherit;gap:7px;white-space:nowrap}#studio a.st-main:hover{filter:brightness(1.1)}#stReviewBox .st-two:has(#stExport[hidden]):has(#stRepair[hidden]):has(#stRetry[hidden]) #stMore{grid-column:1/-1}#stPrint:not([src]){display:none}\n@media(max-width:780px),(max-height:525px){#studio #stReview a.st-main{font-size:13px;gap:5px;padding:0 7px}}\n\n/* Leave the text editor within the visible area when a phone keyboard opens. */\n@media(max-width:760px){#studio.key-open{top:var(--kbd-top,0);height:var(--kbd-height,100dvh);bottom:auto}#studio.key-open .st-work{min-height:0}#studio.key-open #stHint{display:none}#studio.key-open .st-side{height:min(198px,54%)}#studio.key-open #st-type h3,#studio.key-open #st-type>.st-two{display:none}#studio.key-open .st-scroll{padding-top:4px}#studio #stFont{font-size:16px}#stText{scroll-margin-top:6px}#studio .st-tabs button{min-height:46px}#studio #stReviewBox .st-main{padding:0 7px}#studio #stReviewBox .st-soft{padding:0 5px}}\n@media(max-width:370px) and (orientation:portrait){#studio .st-head{gap:4px;padding-inline:8px}#studio #stTitle{font-size:20px}#studio #stConfirm{padding-inline:9px}#studio .st-side .st-tabs{padding-inline:6px}#studio .st-tab #stGallery{grid-template-columns:repeat(4,1fr)}#stCheckTitle{font-size:23px}#stCheck{margin:10px 0;font-size:12px}#stReview{padding:8px}#stReviewBox{padding:14px 12px}#stPrint{max-height:calc(100vh - 192px);max-height:calc(100dvh - 192px)}}\n@media(orientation:landscape) and (max-height:525px){#studio.key-open .st-side{height:100%}#studio.key-open .st-tabs{display:none}.st-head{padding-left:max(12px,env(safe-area-inset-left));padding-right:max(12px,env(safe-area-inset-right))}.st-scroll{padding-right:max(15px,env(safe-area-inset-right))}}\n\n#stTitle{white-space:nowrap}@media(max-width:355px){#studio #stTitle{font-size:18px}#studio #stConfirm{min-width:70px;padding-inline:8px}}\n/* Photo placement stays within reach even when the controls below are scrolled. */\n#stPlacement{flex:none;display:flex;align-items:center;justify-content:space-between;gap:8px;margin:12px 18px 0;padding:7px 8px 7px 13px;background:#ffdfc50c;border:1px solid #ffdfc526;border-radius:12px;color:#fff1e7;font-size:13px}\n#studio #stPlacement[hidden],#studio.st-photo-selected #st-pic h3{display:none}\n#studio #stConvert{min-height:40px;padding:0 14px;font-size:14px;white-space:nowrap}\n#studio .st-photo-add button{white-space:nowrap;padding:0 7px;min-height:46px}\n#studio.st-photo-selected #st-pic p{display:none}\n#studio #stRemoveBG{margin-top:4px;min-height:34px;font-size:13px}\n@media(max-width:780px),(max-height:525px){\n #stPlacement{margin:0;padding:5px 16px;border:0;border-bottom:1px solid var(--rim);border-radius:0}\n #studio #stConvert{font-size:13px;min-height:39px;padding:0 13px}\n #studio.st-photo-selected .st-scroll{padding-top:8px}\n #studio .st-photo-add button{min-height:42px;font-size:13px;gap:5px}\n #studio .st-photo-add svg{width:16px;height:16px}\n}\n\n#studio #stGallery button{touch-action:manipulation}#studio #stGallery img{pointer-events:none;object-fit:contain;min-width:0}#studio #stGallery{grid-template-columns:repeat(4,minmax(0,1fr))}@media(max-width:760px) and (orientation:portrait){#studio #stGallery{grid-template-columns:repeat(6,minmax(0,1fr))}#studio #stGallery button{min-width:0;gap:2px}#studio #stGallery img{width:87%;max-height:46px}}@media(max-width:370px) and (orientation:portrait){#studio #stGallery{grid-template-columns:repeat(4,minmax(0,1fr))}#studio #stGallery img{max-height:39px}}\n";document.head.append(style)}
const renderShell=()=>`<div class="st-head"><button id="stBack" aria-label="返回分享">${icon('back')}<span>返回分享</span></button><div class="st-doc"><h2 id="stTitle">二维码海报</h2><button id="stSaveLocal" type="button" aria-label="保存记录"><span id="stLocalStatus">仅本机</span><span>保存记录</span></button></div><div class="st-steps"><button id="stUndo" aria-label="撤销">${icon('undo')}</button><button id="stRedo" aria-label="重做">${icon('redo')}</button></div><button class="st-main" id="stConfirm">确认设计 ${icon('yes')}</button></div>
<div class="st-body"><div class="st-work"><div class="st-frame"><canvas width="1200" height="1600" id="stCanvas" tabindex="0" aria-label="二维码海报，选中元素后可用方向键移动"></canvas><div id="stBox" hidden><i></i><i></i><i></i><i></i><button aria-label="拖动缩放和旋转" id="stHandle">${icon('rotate')}</button></div></div><p id="stHint">选中后拖动位置，双指或拖动右下角调节大小和角度</p></div>
<aside class="st-side"><div class="st-tabs">${tabs.map(([id,name])=>`<button data-tab="${id}">${icon(id)}${name}</button>`).join('')}</div>
<div id="stPlacement" hidden><span id="stPhotoRole"></span><button id="stConvert" class="st-main"></button></div>
<div class="st-scroll"><div class="st-tab" id="st-template"><h3>选一张冬日底笺</h3><div class="st-themes">${themes.map(([id,name])=>`<button data-theme="${id}"><canvas width="216" height="288"></canvas><span>${name}</span></button>`).join('')}</div><button class="st-soft" data-upload="bg">${icon('pic')}用照片做背景</button><p>切换模板会保留已经添加的照片、装饰和文字。点画面里的文字就能改写。</p></div>
<div class="st-tab" id="st-pic" hidden><h3>选择照片的摆放方式</h3><div class="st-two st-photo-add"><button data-upload="bg" class="st-soft">${icon('pic')}<span id="stBgLabel">设为底图</span></button><button data-upload="img" class="st-soft">${icon('upload')}<span id="stFloatLabel">悬浮图片</span></button></div><input id="stFile" aria-label="选择图片文件" type="file" accept="image/*" hidden><p>底图铺满画面，二维码保留在上方。悬浮图片可拖动、缩放和旋转。照片只在本机处理。</p><button id="stRemoveBG" class="st-sub" hidden>移除底图</button></div>
<div class="st-tab" id="st-decor" hidden><h3>圣诞小物</h3><div id="stGallery"></div><p>点一下添加，再拖到喜欢的位置。</p></div>
<div class="st-tab" id="st-type" hidden><h3>写在画笺上</h3><div class="st-two"><button class="st-soft" id="stAddText">${icon('type')}添加文字</button><button id="stWish" class="st-soft">${icon('decor')}带入祝福</button></div><div id="stTextPanel" hidden><textarea id="stText" maxlength="120" rows="2" placeholder="写点什么…" aria-label="海报文字"></textarea><div class="st-two"><select aria-label="文字字体" id="stFont"><option value="brush">中文行书</option><option value="script">英文花体</option><option value="serif">经典衬线</option><option value="plain">简洁黑体</option></select><label class="st-color">字色<input id="stColor" type="color" value="#fff1da" aria-label="文字颜色"></label></div><div id="stPalette"></div></div></div>
<div class="st-tab" id="st-stack" hidden><h3>图层顺序</h3><div id="stLayers"></div><button id="stTopQR" class="st-soft">二维码置顶</button></div>
<div id="stInspector" hidden><div class="st-which"><strong id="stName"></strong><button id="stCenter">居中</button><button id="stReset">复位</button><button id="stDelete" aria-label="删除所选元素">${icon('del')}</button></div>
<label class="st-slider">大小<input id="stScale" aria-label="元素大小" type="range" min="10" max="360" step="1"><output id="stSize"></output></label>
<label class="st-slider" id="stRotRow">旋转<input id="stAngle" aria-label="旋转角度" type="range" min="-180" max="180" step="1"><output id="stDegree"></output></label>
<div class="st-two" id="stOrder"><button class="st-soft" id="stForward">上移一层</button><button class="st-soft" id="stBackward">下移一层</button></div></div></div></aside></div>
<div id="stReview" hidden><div id="stReviewBox"><h2 id="stCheckTitle">检查二维码中…</h2><img alt="最终二维码海报预览" id="stPrint"><p aria-live="polite" id="stCheck"></p><div class="st-two"><button id="stMore" class="st-soft">${icon('edit')}继续编辑</button><a id="stExport" role="button" class="st-main" download="For-You-Postcard.png" hidden>${icon('save')}<span>保存海报</span></a><button id="stRetry" class="st-main" hidden>重新检查</button><button id="stRepair" hidden class="st-main">二维码置顶</button></div></div></div>`;
const styles={brush:'Brush,"Kaiti SC",KaiTi,"Songti SC",serif',script:'Belle,"Snell Roundhand",Brush,Georgia,serif',serif:'Georgia,"Songti SC",serif',plain:'system-ui,sans-serif'};
import {newId,imageRefs,putPhoto,getPhoto,cleanup} from './projects.js?v=18';
export function openStudio({prior=null,onRecord=null,url,code:previewCode,isCurrent=()=>true,gift,backLabel='返回分享',mobile,wx,notify,bindPNG,releasePNG,leave,afterClose}){
 // Take a private snapshot even if the caller handed us a previous card's preview.
 const code=makeCode(url,previewCode);
 const ui=document.createElement('div');ui.id='studio';ui.setAttribute('role','dialog');ui.setAttribute('aria-modal','true');ui.setAttribute('aria-labelledby','stTitle');ui.innerHTML=renderShell();document.body.append(ui);document.body.classList.add('inStudio');
 const $=id=>ui.querySelector('#'+id),all=s=>[...ui.querySelectorAll(s)],on=(id,fn)=>$(id).onclick=fn,show=(id,yes=true)=>$(id).hidden=!yes,txt=(id,t)=>$(id).textContent=t;
 $('stBack').setAttribute('aria-label',backLabel);$('stBack').querySelector('span').textContent=backLabel;
 ui.querySelector('#st-template h3').textContent=gift?.name?`扫码观看 · 致 ${gift.name}`:gift?'扫码观看圣诞原片':'扫码打开创作首页';
 let H=1600;const paper=$('stCanvas'),ctx=paper.getContext('2d'),art=canvas(W,H),ac=art.getContext('2d'),images={},library=new Map(),before=[],after=[];
 const makeText=(id,text,y,size,font,color)=>({id,type:'text',text,y,x:600,size,font,color,scale:1,rotation:0,ox:600,oy:y});
 let state={theme:'galaxy',background:null,layers:[makeText('title','For You',231,154,'script','#fff1da'),makeText('sub',gift?.name?`致  ${gift.name}`:'星 河 来 信',343,48,'brush','#f3d5c0'),{type:'qr',id:'qr',x:600,y:1070,ox:600,oy:1070,scale:1,rotation:0},makeText('foot',gift?'扫码  ·  看一场圣诞星河':'扫码  ·  写一封星河来信',1451,40,'brush','#f3d5c0')],selected:''};
 let serial=0,tab='template',busy=false,dead=false,checkId=0,needBg=true,raf,prevUpload='',gesture=null,stickerList,checking=false;
 const sel=()=>state.selected==='bg'?state.background:state.layers.find(l=>l.id===state.selected);
 const name=l=>l.type==='qr'?'二维码':l.type==='bg'?'照片背景':l.type==='text'?(l.text.split('\n')[0].slice(0,13)||'文字'):l.name;
 const frameImgs={},fullImgs={},loading={};
 function dimensions(){H=frames[state.theme]?1200:1600;const scale=mobile?.7:1;if(paper.width!==W*scale)paper.width=W*scale;if(paper.height!==H*scale)paper.height=H*scale;ctx.setTransform(scale,0,0,scale,0,0);ui.querySelector('.st-frame').style.setProperty('--r',W/H);if(state.background)keep(state.background)}
 const snapshot=()=>JSON.stringify(state);
 // Bound the decoded images retained only for undo. Active layers are never discarded.
 function trimImages(){
  if(dead)return;const refs=v=>[v.background,...v.layers].filter(l=>l&&['bg','img'].includes(l.type)).map(l=>l.source);
  const live=new Set(refs(state));let pixels=0;
  for(const stack of [before,after])for(let j=stack.length-1;j>=0;j--){
   for(const id of refs(JSON.parse(stack[j])))if(!live.has(id)){
    const im=library.get(id);if(im)pixels+=im.width*im.height;
    if(pixels>(mobile?10000000:30000000)){stack.splice(0,j+1);break}live.add(id)
   }
   if(j>=stack.length)break;
  }
  for(const [id,im] of library)if(id.startsWith('img')&&!live.has(id)){im.width=im.height=1;library.delete(id)}buttons();
 }
 const viewport=window.visualViewport;
 function fitEditor(){if(dead||!viewport)return;const open=document.activeElement===$('stText')&&innerHeight-viewport.height>100;
  ui.classList.toggle('key-open',open);if(open){ui.style.setProperty('--kbd-height',viewport.height+'px');ui.style.setProperty('--kbd-top',viewport.offsetTop+'px');ui.querySelector('.st-scroll').scrollTop=0}
 }
 viewport?.addEventListener('resize',fitEditor);viewport?.addEventListener('scroll',fitEditor);$('stText').addEventListener('focus',fitEditor);$('stText').addEventListener('blur',fitEditor);

 function buttons(){$('stUndo').disabled=!before.length;$('stRedo').disabled=!after.length}
 function remember(s=snapshot()){if(before[before.length-1]!==s)before.push(s);if(before.length>35)before.shift();after.length=0;buttons();if(library.size)Promise.resolve().then(trimImages)}
 function historyMove(a,b){if(!a.length)return;b.push(snapshot());state=JSON.parse(a.pop());dimensions();needBg=true;sync();buttons();render()}
 const bounds=l=>l.type==='qr'?[url.length>350?.92:.75,1.8]:l.type==='bg'?[1,5]:[.1,4];
 function keep(l){const [min,max]=bounds(l);l.scale=clamp(l.scale,min,max);l.rotation=l.type==='qr'?0:((l.rotation+540)%360+360)%360-180;
  if(l.type==='qr'){const m=Math.ceil(l.scale*280)+20;l.x=clamp(l.x,m,W-m);l.y=clamp(l.y,m,H-m)}
  else if(l.type==='bg'){const a=l.rotation*pi/180,c=Math.cos(a),s=Math.sin(a),w=Math.abs(c)*W+Math.abs(s)*H,h=Math.abs(s)*W+Math.abs(c)*H;
   const k=Math.max(w/l.w,h/l.h)*l.scale;const dx=(l.w*k-w)/2,dy=(l.h*k-h)/2;const x=clamp((l.x-600)*c+(l.y-H/2)*s,-dx,dx),y=clamp(-(l.x-600)*s+(l.y-H/2)*c,-dy,dy);l.x=600+x*c-y*s;l.y=H/2+x*s+y*c;l.zoom=k;
  }else{l.x=clamp(l.x,0,W);l.y=clamp(l.y,0,H)}
 }
 function lines(l,g=ctx){g.font=`${l.size}px ${styles[l.font]}`;const rows=[];for(const block of l.text.split('\n')){let line='';for(const ch of block){if(line&&g.measureText(line+ch).width>1000){rows.push(line);line=''}line+=ch}rows.push(line)}return rows}
 function dims(l){if(l.type==='qr')return [560,560];if(l.type==='text'){const rows=lines(l);return [Math.max(90,...rows.map(r=>ctx.measureText(r).width))+24,rows.length*l.size*1.25]}return [l.w,l.h]}
 function qrRect(){const l=state.layers.find(l=>l.type==='qr'),size=Math.round(l.scale*560);return {x:Math.round(l.x-size/2),y:Math.round(l.y-size/2),size}}
 function drawLayer(g,l){g.save();if(l.type==='qr'){
   const {x,y,size}=qrRect();g.shadowColor='#0c06184d';g.shadowBlur=frames[state.theme]?0:27;g.shadowOffsetY=frames[state.theme]?0:8;g.fillStyle='#fff';g.fillRect(x,y,size,size);g.shadowColor='transparent';
   if(g===ctx){g.imageSmoothingEnabled=false;g.drawImage(code,x,y,size,size)}
   else{const k=g.canvas.width/W;g.save();g.setTransform(1,0,0,1,0,0);drawCode(g,code,url,x*k,y*k,size*k);g.restore()}
   g.strokeStyle='#d3ae76';g.lineWidth=3;if(!frames[state.theme])g.strokeRect(x-8,y-8,size+16,size+16);
  }else{g.translate(l.x,l.y);g.rotate(l.rotation*pi/180);const scale=l.type==='bg'?l.zoom:l.scale;g.scale(scale,scale);if(l.type==='text'){
    const rows=lines(l,g);g.fillStyle=state.background&&['title','sub','foot'].includes(l.id)&&['#65343f','#714743'].includes(l.color)?'#fff4df':l.color;g.textAlign='center';g.textBaseline='middle';g.shadowColor=state.theme==='paper'&&!state.background?'#fff7d355':'#100516aa';g.shadowBlur=10;g.shadowOffsetY=3;rows.forEach((r,i)=>g.fillText(r,0,(i-(rows.length-1)/2)*l.size*1.24+(l.font==='script'?l.size*.14:0)));
   }else{const im=library.get(l.source);if(im){g.imageSmoothingEnabled=true;g.imageSmoothingQuality=g===ctx?'medium':'high';g.drawImage(im,-l.w/2,-l.h/2,l.w,l.h)}}}g.restore()}
 function paint(g,high=false){g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.fillStyle='#111426';g.fillRect(0,0,W,H);if(state.background){drawLayer(g,state.background);
   if(!frames[state.theme]){const fade=g.createLinearGradient(0,0,0,H);fade.addColorStop(0,'#090f23b0');fade.addColorStop(.31,'#090f2300');fade.addColorStop(.75,'#090f2300');fade.addColorStop(1,'#090f2399');g.fillStyle=fade;g.fillRect(0,0,W,H)}
  }else if(frames[state.theme]){
   const im=fullImgs[state.theme]||frameImgs[state.theme];if(im)g.drawImage(im,0,0,W,H);
  }else if(high){drawBackdrop(g,state.theme,images)}else{if(needBg){drawBackdrop(ac,state.theme,images);needBg=false}g.drawImage(art,0,0)}for(const l of state.layers)drawLayer(g,l)}
 function outline(){const l=sel();show('stBox',!!l&&l.type!=='bg');if(!l||l.type==='bg')return;const [w,h]=dims(l);Object.assign($('stBox').style,{width:(w*l.scale/W*100)+'%',height:(h*l.scale/H*100)+'%',left:(l.x/W*100)+'%',top:(l.y/H*100)+'%',transform:`translate(-50%,-50%) rotate(${l.rotation}deg)`})}
 function render(){if(dead)return;queueDraft();if(raf)return;raf=requestAnimationFrame(()=>{raf=0;if(dead)return;paint(ctx);outline()})}
 let thumbFrame=0;function previews(){if(thumbFrame||dead)return;thumbFrame=requestAnimationFrame(()=>{thumbFrame=0;if(dead)return;paintPreviews()})}
 function paintPreviews(){for(const [id] of themes){const el=ui.querySelector(`[data-theme="${id}"] canvas`),g=el.getContext('2d');if(frames[id]){el.height=216;const im=frameImgs[id]||fullImgs[id];if(im)g.drawImage(im,0,0,216,216);continue}g.save();g.scale(.18,.18);drawBackdrop(g,id,images);g.restore()}}
 function fetchFrame(id){if(!loading[id])loading[id]=photo(`frame-${id}.webp`).then(im=>{fullImgs[id]=im;if(!dead){previews();render()}return im}).catch(e=>{delete loading[id];throw e});return loading[id]}
 for(const id of Object.keys(frames))photo(`frame-${id}-sm.webp`).then(im=>{if(!dead){frameImgs[id]=im;previews();render()}}).catch(()=>fetchFrame(id).catch(()=>{}));
 const artLoads={};const loadArt=async(key,src)=>{try{const im=await photo(src);if(dead)return;if(im.width>(images[key]?.width||0))images[key]=im;needBg=true;previews();render()}catch{}};
 loadArt('sky','sky-fast.webp');loadArt('end','end-fast.webp');
 
 function refreshFonts(){render()}
 document.fonts?.addEventListener?.('loadingdone',refreshFonts);
 function switchTab(id){tab=id;all('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===id)));for(const [t] of tabs)show('st-'+t,id===t);ui.querySelector('.st-scroll').scrollTop=0;if(id==='decor')gallery();sync()}
 function choose(l,change=true){state.selected=l?.id||'';if(l&&change)switchTab(l.type==='text'?'type':l.type==='qr'?'stack':l.type==='deco'?'decor':'pic');else sync();render()}
 function meters(){const l=sel();if(!l)return;const [a,b]=bounds(l);$('stScale').min=a*100;$('stScale').max=b*100;$('stScale').value=Math.round(l.scale*100);$('stAngle').value=Math.round(l.rotation);txt('stSize',Math.round(l.scale*100)+'%');txt('stDegree',Math.round(l.rotation)+'°')}
 function sync(){const l=sel(),isPhoto=l?.type==='img'||l?.type==='bg';
  show('stPlacement',isPhoto);ui.classList.toggle('st-photo-selected',isPhoto);
  txt('stBgLabel',isPhoto?'上传新底图':'设为底图');txt('stFloatLabel',isPhoto?'添加悬浮图':'悬浮图片');
  if(isPhoto){const bg=l.type==='bg';txt('stPhotoRole',bg?'当前为底图':'当前为悬浮图片');txt('stConvert',bg?'改为悬浮图':'设为底图');}
  show('stRemoveBG',!!state.background);show('stInspector',!!l);show('stTextPanel',l?.type==='text');
  for(const b of all('[data-theme]'))b.setAttribute('aria-pressed',String(!state.background&&b.dataset.theme===state.theme));
  if(l){txt('stName',name(l));show('stRotRow',l.type!=='qr');show('stDelete',l.type!=='qr');show('stOrder',l.type!=='bg');$('stForward').disabled=l===state.layers[state.layers.length-1];$('stBackward').disabled=l===state.layers[0];meters();
   if(l.type==='text'){$('stText').value=l.text;$('stFont').value=l.font;$('stColor').value=l.color}}
  if(tab==='stack'){$('stLayers').replaceChildren();const layers=[...state.layers].reverse();if(state.background)layers.push(state.background);for(const layer of layers){const b=document.createElement('button');b.setAttribute('aria-pressed',String(layer===l));b.textContent=name(layer);b.onclick=()=>choose(layer,false);$('stLayers').append(b)}}
  txt('stHint',l?.type==='qr'?'二维码可拖动和缩放，保持正向便于识别':l?.type==='bg'?'拖动背景调整裁切，双指可放大或旋转':'点选后可拖动，双指或拖动右下角可缩放、旋转');
 }
 function changeTheme(id){remember();const colors=themes.find(t=>t[0]===id),wasSquare=!!frames[state.theme],square=!!frames[id],qr=state.layers.find(l=>l.type==='qr');
  if(square&&!wasSquare){state.labels=state.layers.filter(l=>['title','sub','foot'].includes(l.id));state.layers=state.layers.filter(l=>!state.labels.includes(l))}
  if(!square&&wasSquare){state.layers.unshift(...(state.labels||[]));state.labels=[]}
  if(wasSquare!==square)for(const l of state.layers){if(l.type!=='qr'&&!['title','sub','foot'].includes(l.id)){l.y*=square?.75:4/3;l.oy*=square?.75:4/3}}
  state.theme=id;state.background=null;state.selected='';needBg=true;dimensions();
  const [x,y,d]=frames[id]||[600,1070,560];Object.assign(qr,{x,y,ox:x,oy:y,scale:d/560,initial:d/560});
  if(!square&&id!=='paper'){const key=id==='cabin'?'end':'sky';if((images[key]?.width||0)<1800)artLoads[key]=loadArt(key,key==='end'?'ending-hd.jpg':'galaxy.jpg')}
  if(square)fetchFrame(id).catch(()=>{if(state.theme===id)notify('相框加载较慢，确认时会再尝试加载高清版。')});
  for(const l of state.layers)if(['title','sub','foot'].includes(l.id))l.color=colors[l.id==='title'?2:3];sync();render()
 }
 function add(l){remember();l.ox=l.x;l.oy=l.y;l.scale=1;l.rotation=0;l.id='item'+(++serial);state.layers.push(l);choose(l,false);if(l.type==='text'){$('stText').focus();$('stText').select()}}
 function addWords(content){const l=makeText('',content,frames[state.theme]?Math.max(106,Math.ceil(Array.from(content).length/17)*35+21):563,56,'brush',['paper','candy'].includes(state.theme)&&!state.background?'#65343f':'#fff5de');if(!/[^\x00-\x7F]/.test(content))l.font='script';add(l)}
 function remove(){const l=sel();if(!l||l.type==='qr')return;remember();if(l.type==='bg')state.background=null;else state.layers.splice(state.layers.indexOf(l),1);choose(null)}
 function reorder(l,delta){if(!l||l.type==='bg')return;const i=state.layers.indexOf(l),n=clamp(i+delta,0,state.layers.length-1);if(n!==i){remember();state.layers.splice(i,1);state.layers.splice(n,0,l)}choose(l,false)}
 function transform(fn){const l=sel();if(l){remember();fn(l);keep(l);meters();render()}}
 function gallery(){if(stickerList||busy)return;busy=true;txt('stGallery','正在准备装饰…');try{
   const ornaments=localStickers();if(dead)return;stickerList=ornaments;$('stGallery').replaceChildren();for(const o of ornaments){const b=document.createElement('button'),im=new Image();im.alt='';im.decoding='async';b.append(im,document.createTextNode(o.name));b.setAttribute('aria-label','添加'+o.name);
   let pending=false;
   im.onload=()=>{if(!dead&&pending){pending=false;if(!checking&&tab==='decor')b.click()}};
   im.onerror=()=>{pending=false;b.dataset.failed='1';b.title='重新加载'+o.name};im.src=o.src;
   b.onclick=()=>{try{if(dead||checking)return;if(!im.naturalWidth){pending=true;if(b.dataset.failed){delete b.dataset.failed;im.src=o.src}return}
    if(!library.has(o.id)){const tile=canvas(600,600);tile.getContext('2d').drawImage(im,0,0,600,600);library.set(o.id,tile)}
    const pos=(frames[state.theme]?[[1040,384],[154,809],[205,284],[950,1050],[985,221]]:[[1014,862],[164,1220],[190,766],[1020,1310],[944,367]])[state.layers.filter(v=>v.type==='deco').length%5];add({type:'deco',name:o.name,source:o.id,w:233,h:233,x:pos[0],y:pos[1]})}catch{notify('图案未能载入，请重试')}};$('stGallery').append(b)}
  }catch{stickerList=null;const reload=document.createElement('button');reload.textContent='重新加载装饰';reload.onclick=gallery;$('stGallery').replaceChildren(reload)}finally{busy=false}}
 const colorNames=['雪白','香槟金','粉樱','冰蓝','暗红','墨绿','深蓝'];['#fff9ef','#edc482','#ffafc8','#b9dfff','#802d43','#174336','#101631'].forEach((c,i)=>{const b=document.createElement('button');b.style.background=c;b.setAttribute('aria-label',colorNames[i]);b.onclick=()=>{if(sel()?.type==='text'){remember();sel().color=c;$('stColor').value=c;render()}};$('stPalette').append(b)});
 for(const b of all('[data-tab]'))b.onclick=()=>switchTab(b.dataset.tab);
 for(const b of all('[data-theme]'))b.onclick=()=>changeTheme(b.dataset.theme);
 // Reserve a gap around the actual QR rectangle, including after it has been moved.
 function floatingBox(src){
  const {x,y,size}=qrRect(),gap=22,top=frames[state.theme]?gap:388;
  const slots=[[gap,top,W-2*gap,y-gap-top],[gap,y+size+gap,W-2*gap,H-y-size-2*gap],
   [gap,gap,x-2*gap,H-2*gap],[x+size+gap,gap,W-x-size-2*gap,H-2*gap],
   [gap,gap,W-2*gap,y-2*gap]];
  let best=0,box;
  for(const [left,up,width,height] of slots){
   const ratio=Math.min(width/src.width,height/src.height,390/Math.max(src.width,src.height));
   if(ratio<=best)continue;
   best=ratio;box={x:left+width/2,y:up+height/2,w:src.width*ratio,h:src.height*ratio};
  }
  return box;
 }
 // One history entry per operation. Both modes refer to the same local image.
 function placePhoto(source,label,bg,previous){
  const src=library.get(source);if(!src)return;remember();
  if(previous?.type==='img')state.layers.splice(state.layers.indexOf(previous),1);
  if(previous?.type==='bg')state.background=null;
  const l={source,name:label,scale:1,rotation:0};
  if(bg){
   Object.assign(l,{id:'bg',type:'bg',x:W/2,y:H/2,w:src.width,h:src.height});
   state.background=l;keep(l);
  }else{
   Object.assign(l,{id:'item'+(++serial),type:'img'},floatingBox(src));
   state.layers.push(l);
  }
  l.ox=l.x;l.oy=l.y;choose(l);
 }
 on('stConvert',()=>{const l=sel();if(l?.type==='img'||l?.type==='bg')placePhoto(l.source,l.name,l.type==='img',l)});
 for(const b of all('[data-upload]'))b.onclick=()=>{prevUpload=b.dataset.upload;$('stFile').click()};
 $('stFile').onchange=async e=>{const file=e.target.files?.[0],kind=prevUpload;if(!file)return;e.target.value='';const tmp=URL.createObjectURL(file);$('stConfirm').disabled=true;try{
   if(!file.type.startsWith('image/')&&file.type)throw Error('Not an image');const im=await photo(tmp);if(dead||checking)return;const w=im.naturalWidth,h=im.naturalHeight;if(!w||!h)throw Error('No pixels');const k=Math.min(1,(kind==='bg'?2900:1800)/Math.max(w,h));const src=canvas(Math.max(1,Math.round(w*k)),Math.max(1,Math.round(h*k))),g=src.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,0,0,src.width,src.height);g.getImageData(0,0,1,1);
   im.removeAttribute('src');const id='img'+newId();if(onRecord){status('保存照片…');try{await putPhoto(id,file,src.width,src.height);files.add(id);if(dead){cleanup([id]).catch(()=>{});return}}catch{if(dead)return;lost.add(id);notify('当前浏览器无法保存照片草稿，请及时导出海报。')}}library.set(id,src);
   placePhoto(id,file.name.slice(0,22)||'我的图片',kind==='bg');
  }catch{notify('未能读取照片，请换一张 JPG、PNG 或 WebP 图片。')}finally{URL.revokeObjectURL(tmp);$('stConfirm').disabled=false}};
 on('stUndo',()=>historyMove(before,after));on('stRedo',()=>historyMove(after,before));on('stDelete',remove);on('stRemoveBG',()=>{choose(state.background,false);remove()});
 on('stAddText',()=>addWords('圣诞快乐'));on('stWish',()=>addWords(gift?.wish||'愿你抬头有星光，推门有暖意。'));
 on('stCenter',()=>transform(l=>{l.x=600;l.y=H/2}));on('stReset',()=>transform(l=>{l.x=l.ox;l.y=l.oy;l.scale=l.initial||1;l.rotation=0}));
 on('stForward',()=>reorder(sel(),1));on('stBackward',()=>reorder(sel(),-1));on('stTopQR',()=>reorder(state.layers.find(l=>l.type==='qr'),9999));
 for(const [id,key] of [['stScale','scale'],['stAngle','rotation'],['stColor','color'],['stText','text'],['stFont','font']]){
  const el=$(id);let editing=false;el.oninput=()=>{const l=sel();if(!l)return;if(!editing){remember();editing=true}l[key]=key==='scale'?+el.value/100:key==='rotation'?+el.value:el.value;keep(l);meters();txt('stName',name(l));render()};el.onblur=el.onchange=()=>{editing=false};
 }
 let savingTimer=0,lastState='',hydrating=true,dirty=false;
 const lost=new Set(),files=new Set(imageRefs(prior));
 const status=(label)=>txt('stLocalStatus',label);
 function flush(manual=false){
  clearTimeout(savingTimer);savingTimer=0;
  if(!onRecord||dead||hydrating)return;
  const value=snapshot();if(!manual&&(!dirty||value===lastState))return;
  if(imageRefs({state}).some(id=>lost.has(id))){status('照片未保存');if(manual)notify('本机照片存储不可用，请先导出海报。');return}
  const committed=onRecord({state:JSON.parse(value),serial,tab},manual);
  if(committed){dirty=false;lastState=value;status(manual?'已保存':'已自动保存')}
  else status('未保存');
 }
 function queueDraft(){
  if(hydrating||dead||!onRecord)return;
  if(lastState===snapshot()){dirty=false;return}
  dirty=true;if(savingTimer)return;status('保存中…');savingTimer=setTimeout(()=>flush(),220);
 }
 const hiddenSave=()=>{if(document.hidden)flush()};const leavingSave=()=>flush();
 document.addEventListener('visibilitychange',hiddenSave);window.addEventListener('pagehide',leavingSave);
 on('stSaveLocal',()=>flush(true));
 async function restoreWork(){
  if(!prior){hydrating=false;lastState=snapshot();return}
  const saved=prior.state;status('恢复中…');ui.querySelector('.st-body').inert=true;$('stConfirm').disabled=true;
  try{
   if(!themes.some(t=>t[0]===saved.theme)||saved.layers.filter(l=>l.type==='qr').length!==1)throw Error('Bad layer state');
   const stickers=localStickers();
   for(const l of [saved.background,...saved.layers]){
    if(!l?.source||library.has(l.source))continue;
    let image,w,h;
    if(l.type==='deco'){
     const entry=stickers.find(o=>o.id===l.source);if(!entry)throw Error('Sticker unavailable');image=await photo(entry.src);w=h=600;
    }else{
     const stored=await getPhoto(l.source),path=URL.createObjectURL(stored.blob);
     try{image=await photo(path)}finally{URL.revokeObjectURL(path)}w=stored.w;h=stored.h;
    }
    if(dead)return;const tile=canvas(w,h),brush=tile.getContext('2d');if(l.type!=='deco')brush.imageSmoothingQuality='high';brush.drawImage(image,0,0,w,h);library.set(l.source,tile);
   }
   if(dead)return;
   state=JSON.parse(JSON.stringify(saved));serial=prior.serial||0;needBg=true;dimensions();
   if(frames[state.theme])fetchFrame(state.theme).catch(()=>{});
   else{const key=state.theme==='galaxy'?'sky':'end';artLoads[key]=loadArt(key,key==='sky'?'galaxy.jpg':'ending-hd.jpg')}
   switchTab(tabs.some(([t])=>t===prior.tab)?prior.tab:'template');sync();before.length=after.length=0;buttons();render();lastState=snapshot();status('已恢复');hydrating=false;
  }catch{
   status('恢复未完成');notify('无法读取本机照片或图层。原记录已保留，请返回后重试。');
  }finally{if(!dead&&!hydrating){ui.querySelector('.st-body').inert=false;$('stConfirm').disabled=false}}
 }

 const pts=new Map(),frame=ui.querySelector('.st-frame');
 function point(e){const r=paper.getBoundingClientRect();return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}}
 function hit(p){for(let i=state.layers.length-1;i>=0;i--){const l=state.layers[i],[w,h]=dims(l),a=l.rotation*pi/180,c=Math.cos(a),s=Math.sin(a),x=p.x-l.x,y=p.y-l.y;if(Math.abs(x*c+y*s)<=w*l.scale/2+9&&Math.abs(y*c-x*s)<=h*l.scale/2+9)return l}return state.background}
 const metrics=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2,r:Math.max(2,Math.hypot(b.x-a.x,b.y-a.y)),angle:Math.atan2(b.y-a.y,b.x-a.x)*180/pi});
 function beginDrag(l,handle=false){const [a,b]=pts.values();gesture={l:{...l},p:a,mode:b?'pinch':handle?'handle':'move',m:b?metrics(a,b):metrics(l,a),moved:false}}
 frame.onpointerdown=e=>{if(e.button>0||pts.size>=2)return;e.preventDefault();const p=point(e),handle=!!e.target.closest('#stHandle');frame.setPointerCapture(e.pointerId);pts.set(e.pointerId,p);
  const l=pts.size===2||handle?sel():hit(p);if(!l){choose(null);return}if(state.selected!==l.id)choose(l);beginDrag(l,handle)};
 frame.onpointermove=e=>{if(!gesture||!pts.has(e.pointerId))return;e.preventDefault();pts.set(e.pointerId,point(e));const [a,b]=pts.values(),l=sel(),{l:o,p,m,mode}=gesture;if(!l||l.id!==o.id)return;
  if(!gesture.moved){if(Math.hypot(a.x-p.x,a.y-p.y)<1&&!b)return;gesture.moved=true;remember()}
  if(mode==='move'){l.x=o.x+a.x-p.x;l.y=o.y+a.y-p.y}
  else{const cur=b?metrics(a,b):metrics(o,a);l.rotation=o.rotation+cur.angle-m.angle;l.scale=o.scale*cur.r/m.r;if(b){l.x=o.x+cur.x-m.x;l.y=o.y+cur.y-m.y}}
  keep(l);meters();render()};
 frame.onpointerup=frame.onpointercancel=frame.onlostpointercapture=e=>{if(!pts.delete(e.pointerId))return;if(pts.size&&sel())beginDrag(sel());else gesture=null};
 frame.onwheel=e=>{if(!sel())return;e.preventDefault();transform(l=>l.scale*=Math.exp(-e.deltaY*.0018))};
 function editMore(){checkId++;show('stReview',false);checking=false;releasePNG($('stExport'));$('stPrint').removeAttribute('src');ui.querySelector('.st-body').inert=false;ui.querySelector('.st-head').inert=false;$('stConfirm').focus({preventScroll:true})}
 async function timed(promise,phase){
  const serial=checkId,start=Date.now();let timeout,tick;
  const status=()=>{if(dead||serial!==checkId)return;const elapsed=Math.floor((Date.now()-start)/1000);txt('stCheckTitle',phase);txt('stCheck',elapsed<3?'正在处理，请稍候…':`网络较慢，已等待 ${elapsed} 秒。可以继续编辑，稍后再确认。`);tick=setTimeout(status,1000)};
  status();try{return await Promise.race([promise,new Promise((_,no)=>{timeout=setTimeout(()=>no(Error('Timed out')),50000)})])}finally{clearTimeout(timeout);clearTimeout(tick)}
 }
 async function confirmDesign(){
  if(checking||dead||!isCurrent(url))return;checking=true;const id=++checkId;
  const current=()=>!dead&&id===checkId&&isCurrent(url);
  releasePNG($('stExport'));$('stPrint').removeAttribute('src');show('stReview');show('stRepair',false);show('stExport',false);show('stRetry',false);txt('stCheckTitle','正在检查二维码');txt('stCheck','正在核对海报里的分享链接…');$('stMore').focus({preventScroll:true});ui.querySelector('.st-body').inert=true;ui.querySelector('.st-head').inert=true;
  try{if(frames[state.theme]&&!state.background&&!fullImgs[state.theme])await timed(fetchFrame(state.theme),'正在载入高清底图');if(!current())return;
   const waits=[];
   if(!state.background&&['galaxy','cabin','paper'].includes(state.theme)){
    const key=state.theme==='galaxy'?'sky':'end';
    if(!artLoads[key]&&state.theme==='paper')artLoads[key]=loadArt(key,'ending-hd.jpg');
    if(artLoads[key])waits.push(artLoads[key]);
   }
   if(document.fonts?.load)for(const l of state.layers)if(l.type==='text'&&l.text)waits.push(document.fonts.load(`${l.size}px ${styles[l.font]}`,l.text).catch(()=>{}));
   if(waits.length)await Promise.race([Promise.all(waits),new Promise(ok=>setTimeout(ok,5000))]);
   if(!current())return;
   const k=2,final=canvas(W*k,H*k),c=final.getContext('2d');c.scale(k,k);paint(c,true);const pos=qrRect(),rect={x:k*pos.x,y:k*pos.y,size:k*pos.size};
   let blob;try{
    const photos=!!state.background||state.layers.some(l=>l.type==='img');
    blob=await timed(verifiedPNG(final,url,rect,{current,photos}),'正在核对高清海报中的二维码');
   }finally{final.width=final.height=1}
   if(!current())return;
   txt('stCheckTitle','你的星河画笺');txt('stCheck',`二维码已核对 · ${W*2} × ${H*2} PNG`+(mobile?'\n在系统菜单中选择保存图片，也可以长按海报。':'\n也可右键点击海报，选择「图片另存为」。'));bindPNG($('stExport'),blob,'For-You-Postcard.png',$('stPrint'));show('stExport')
  }catch(error){if(!current())return;
   if(error.name==='QRTargetError'){txt('stCheckTitle','二维码被遮住了');txt('stCheck','请把二维码移到最上层，或放大后重新确认。');show('stRepair');return}
   if(error.name==='QRConflictError'){txt('stCheckTitle','照片里还有另一个二维码');txt('stCheck','请移除或裁掉照片中的旧码，避免朋友扫错。');return}
   txt('stCheckTitle','暂时无法生成海报');txt('stCheck','请检查网络后再试。可以返回继续编辑。');show('stRetry')}
 }
 on('stRepair',()=>{editMore();const qr=state.layers.find(l=>l.type==='qr');reorder(qr,999);if(qr.scale<(qr.initial||1)){qr.scale=qr.initial||1;keep(qr)}render();confirmDesign()});
 on('stMore',editMore);on('stRetry',()=>{editMore();confirmDesign()});on('stConfirm',confirmDesign);on('stBack',leave);
 const keydown=e=>{if(dead)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();checking?editMore():leave();return}
  if(e.key==='Tab'){const focusable=[...(checking?$('stReview'):ui).querySelectorAll('button:not(:disabled),a[href],textarea,select,input,canvas[tabindex]')].filter(v=>v.offsetWidth>0);if(!focusable.length)return;const first=focusable[0],last=focusable[focusable.length-1];if((document.activeElement===first&&e.shiftKey)||(document.activeElement===last&&!e.shiftKey)){e.preventDefault();(e.shiftKey?last:first).focus()}return}
  if(hydrating||checking||e.target.matches('input,textarea,select'))return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?historyMove(after,before):historyMove(before,after);return}
  if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();remove();return}
  if(sel()&&e.key.startsWith('Arrow')){e.preventDefault();const d=e.shiftKey?20:4;transform(l=>{l.x+=e.key==='ArrowLeft'?-d:e.key==='ArrowRight'?d:0;l.y+=e.key==='ArrowUp'?-d:e.key==='ArrowDown'?d:0})}
 };
 document.addEventListener('keydown',keydown,true);$('stBack').focus({preventScroll:true});switchTab('template');changeTheme('knit');requestAnimationFrame(()=>{if(!dead){gallery();if(!document.getElementById('qrCheckModule')){const dep=document.createElement('link');dep.rel='modulepreload';dep.id='qrCheckModule';dep.href='./jsqr.js';dep.setAttribute('fetchpriority','low');document.head.append(dep)}}});before.length=0;buttons();previews();render();restoreWork();
 return {close(){if(dead)return;flush();document.removeEventListener('visibilitychange',hiddenSave);window.removeEventListener('pagehide',leavingSave);if(files.size)cleanup([...files]).catch(()=>{});dead=true;checkId++;releasePNG($('stExport'));document.removeEventListener('keydown',keydown,true);document.fonts?.removeEventListener?.('loadingdone',refreshFonts);cancelAnimationFrame(raf);viewport?.removeEventListener('resize',fitEditor);viewport?.removeEventListener('scroll',fitEditor);for(const [id,im] of library)if(im.tagName==='CANVAS')im.width=im.height=1;library.clear();paper.width=art.width=1;ui.remove();document.body.classList.remove('inStudio');afterClose()}};
}

function localStickers(){
// A set of small enamel-and-gilt illustrations. Each item is a complete, isolated SVG.
const round=n=>+n.toFixed(2), repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const foil='#e8b86e', pale='#fff1ba', cream='#fffbee', ice='#f4fdff';
const gradients={
 gold:['linear','x1="0" y1="0.15" x2="1" y2="0.52"','#bd7630','#ffe09a','#fff8ce','#f0bb67','#c5843b','#ffe599'],
 silk:['linear','x1=".1" y1="1" x2=".32" y2="0"','#935026','#c57830','#ffd477','#fff4c1','#efb954','#a15e28'],
 edge:['linear','x1="0" y1="0" x2=".9" y2="1"','#fcda85','#fff8d4','#c98332','#ffdc8b','#fff1bd'],
 leaf:['linear','x1=".12" y1=".22" x2=".8" y2=".8"','#7ab698','#30806a','#105449','#103c39'],
 green:['linear','x1="0" y1=".35" x2="1" y2=".6"','#508d72','#266751','#114536','#0d322f'],
 pearl:['radial','cx=".31" cy=".25" r=".82"','#ffffff','#fff7ee','#e7cabc','#b27b5c','#f4cfa3'],
 red:['radial','cx=".32" cy=".24" r=".82"','#ffaea6','#f16365','#ce263c','#8b102e','#5c1428','#c45448'],
 rose:['linear','x1="0" y1="0" x2=".5" y2="1"','#ffc9bf','#f68d91','#cd394f','#8e1834'],
 scarlet:['linear','x1="0" y1=".2" x2=".9" y2=".8"','#ff9684','#e54d54','#b52236','#731929','#bb363d'],
 crystal:['linear','x1=".12" y1=".2" x2=".76" y2=".91"','#efffff','#8bb8c6','#fff8ee','#e2f1ff','#b4dceb'],
 fire:['linear','x1=".4" y1="0" x2=".6" y2="1"','#ffefd5','#ffc170','#ffc248','#f48345','#c5442e'],
 wax:['linear','x1="0" y1=".24" x2="1" y2=".24"','#c7946b','#ffe2be','#fff8e5','#ffefd4','#e1b394','#bd805a'],
 roseglass:['radial','cx=".32" cy=".24" r=".82"','#fff6ee','#ffc4cc','#ec849c','#ca4664','#7d213c','#ffaa9c']
};
const paint=c=>gradients[c]?`url(#${c})`:c;
const fill=(c,s,w)=>`fill="${paint(c)}"`+(s?` stroke="${paint(s)}" stroke-width="${w}"`:'');
const p=(d,c,s,w=1)=>`<path d="${d}" ${fill(c,s,w)}/>`;
const l=(d,c,w=1)=>p(d,'none',c,w);
const dot=(x,y,r,c,s,w=1)=>`<circle cx="${x}" cy="${y}" r="${r}" ${fill(c,s,w)}/>`;
const oval=(x,y,a,b,c,s,w=1)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" ${fill(c,s,w)}/>`;
const g=(t,art,alpha=1)=>`<g transform="${t}" opacity="${alpha}">${art}</g>`;
const at=(x,y,a,z=1,r=0)=>g(`translate(${x} ${y}) rotate(${r}) scale(${z})`,a);
const pair=art=>art+g('scale(-1 1)',art);
function piece(id,name,body){
 const defs=Object.entries(gradients).filter(([key])=>body.includes(`url(#${key})`)).map(([key,[type,props,...colors]])=>`<${type}Gradient id="${key}" ${props}>${colors.map((c,i)=>`<stop offset="${round(i/(colors.length-1))}" stop-color="${c}"/>`).join('')}</${type}Gradient>`).join('');
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 240 240"><defs>${defs}</defs><g stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
 return {id,name,src:'data:image/svg+xml;base64,'+btoa(svg)};
}
function glint(x,y,size=8,c='gold',rot=0){return at(x,y,p('M0-12C1-3 2-2 9 0C2 1 1 3 0 12C-1 3-2 1-9 0C-2-2-1-3 0-12Z',c,c===cream?null:foil,.8),size/12,rot)}
const glints=(...stars)=>stars.map(q=>glint(...q)).join('');
const flecks=(...pts)=>pts.map(([x,y,r=1.9,c=foil])=>dot(x,y,r,c)).join('');
function berry(x,y,r,c='red'){
 return at(x,y,dot(0,0,12,c,'edge',.86)+p('M-8-4Q-6-11 1-9Q-3-8-5-5Q-7-2-8-4Z','#fff1d7')+l('M4 9Q9 7 10 2','#e79b69',.8)+p('M4 6l1 2 2-1-1 2-3 1Z','#712237'),r/12);
}
function blade(color='leaf'){
 const d='M0 0Q-10-13-29-13Q-22-26-40-40Q-25-44-32-69Q-17-66-15-86Q-4-87 0-106Q6-88 21-86Q14-70 34-69Q25-46 40-42Q20-27 30-13Q10-16 0 0Z';
 return p(d,color,'edge',1.7)+g('translate(0 0)',p('M0-3Q-14-19-27-14Q-19-26-37-40Q-23-46-30-67Q-16-65-14-84Q-4-86 0-102Q-6-49 0-3Z','#b1dec0'),.19)+l('M0 2Q-7-50 0-98M-3-45Q-16-41-29-59M-3-28Q-13-32-29-34M-2-65Q-8-71-12-78M-2-58Q10-59 25-66M-3-39Q10-39 27-51M-2-22Q10-29 20-26','#d9bf78',1.5)+l('M-6-48Q-16-49-22-58M2-51Q9-52 17-57','#88b995',1.1);
}
function holly(){
 return at(117,139,at(0,0,blade('green'),1.08,35)+at(2,4,blade('leaf'),1.11,-52)+at(12,-2,blade('leaf'),.92,104)+l('M-23 42Q1 33 12-9','edge',4)+l('M-19 39Q0 28 11-6','#8d582d',1.35)+berry(18,-16,16.5)+berry(-13,-10,19)+berry(8,11,20)+glint(1,-12,9,cream,13),1.03,-7)+glints([105,41,10],[39,156,11],[184,69,6],[165,196,9])+flecks([88,57,2],[182,86],[49,170,2.4],[134,200],[176,192,1.3],[55,55]);
}
function bowArt(){
 const tail=p('M-8 3C-25 26-23 71-70 90L-42 89L-35 111C-9 91-19 47 9 14Z','silk','edge',1.6)+l('M-8 9C-26 39-23 76-59 87M-34 102C-17 79-20 46-6 30',pale,1.3);
 const wing=p('M-5-9C-34-45-76-62-86-43Q-101-20-86 17C-74 34-45 24-14 15L0 3Z','silk','edge',2)+p('M-80 21C-73 15-58-4-5 2Q-45 32-71 24Q-77 24-80 21Z','#99511f','#d6a054',1)+p('M-83-41Q-99-18-82 16C-67-4-31-7-8 0Q-64-29-83-41Z','gold')+l('M-78-42Q-65-51-18-15M-84 14C-70-9-31-10-9 0M-69 21Q-45 21-27 11','#fff5c3',1.8)+l('M-81-34Q-67-23-48-19M-56-15Q-25-13-7-4','#b87538',1.4);
 return pair(tail)+pair(wing)+p('M-13-10Q-2-18 13-10Q18 1 12 14Q0 20-13 13Q-18 4-13-10Z','gold','#ad7032',1.7)+l('M-11-7Q-7-12 6-11M10-6Q14 2 9 11',cream,1.8)+glint(-6,-8,6,cream);
}
function bow(){return at(119,94,bowArt(),1.04,-10)+glints([44,132,8],[175,42,11],[206,129,7],[94,184,8])+flecks([59,43,2],[187,34,2],[200,142],[28,142],[51,164,2.5])}
function snowCrystal(){
 const ray=p('M-3.5-14L-3-78L-9-88L0-103L9-88L3-78L3.5-14Z','crystal','#6f939f',1.7)+pair(p('M0-64L-18-83L-23-81L-21-75L-3-56ZM0-45L-26-64L-30-62L-28-57L-1-36Z','crystal','#84a2ab',1.65)+l('M-25-60L-2-43M-19-78L-3-63',ice,1.5))+p('M0-80L-4-88L0-96L4-88Z','#fffefb')+l('M0-20V-73',ice,1.8)+p('M0-59L-4-52L0-45L4-52Z','gold','#c38e4e',1.2);
 const between=p('M0-25L-10-42L0-69L10-42Z','none','#cc9754',2.4)+p('M0-30L-7-42L0-61L7-42Z','crystal',pale,1.5)+dot(0,-76,3.5,'gold','#d09f5f',1.25)+glint(0,-91,7,'gold');
 return repeat(6,i=>g(`rotate(${i*60+30})`,between))+repeat(6,i=>g(`rotate(${i*60})`,ray))+repeat(6,i=>g(`rotate(${i*60})`,p('M0-10L-9-21L0-39L9-21Z','crystal','#b7a27b',1.3)+p('M0-16L-4-22L0-33L4-22Z',ice)))+dot(0,0,13.5,'gold','#a87441',1.6)+dot(0,0,9,'pearl',cream,1.2)+glint(-3,-4,6,cream);
}
function comet(){
 const star=p('M0-47L9-12L38-23L18 0L34 27L7 13L-5 46L-13 12L-41 23L-20-1L-35-30L-8-13Z','gold','#c4914d',1.7)+p('M0-40L0 0L-6-10ZM32-19L0 0L9-9ZM27 22L0 0L12 2ZM-4 36L0 0L4 10ZM-34 19L0 0L-12 9ZM-29-24L0 0L-15-3Z',pale)+glint(0,0,22,cream,8);
 return p('M18 190C56 123 104 104 174 85Q86 90 18 190Z','rose','#b9744b',1.15)+p('M19 177Q64 92 164 80C87 78 46 114 19 177Z','gold','#bf8246',1.4)+p('M46 193Q74 142 162 95Q79 122 46 193Z','gold','#ca8953',1.5)+l('M34 136Q74 85 131 80M74 177Q110 132 153 112','#ca8e56',1.6)+at(178,81,star,1.05,12)+glints([92,61,14],[67,85,7],[147,149,13],[118,170,7],[43,182,7],[192,143,7],[27,150,9])+flecks([86,79,1.9],[75,69,1.4],[135,166,2.3],[166,147],[133,60],[116,74,2.5],[92,170],[36,201,2.4],[55,205],[62,192,1.2],[184,132]);
}
function bell(){
 return dot(0,-46,10,'none','#ae6936',6)+dot(0,-46,10,'none',pale,2.5)+p('M-49 38C-24 13-42-41 0-43C42-41 24 13 49 38Q0 58-49 38Z','gold','#ae6c35',1.7)+l('M-32 15Q0 6 32 15M-35 22Q0 13 35 22','#a8662e',2.3)+l('M-31 17Q0 8 31 17',pale,1.7)+p('M-23 6Q-20-34-4-36Q-16-22-14 5Z',pale)+p('M16-27Q24-10 22 7L28 10Q29-16 16-27Z','#bf7933')+glint(0,-8,14,'gold')+l('M0-18V2M-7-8H7','#b5783c',1.3)+oval(0,39,50,13,'silk','#9f5a21',1.6)+oval(0,42,43,8,'#794023',pale,1.3)+dot(0,46,10,'gold','#b0702d',1.1)+glint(-19,-23,7,cream);
}
function bells(){return at(82,128,bell(),.95,24)+at(154,138,bell(),1,-18)+at(119,71,bowArt(),.51,-6)+glints([42,70,12],[197,66,9],[122,194,7])+flecks([54,53],[197,83],[134,201,2.5],[30,78,1.5])}
function pineFan(len=96,n=10){
 let a=l(`M0 8Q-3-42 0-${len}`,'#a67838',3.6);
 for(const sign of [-1,1])for(let i=0;i<n;i++){
  const t=i/n,base=round(-t*len*.78-3),x=round(sign*(29-19*t+2*Math.sin(i))),y=round(base-(.72+.26*t)*len*.35);
  a+=p(`M-1 ${base}Q${round(.39*x)} ${base-16} ${x} ${y}Q${round(.55*x)} ${base-4} -1 ${base+6}Z`,['#24614f','#1e554c','#4d8f73','#326f57'][(i+(sign>0?2:0))%4],'#83ad82',.86);
 }
 return a+l(`M-2 6Q-4-30-1-${len}`,foil,1.4);
}
function sprig(){return at(56,190,at(0,0,pineFan(100),1.14,10)+at(17,-14,pineFan(118),1.37,39)+at(30,-22,pineFan(),1.28,75)+l('M-17 13Q33-17 101-118','gold',5)+l('M-17 13Q33-17 101-118',pale,1.2)+l('M31-27Q98-20 117-60M25-32Q0-90 33-111','#d19b50',2.6)+berry(114,-58,10)+berry(97,-41,9)+berry(87,-49,7)+berry(31,-110,12)+berry(14,-90,9)+berry(32,-89,7)+at(18,-17,bowArt(),.39,17),1,-4)+glints([186,69,10],[84,49,7],[157,187,8],[23,147,7])+flecks([174,81],[159,59,2.3],[97,35],[179,176],[29,160])}
function deer(){
 const antlers='M171 76Q161 50 137 50Q116 50 103 27M137 50Q125 45 124 25M149 53Q139 49 140 33M112 38Q102 38 95 32M175 74Q183 56 171 44Q159 31 164 16M174 48Q188 40 188 27M166 37Q156 34 153 26M180 59Q195 53 202 39';
 const body='M60 122C68 109 92 112 112 112Q139 111 156 80C146 79 134 69 133 62Q147 60 158 70Q165 64 179 68Q186 70 191 77L211 81Q216 86 207 91Q194 99 180 96L166 116Q163 138 141 144Q129 150 112 145Q91 139 81 145Q68 159 54 160L38 177L20 190Q17 188 24 179L46 153Q49 148 59 143Q51 132 60 122Z';
 return l(antlers,'#aa6e39',4.4)+l(antlers,'edge',3.2)+l('M171 75Q166 52 141 50M179 62Q185 53 199 43',pale,1.8)
 +p('M58 126Q44 128 37 109Q44 112 49 111Q58 111 67 122Z','gold','#a66a38',1.6)
 +p('M86 132Q79 157 70 167Q64 169 61 194L55 209Q49 207 52 198L54 173Q51 167 56 162L69 135Z','silk','#9c6335',1.6)
 +p('M138 131Q150 140 168 139L183 161L183 173Q178 172 172 161L161 151Q133 156 125 141Z','silk','#9c6335',1.6)
 +p(body,'gold','#b16e33',1.8)+p('M156 80Q151 79 139 66Q149 67 158 74Z','#c38052')
 +p('M179 94Q169 106 165 117Q161 135 144 140Q154 128 157 111Q163 100 179 94Z',pale)
 +p('M151 132Q160 122 178 120Q185 119 189 124L211 141L218 152Q214 156 207 147L182 132Q178 131 159 142Q148 149 138 142Z','gold','#ae7039',1.6)
 +p('M140 142Q155 145 182 126L208 144L182 130Q152 152 140 142Z',pale)
 +p('M163 75Q166 59 173 56L178 70Z','gold','#aa703e',1.5)+dot(181,80,2.45,'#552c23')+dot(181.6,79.4,.74,cream)+p('M205 80L212 81Q216 85 209 87L205 86Z','#884025')
 +l('M61 125Q72 113 89 116M166 84Q171 89 178 90',cream,1.8)+flecks([83,123,2.35,cream],[96,126,1.75,cream],[106,120,1.6,cream],[89,133,1.5,pale],[115,125,2.2,cream])
 +p('M151 90Q154 105 172 105L168 114Q153 114 143 100Z','scarlet',pale,1.3)+p('M151 98C135 86 108 78 85 97Q96 90 86 82C120 65 136 86 151 98Z','scarlet','edge',1.35)+dot(158,114,5.6,'gold','#ad6a29',1.2)+glint(156,111,3.5,cream)
 +glints([26,125,8],[62,72,14],[102,179,12],[198,183,10],[120,174,5],[221,57,6])+flecks([63,87],[77,63],[110,194,2.1],[81,176],[206,172],[198,102]);
}
function bauble(){
 const cap=l('M120 12V30M121 37C135 24 102 21 113 37Q120 45 128 35','#b37537',3.2)+l('M120 12V29',pale,1.3)+p('M101 56L103 39Q120 32 137 39L139 56L132 52L125 57L119 52L111 57L105 52Z','gold','#b27332',1.6)+l('M108 42L107 51M115 40L114 51M122 40L122 49M130 41L131 51','#c18239',1.5);
 const panel=pair(p('M0-74C-38-56-49 48 0 75C-35 58-60-42 0-74Z','gold')+l('M-68-34Q-36-9 0-37M-68 29Q-39 8 0 35','edge',2.5)+l('M-72-24Q-37 2 0-28M-73 21Q-37 0 0 27',pale,1.1)+dot(-48,-16,3,'pearl',pale)+dot(-43,14,3,'pearl',pale)+glint(-56,-2,9,'gold'));
 return dot(120,129,78,'roseglass','gold',2.8)+at(120,129,panel)+at(120,129,snowCrystal(),.34,8)+p('M62 89Q74 64 103 61Q81 70 72 88Q67 97 62 89Z','#ffefdf')+l('M60 151Q73 188 103 196M146 194Q177 186 191 153','#ffbfaf',2.3)+cap+at(121,46,bowArt(),.29,7)+glints([47,51,10],[190,69,13],[204,162,10],[56,103,7,cream],[96,63,6,cream],[46,190,6])+flecks([195,85],[57,62],[28,161,2.3],[36,183],[180,197,2.1]);
}
function poinsettia(){
 const petal=(color,c2)=>p('M0 0C-8-9-27-25-20-48C-16-61-5-72 0-89C7-71 26-65 24-42Q23-26 0 0Z',color,'edge',1.35)+p('M0-4Q-14-43 0-83Q9-66 14-60Q-2-59 0-4Z',c2)+l('M0-3Q-7-19-2-76M-4-44L-12-55M-3-36L13-52','#fac59c',1.25);
 return at(120,120,repeat(5,i=>g(`rotate(${i*72+28})`,blade(i%2?'green':'leaf')))+repeat(6,i=>at(0,0,petal('scarlet','#cb3c41'),1.04,60*i-8))+repeat(5,i=>at(0,0,petal('rose','#ed6063'),.72,i*72+20))+repeat(7,i=>g(`rotate(${i*360/7})`,dot(0,-11,5.6,'gold','#a65e2b',.8)))+dot(0,0,7,'pearl','#c47a37',1.2)+glint(1,-2,8,cream),.99,5)+glints([36,58,8],[204,88,10],[174,202,9],[63,204,7])+flecks([185,65],[80,27],[198,148],[47,190],[148,22]);
}
function moon(){
 const lower='M139 26C92 46 78 91 97 137Q127 196 205 151C178 238 58 226 37 138Q20 46 139 26Z';
 return p(lower,'gold','#b57439',2)+l('M174 183Q119 218 68 173Q39 147 43 108Q48 57 113 35',pale,2.5)+l('M120 39Q65 74 92 138Q114 189 173 169','#ce8c43',2)+l('M88 188C55 149 55 120 63 82M68 98Q84 106 76 125M66 125Q50 107 56 95M73 151Q75 129 84 128M74 151Q52 139 52 121M88 169Q81 157 89 147M95 175Q117 186 137 187','#ac6b3b',1.45)+l('M139 26C145 36 155 30 155 43V66','#bb8041',1.9)+l('M139 25C146 35 156 30 156 43V65',pale,.85)+dot(155,48,3.45,'pearl','#c38643',1.35)+dot(155,57,1.85,'gold','#b47841',.7)+at(155,93,p('M0-33L8-10L31-10L13 5L20 29L0 15L-20 29L-13 5L-31-10L-8-10Z','roseglass','edge',2.6)+p('M0-27L0 0L-7-9ZM22-7L0 0L9-7ZM15 22L0 0L9 5ZM-14 22L0 0L0 11ZM-22-7L0 0L-11 3Z',pale)+glint(0,0,12,cream),.96,9)+glints([120,139,9],[194,57,11],[196,121,8],[85,179,8,cream],[29,77,9],[59,185,6])+flecks([120,86,2.2],[173,140],[130,56,2.7],[211,139,2.1],[42,170],[76,54,2,cream]);
}
function candle(){
 return at(118,180,oval(0,6,82,18,'gold','#b06e31',1.5)+oval(0,3,75,12,'#a8652b',pale,1.7)+oval(0,2,63,8,'#7f4523')+p('M-37-97Q0-109 37-97L37 0Q0 14-37 0Z','wax','#b27d49',2.35)+p('M-37-95Q-27-98-28-72Q-22-56-18-90Q-15-96-9-88L-7-56Q0-44 1-57L3-87Q10-94 16-86L21-72Q26-68 28-86L37-96Q3-107-37-95Z','#fff5dc','#e7c189',1.4)+oval(0,-96,37,8,'#ffedbb','#d09953',1.3)+oval(1,-96,23,4,'#d79a46')+l('M2-95Q6-102-4-112','#4c3221',3.5)+p('M0-101Q-21-105-15-126Q-10-141 3-160Q0-150 13-132Q25-108 0-101Z','fire','#c68238',1.5)+p('M0-104Q-11-109-3-125L1-140Q2-126 8-118Q10-109 0-104Z',cream)+glints([-35,-127,10],[35,-138,6],[55,-87,12],[-54,-73,6])+flecks([-33,-143],[19,-151],[45,-117],[-61,-93]),1)+at(110,189,at(0,0,blade(),.77,-71)+at(6,-2,blade('green'),.68,56)+at(8,-3,blade('leaf'),.72,89)+berry(-12,0,11)+berry(8,5,13)+berry(1,-14,10),1,-6)+glints([184,137,8],[45,123,8],[177,201,7]);
}
function gift(){
 const box=p('M-72-45H72V56Q72 61 67 61H-67Q-72 61-72 56Z','green','edge',2)+l('M-64-25V53H64V-25','#bda16b',1.8)+p('M-14-33H14V61H-14Z','gold','#c07f37',1.4)+p('M-75-53Q-80-53-80-48V-22H80V-48Q80-53 75-53Z','leaf','edge',1.8)+p('M-16-53H16V-22H-16Z','gold','#cb8739',1.5)+l('M-75-46H-18M19-46H75','#badebd',1.4)+pair(at(39,10,p('M0-24L4-5L17 0L4 5L0 24L-4 5L-17 0L-4-5Z','gold',pale,1.1)+glints([12,-15,5],[-12,15,5])+flecks([-14,-13],[14,17]),.95));
 const redbow=bowArt().split('url(#silk)').join('url(#scarlet)').split('url(#gold)').join('url(#rose)').split('#99511f').join('#801830');
 return at(116,141,box+at(0,-54,redbow,.74,2),1,-6)+glints([34,63,10],[43,37,5],[202,56,10],[214,153,9],[21,171,8])+flecks([49,75],[191,41],[32,150],[210,141],[149,29]);
}
return [
 piece('holly','冬青',holly()),piece('bow','金丝带',bow()),piece('snowflake','雪花',at(120,120,snowCrystal(),1.02,9)),
 piece('comet','流星',comet()),piece('bells','铃铛',bells()),piece('sprig','松枝',sprig()),
 piece('deer','金鹿',deer()),piece('bauble','圣诞球',bauble()),piece('poinsettia','圣诞红',poinsettia()),
 piece('moon','弯月',moon()),piece('candle','烛光',candle()),piece('gift','礼盒',gift())
];

}
