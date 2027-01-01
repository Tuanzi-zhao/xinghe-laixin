const node=id=>document.getElementById(id),hero=node('hero'),recipient=node('recipient'),tree=node('scene'),sign=node('salute');
const light=document.createElement('i'); light.className='tree-light';tree.append(light);
export function titleInk(){
 const s=node('name').value.trim()||'You';recipient.textContent=s;recipient.classList.toggle('han',/[^a-zA-Z\s]/.test(s));recipient.style.transform='';
 let w=sign.offsetWidth*.75-(recipient.getBoundingClientRect().left-sign.getBoundingClientRect().left);
 if(w>0){const k=Math.min(1,w/recipient.offsetWidth);recipient.style.transform=`translateY(${recipient.classList.contains('han')?'-.08em':'0'}) scale(${k})`}
}
function position(){
 if(!tree.offsetWidth)return;const mobile=innerWidth<=900;
 const H=mobile?hero.offsetHeight*.95:Math.min(.87*innerHeight,.54*innerWidth),W=H*16/9;
 const x=hero.offsetLeft+(hero.offsetWidth-W)*(mobile?.577:.68)+W*.534,y=hero.offsetTop+(hero.offsetHeight-H)*.5+H*.104;
 tree.style.setProperty('--sx',x+'px');tree.style.setProperty('--sy',y+'px');titleInk();
}
if(window.ResizeObserver){new ResizeObserver(position).observe(tree)}window.addEventListener('resize',position);document.fonts.ready.then(position);if(document.fonts.addEventListener)document.fonts.addEventListener('loadingdone',position);node('name').addEventListener('input',titleInk);position();
export function sealLetter(){
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return Promise.resolve();
 const c=document.createElement('canvas');c.id='trail';document.body.append(c);const d=Math.min(devicePixelRatio,2);c.width=innerWidth*d;c.height=innerHeight*d;const g=c.getContext('2d');g.scale(d,d);
 const p=light.getBoundingClientRect(),mark=document.querySelector('.postmark').getBoundingClientRect();let x=p.left,y=p.top,ex=mark.left+mark.width*.67,ey=mark.top+mark.height*.48;
 if(y<0){x=0;y=15}const s=performance.now();node('compose').classList.add('sent');
 function line(t){const u=1-t;return [u*u*u*x+3*u*u*t*(x+innerWidth*.43)+3*u*t*t*(ex-innerWidth*.4)+t*t*t*ex,u*u*u*y+3*u*u*t*(y+innerHeight*.32)+3*u*t*t*(ey+innerHeight*.08)+t*t*t*ey]}
 return new Promise(resolve=>{function draw(stamp){const t=Math.min(1,(stamp-s)/840);g.clearRect(0,0,innerWidth,innerHeight);g.globalCompositeOperation='lighter';let k=Math.min(t*1.52,1);for(let a=0;a<190;a++){const q=k-(a/190)*.64;if(q<0)continue;const [X,Y]=line(q);const w=1-a/190;g.globalAlpha=w*w*(t>.69?Math.max(0,(1-t)/.31):1);g.fillStyle=a%2?'#fff7cd':'#ffa6c9';g.beginPath();g.arc(X+Math.sin(a*37.4)*a*.12,Y+Math.cos(a*5.01)*a*.09,a<2?3:1.8*Math.random()+.3,0,Math.PI*2);g.fill()}
 const [X,Y]=line(k);g.globalAlpha=Math.min(1,(1-t)*3.2);const glow=g.createRadialGradient(X,Y,0,X,Y,28);glow.addColorStop(0,'#fffff8');glow.addColorStop(.16,'#fff1c3d0');glow.addColorStop(1,'#f983bc00');g.fillStyle=glow;g.fillRect(X-28,Y-28,56,56);g.fillStyle='#fff9d4';g.fillRect(X-16,Y-.5,32,1);g.fillRect(X-.5,Y-16,1,32);
 if(t<1)requestAnimationFrame(draw);else{node('compose').classList.remove('sent');c.remove();resolve()}}requestAnimationFrame(draw)})
}
