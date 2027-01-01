import {previewFile,onEdge,unavailable,available,supported,retryEdge} from './routes.js?v=19';
import {getRecord,records,newId,deleteRecord,putRecord} from './projects.js?v=18';
import {titleInk,sealLetter} from './stationery.js?v=11';
import {drawLetter,loadLetter} from './letter.js?v=13';
import {exportFilm,sourceURL} from './export.js?v=20';
import {createETA} from './eta.js?v=18';
const $=id=>document.getElementById(id), show=(id,on=true)=>{$(id).hidden=!on}, text=(id,s)=>{$(id).textContent=s};
const ios=/iP(hone|ad|od)/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1), wx=/MicroMessenger/i.test(navigator.userAgent), mobile=ios||/Android|Mobile|HarmonyOS|OpenHarmony/i.test(navigator.userAgent);
const base=location.origin+location.pathname, empty={name:'',wish:''};
const segment=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
const parts=s=>segment?Array.from(segment.segment(s),x=>x.segment):Array.from(s);
const clean=(s,max)=>parts(s.normalize('NFC').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/gu,' ').trim()).slice(0,max).join('');
const pack=g=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify([g.name,g.wish])))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
function unpack(h){if(h==='#film')return empty;if(!/^#v1\.[A-Za-z0-9_-]{1,2200}$/.test(h))return null;try{const [n,w]=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(h.slice(4).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));if(typeof n!=='string'||typeof w!=='string')return null;const name=clean(n,12),wish=clean(w,40);return name&&wish?{name,wish}:null}catch{return null}}
const giftURL=g=>g?base+(g.name?'#v1.'+pack(g):'#film'):base;
let gift=null,mine=false,toastTime,file=null,objectURL='',job=null,progress=0,failed=false,opener,opened='',generation=0;
const movie=$('movie'),player=$('player'),ink=$('ink').getContext('2d'),sample=$('sample').getContext('2d');
for(const g of [ink,sample]){g.scale(1.5,1.5);g.imageSmoothingQuality='high'}
const named=()=>!!gift?.name;
const quality=$('quality'),saveQuality=$('saveQuality');
let hd=true,mode='',intended=false,slowTimer=0,requestId=0,letterReady=false;
quality.value='auto';saveQuality.value='hd';
const resolution=()=>hd?'1080p':'720p';
const weak=()=>navigator.connection?.saveData||['2g','slow-2g','3g'].includes(navigator.connection?.effectiveType);
const preferred=()=>quality.value==='auto'?(weak()?'lite':'play'):quality.value;
const mediaURL=m=>m==='hd'||m==='sd'?sourceURL(named(),m==='hd'):(named()?'film':'original')+'-'+m+'.mp4';
const position=()=>seekTo!==null?seekTo:movie.currentTime||0;
function changeStream(m,t=position(),resume=intended||!movie.paused){
 if(!gift)return;
 requestId++;intended=false;busy(false);movie.pause();mode=m;seekTo=t>0?t:null;
 show('movieError',false);movie.preload='metadata';movie.src=previewFile(mediaURL(mode));
 if(resume)playAt(t);else update();
}
quality.onchange=()=>changeStream(preferred());
saveQuality.onchange=()=>{
 if(!gift||hd===(saveQuality.value==='hd'))return;
 const restart=!!(job||file||failed);resetExport();hd=saveQuality.value==='hd';if(restart)startExport();else tips();
};
$('cancelSave').onclick=()=>{resetExport();tips();closeSheet();notify('已暂停。再次保存时可复用已下载的素材。')};

function notify(s){clearTimeout(toastTime);text('toast',s);show('toast');toastTime=setTimeout(()=>show('toast',false),3200)}
const ideas=['愿你每个下雪的夜晚，都有一盏灯等你回家。','想和你一起，把明年的第一场雪也看完。','愿你收到的第一份圣诞礼物，是个好消息。','隔着很远的冬天，送你一场粉色的雪。','愿你所念的人，刚好也在想你。','Merry Christmas, my favourite person.','愿你有热可可，有拥抱，有人陪你慢慢走。'];let choice=0;
function count(id,n){const el=$(id);const c=parts(el.value);if(c.length>n)el.value=c.slice(0,n).join('');text(id+'Count',`${Math.min(n,c.length)} / ${n}`);show('validation',false)}
for(const [id,max] of [['name',12],['wish',40]]){const el=$(id);el.oninput=e=>{if(!e.isComposing)count(id,max)};el.oncompositionend=()=>count(id,max)}
$('name').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('wish').focus()}};
$('inspire').onclick=()=>{$('wish').value=ideas[choice++%ideas.length];count('wish',40);$('inspire').querySelector('svg').animate?.([{transform:'rotate(0)'},{transform:'rotate(180deg)'}],{duration:350})};
$('letter').onsubmit=async e=>{e.preventDefault();if($('compose').classList.contains('sent'))return;const name=clean($('name').value,12),wish=clean($('wish').value,40);if(!name||!wish){$(!name?'name':'wish').focus();text('validation',!name?'先写下对方的名字吧。':'写一句祝福，或点「换一句」找找灵感。');show('validation');return}const g={name,wish};if(!unpack('#v1.'+pack(g))){text('validation','组合符号太多，减少几个表情后再试。');show('validation');return}const gen=generation;document.activeElement?.blur();loadLetter(g).catch(()=>{});await sealLetter();if(gen!==generation)return;noteDraft(false,g);history.pushState({made:true,work:project},'',giftURL(g));present(g,true);};
$('watchOriginal').onclick=()=>{history.pushState({original:true},'',giftURL(empty));present(empty,false);playAt(0)};
$('return').onclick=()=>{if(named()){$('name').value=mine?gift.name:'';$('wish').value=mine?gift.wish:'';count('name',12);count('wish',40)}history.replaceState({},'',base);present(null)};
const setIcon=(id,icon,label)=>{$(id).querySelector('use').setAttribute('href','#'+icon);$(id).setAttribute('aria-label',label)};
let estimate=null,estimateTimer=0;
function stopEstimate(){clearTimeout(estimateTimer);estimate=null;show('timeEstimate',false)}
function tickEstimate(){if(!job||!estimate)return;tips();estimateTimer=setTimeout(tickEstimate,1000)}
function resetExport(){stopEstimate();job?.abort();job=null;progress=0;failed=false;file=null;if(objectURL)URL.revokeObjectURL(objectURL);objectURL='';$('downloadFile').removeAttribute('href');$('openFile').removeAttribute('href')}
function present(g,isAuthor=false){
 const version=++generation;requestId++;intended=false;letterReady=false;mode='';closeSheet();resetExport();movie.pause();hideBig();show('movieError',false);busy(false);movie.removeAttribute('src');movie.load();ink.clearRect(0,0,1280,720);sample.clearRect(0,0,1280,720);gift=g;mine=isAuthor;seekTo=null;show('compose',!g);show('result',!!g);window.scrollTo(0,0);document.title=g?.name?`送给${g.name}的圣诞星河 · For You`:'星河来信 · For You';
 if(g){const equal=r=>r?.film&&r.gift?.name===g.name&&r.gift?.wish===g.wish;
  const prev=getRecord(history.state?.work);project=(equal(prev)?prev:records().find(equal))?.id||'';
  show('keepFilm',named());text('keepFilm',getRecord(project)?.saved?'已保存记录':'保存记录')
 }else if(!$('name').value&&!$('wish').value)project='';
 refreshWorks();if(!g){titleInk();return}
 $('return').querySelector('span').textContent=mine?'修改祝福':'我也写一封';
 text('dedication',named()?(mine?`写给 ${g.name} 的圣诞星笺`:`${g.name}，有一封星河来信`):'一棵从星光里长出的圣诞树');
 $('save').querySelector('span').textContent=mobile?'保存到相册':'下载视频';text('howto',mobile?'如何保存到相册？':'在手机上保存');
 show('still',mine);changeStream(preferred(),0,false);
 if(named()){
  if(mine)fallbackText(sample);
  loadLetter(g).then(()=>{if(version!==generation)return;letterReady=true;sample.clearRect(0,0,1280,720);drawLetter(sample,46,g);update()}).catch(()=>{if(version===generation)fallbackText(sample)});
 }
 update();tips();
}
// Remain readable while font subsets cross a slow connection, even if video is unavailable.
function fallbackText(ctx){
 if(!named())return;ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowBlur=18;ctx.shadowColor='#ffb880';
 ctx.fillStyle='#ffe1a9';ctx.font='54px "Kaiti SC",KaiTi,serif';ctx.fillText(gift.name,831,68,440);
 const words=parts(gift.wish),n=words.length>15?Math.ceil(words.length/2):words.length;
 ctx.font='46px "Kaiti SC",KaiTi,serif';ctx.fillStyle='#fff1e9';
 ctx.fillText(words.slice(0,n).join(''),831,words.length>n?140:158,620);if(words.length>n)ctx.fillText(words.slice(n).join(''),831,198,620);ctx.restore();
}
function showCard(){if(!named())return;if(!letterReady){sample.clearRect(0,0,1280,720);fallbackText(sample)}show('still')}
function route(){
 const direct=new URL(location.href).searchParams.get('diy')==='1';
 if(artSession){const previous=artSession.from;closeArt();if(!direct&&location.href===previous)return}
 const g=unpack(location.hash);
 if(!g&&location.hash){notify('链接不完整，请重新复制整条链接。');history.replaceState({},'',base);present(null);return}
 if(direct&&history.state?.artwork&&generation&&giftURL(g)===(opened==='share'?showing:giftURL(gift))){startArt(opened==='share'?$('designQR'):g?$('filmDIY'):$('homeDIY'),true);return}
 present(g,!!(history.state?.made&&g?.name));
 if(!g){const draft=getRecord(history.state?.work);if(draft?.gift&&!draft.film){project=draft.id;$('name').value=draft.gift.name;$('wish').value=draft.gift.wish;count('name',12);count('wish',40);titleInk();refreshWorks()}}
 if(mine){$('name').value=g.name;$('wish').value=g.wish;count('name',12);count('wish',40)}
 if(direct){const restored=!!history.state?.artwork;if(!restored)history.replaceState({...history.state},'',giftURL(g));startArt(g?$('filmDIY'):$('homeDIY'),restored)}
}
window.addEventListener('popstate',route);
let paintId,fadeTime,lastPaint=-1,wasPlaying=false,seekTo=null;
function busy(on){
 player.classList.toggle('waiting',on);show('loader',on);
 if(!on){clearTimeout(slowTimer);slowTimer=0;return}
 if(slowTimer)return;
 const id=requestId;
 slowTimer=setTimeout(()=>{
  slowTimer=0;if(!gift||id!==requestId||!intended)return;
  if(recover())return;
  if(named()&&movie.readyState<2)showCard();
  text('movieError',mode==='lite'?'网络较慢，轻点暂停后可重试':'网络较慢，可以切换到省流模式');show('movieError');reveal();
 },mode==='play'?4200:7400);
}
function recover(){
 const noFrame=movie.readyState<2&&quality.value==='auto'&&mode==='play';
 if(onEdge(movie.getAttribute('src'))&&(movie.error||noFrame||mode==='lite'||quality.value!=='auto')){
  unavailable();const resume=intended||!movie.paused;changeStream(noFrame&&!movie.error?'lite':mode,position(),resume);
  if(resume)notify('正在切换播放线路，保存画质不变');return true;
 }
 if(quality.value!=='auto'||mode!=='play')return false;
 const resume=intended||!movie.paused;
 changeStream('lite',position(),resume);
 if(resume)notify('已切换到省流播放，保存画质不变');return true;
}
function reveal(){player.classList.remove('quiet');clearTimeout(fadeTime);if(!movie.paused)fadeTime=setTimeout(()=>{if(!movie.paused&&!slowTimer)player.classList.add('quiet')},2500)}
function update(){const t=position();if(!isFinite(t))return;$('scrub').value=t;text('time','00:'+String(t>=48.47?49:Math.floor(t)).padStart(2,'0'));if(named()&&(t>=40.5||lastPaint>=40.5)){ink.clearRect(0,0,1280,720);if(letterReady)drawLetter(ink,t,gift);else if(t>=41.5)fallbackText(ink)}lastPaint=t;}
function paint(){if(movie.paused)return;if(Math.abs(movie.currentTime-lastPaint)>.022)update();paintId=requestAnimationFrame(paint)}
function state(){const on=!movie.paused&&!movie.ended;player.classList.toggle('playing',on);setIcon('toggle',on?'pause':'play',on?'暂停':'播放');$('hit').setAttribute('aria-label',on?'暂停视频':'播放视频');cancelAnimationFrame(paintId);reveal();if(on)paint();else{busy(false);update()}}
function playbackError(){
 if(!gift||!movie.getAttribute('src')||recover())return;
 intended=false;requestId++;movie.pause();busy(false);state();if(named())showCard();
 text('movieError',mode==='lite'?'视频暂时无法载入，轻点画面重试':'加载失败，轻点重试或切换到省流模式');show('movieError');
}
function playAt(t){
 if(!gift)return;
 const id=++requestId;busy(false);show('movieError',false);intended=true;
 if(movie.error){seekTo=t??position();movie.load()}
 if(typeof t==='number'){if(movie.readyState>=1){seekTo=null;movie.currentTime=t}else seekTo=t}
 busy(true);movie.play().catch(e=>{
  if(id!==requestId||!intended)return;
  if(e.name==='NotAllowedError'||e.name==='AbortError'){intended=false;busy(false);state();if(e.name==='NotAllowedError')notify('轻点画面即可播放')}
  else playbackError();
 });
}
function pauseNow(){intended=false;requestId++;busy(false);movie.pause();state()}
function toggle(){if(movie.paused||movie.ended)playAt(movie.ended?0:undefined);else pauseNow()}
$('hit').onclick=()=>{if(player.classList.contains('quiet'))reveal();else toggle()};$('toggle').onclick=toggle;
$('previewEnd').onclick=()=>{showCard();playAt(40.4);if(!movie.paused&&movie.readyState>=3&&!movie.seeking)show('still',false)};
movie.onloadedmetadata=()=>{if(!gift)return;if(seekTo!==null){movie.currentTime=seekTo;seekTo=null}update()};
movie.onplay=state;movie.onpause=()=>{if(movie.paused&&!movie.error){intended=false;state()}};
movie.onplaying=()=>{if(movie.paused||!gift||movie.seeking)return;intended=true;busy(false);show('movieError',false);show('still',false);state()};
movie.onended=()=>{intended=false;state();update();hideBig()};
movie.onseeked=()=>{if(!movie.paused&&movie.readyState>=3){show('still',false);show('movieError',false);busy(false)}update()};
movie.ontimeupdate=update;movie.onwaiting=()=>{if(!movie.paused&&intended)busy(true)};
movie.onerror=()=>{if(movie.error)playbackError()};
$('scrub').onpointerdown=()=>{wasPlaying=!movie.paused;pauseNow()};$('scrub').oninput=e=>{show('still',false);const t=Number(e.target.value);if(!movie.readyState){seekTo=t;movie.preload='auto'}else{seekTo=null;movie.currentTime=t}reveal()};$('scrub').onchange=()=>{if(wasPlaying)playAt();wasPlaying=false};player.onmousemove=e=>{if(e.buttons===0&&!mobile)reveal()};
function big(on){document.body.classList.toggle('bigview',on);player.classList.toggle('expanded',on);setIcon('expand',on?'min':'full',on?'退出全屏':'全屏');reveal()}
function hideBig(){if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});big(false)}
$('expand').onclick=()=>{if(player.classList.contains('expanded')){hideBig();return}big(true);if(player.requestFullscreen&&!ios&&!mobile&&innerWidth>900&&innerWidth>=innerHeight)player.requestFullscreen().catch(()=>{});};document.addEventListener('fullscreenchange',()=>big(!!document.fullscreenElement));
function dialog(kind,title){if(!opened)opener=document.activeElement;opened=kind;text('sheetTitle',title);show('overlay');show('sharing',kind==='share');show('saving',kind==='save');show('library',kind==='library');$('sheet').classList.toggle('library-open',kind==='library');$('sheet').scrollTop=0;$('dismiss').focus({preventScroll:true})}
function closeSheet(){closeAlbum();restoreAddress();show('overlay',false);if(opened)opener?.focus?.({preventScroll:true});opened=''}
$('dismiss').onclick=closeSheet;$('overlay').onclick=e=>{if(e.target===$('overlay'))closeSheet()};document.onkeydown=e=>{if(studio)return;if(artSession){if(e.key==='Escape')leaveArt();if(e.key==='Tab'){e.preventDefault();($('artRetry').hidden||document.activeElement===$('artRetry')?$('artCancel'):$('artRetry')).focus()}return}if(e.key==='Escape'){opened?closeSheet():hideBig()}if(e.key==='Tab'&&opened){const list=[...$('sheet').querySelectorAll('button,a[href],input,select')].filter(x=>x.offsetWidth>0);const first=list[0],last=list[list.length-1];if((document.activeElement===first&&e.shiftKey)||(document.activeElement===last&&!e.shiftKey)){e.preventDefault();(e.shiftKey?last:first).focus()}}};
let studio=null,showing='',cardData=null,siteView=null;
function restoreAddress(){if(!siteView)return;if(history.state?.previewSite){history.replaceState(siteView.state,'',siteView.href);document.title=siteView.title}siteView=null}
const preparePNG=async url=>{
 if(cardData?.url===url)return cardData;
 if(!window.qrcode)throw Error('QR is not available');
 const {makeCode,verifiedPNG}=await import('./qr-tools.js?v=18');const canvas=makeCode(url);
 const blob=await verifiedPNG(canvas,url,undefined,{current:target=>showing===target&&opened==='share'});
 if(cardData?.url===url)return cardData;
 const data={url,blob,canvas};if(url===showing)cardData=data;return data;
};
function qrPreview(){
 const url=showing,download=$('quickQR');$('qr').replaceChildren();releasePNG(download);download.setAttribute('aria-disabled','true');
 try{const qr=window.qrcode(0,'M');qr.addData(url);qr.make();const im=new Image();im.alt='用手机扫一扫打开';im.src=qr.createDataURL(7,28);$('qr').append(im);
  if(typeof HTMLCanvasElement!=='undefined')preparePNG(url).then(({blob})=>{if(url===showing&&im.isConnected){bindPNG(download,blob,url===base?'For-You-QR.png':`For-You-${gift?.name?.replace(/[^a-z0-9\u3400-\u9fff-]/gi,'')||'Film'}-QR.png`,im);download.removeAttribute('aria-disabled')}}).catch(()=>{if(im.isConnected)text('qrTip','暂未生成高清图片，请长按或右键保存当前二维码。')});
 }catch{if(!window.qrcode)text('qr','二维码准备中…');else text('qr','二维码生成失败，请先复制链接。')}
}
$('qrScript').addEventListener('load',()=>{if(opened==='share')qrPreview()});
$('qrScript').addEventListener('error',()=>{if(opened==='share')text('qr','二维码未加载，请先复制链接。')});
const homeTitle='星河来信 · For You';
function sharing(site=!gift){
 site=site||!gift;
 if(!site)restoreAddress();
 if(site&&gift&&!siteView){siteView={href:location.href,state:history.state,title:document.title};history.replaceState({previewSite:true},'',base);document.title=homeTitle}
 const url=showing=site?base:giftURL(gift);
 const switching=opened==='share';if(!switching)dialog('share',site?'分享网站':'分享这支视频');
 text('sheetTitle',site?'分享网站':'分享这支视频');show('shareTargets',!!gift);
 $('targetSite').setAttribute('aria-pressed',String(site));$('targetFilm').setAttribute('aria-pressed',String(!site));
 text('shareText',site?'朋友打开后可以自己制作，不含你的姓名和祝福。':named()?'拿到链接或二维码的人都能看到名字和祝福。':'把这场圣诞星河，送给想念的人。');
 text('scanWhat',site?'扫码打开网站':named()?'扫码观看 · '+gift.name:'扫码观看原片');
 $('linkText').value=url;qrPreview();show('nativeShare',!!navigator.share);show('guideShare',!navigator.share);show('sendGuide',false);
 $('mailGift').href='mailto:?subject='+encodeURIComponent(site?homeTitle:document.title)+'&body='+encodeURIComponent(url);
 text('guideText',wx?(site&&gift?'点「复制链接」发给朋友，分享的只有网站首页。':'点微信右上角「···」，选择「发送给朋友」。也可以复制完整链接发给对方。'):'当前浏览器没有系统分享菜单，可复制链接粘贴到聊天窗口，或用邮件转发。');
 text('guideShare',wx?'微信转发':'转发方式');
 text('qrTip',mobile?'可在系统菜单中保存图片，也可以长按二维码。':'选一款圣诞模板，或用自己的照片做海报');
}
$('targetSite').onclick=()=>sharing(true);$('targetFilm').onclick=()=>sharing(false);
$('guideShare').onclick=()=>{if(wx&&gift&&showing===base)copyURL();show('sendGuide',$('sendGuide').hidden)};
// A real anchor keeps the download attached to the user's click. Only the
// mobile system file sheet and WeChat's long-press flow need an override.
function releasePNG(a){
 const url=a.getAttribute('href');if(url?.startsWith('blob:')){if(a.dataset.used)setTimeout(()=>URL.revokeObjectURL(url),30000);else URL.revokeObjectURL(url)}delete a.dataset.used;
 a.removeAttribute('href');a.onclick=null;a.onkeydown=null;
}
let albumOwner=null;
function closeAlbum(){
 if(!albumOwner)return;
 const owner=albumOwner;albumOwner=null;show('album',false);$('albumImage').removeAttribute('src');$('albumDownload').removeAttribute('href');
 if(owner.isConnected)owner.focus({preventScroll:true});
}
$('albumClose').onclick=closeAlbum;
$('album').onclick=e=>{if(e.target===$('album'))closeAlbum()};
document.addEventListener('keydown',e=>{if(!albumOwner)return;if(e.key==='Escape'||e.key==='Tab'){e.stopImmediatePropagation();e.preventDefault();if(e.key==='Escape')closeAlbum();else (document.activeElement===$('albumClose')?$('albumDownload'):$('albumClose')).focus()}},true);
function printImage(owner,blob,name){
 if(!owner.isConnected||!owner.href)return;
 albumOwner=owner;show('album');const img=$('albumImage'),a=$('albumDownload');img.src=a.href=owner.href;a.download=name;
 text('albumHint',wx?'长按大图，选择「保存图片」。如未出现菜单，请在系统浏览器中打开。':'长按图片，选择「存储到照片」或「保存图片」。');
 $('albumClose').focus({preventScroll:true});
 if(wx&&typeof FileReader==='function'){
  const reader=new FileReader();reader.onload=()=>{if(albumOwner===owner&&owner.href===a.href)img.src=reader.result};reader.readAsDataURL(blob);
 }
}
if(mobile)$('quickQR').querySelector('span').textContent='保存到相册';
function bindPNG(a,blob,name,im){
 releasePNG(a);a.download=name;a.href=URL.createObjectURL(blob);im.src=a.href;
 if(mobile&&a.querySelector('span'))a.querySelector('span').textContent='保存到相册';
 a.onkeydown=e=>{if(e.key===' '){e.preventDefault();a.click()}};
 a.onclick=e=>{
  if(mobile&&navigator.share&&navigator.canShare){try{
   const f=new File([blob],name,{type:'image/png'});
   if(navigator.canShare({files:[f]})){
    const origin=a.href;const request=navigator.share({files:[f]});e.preventDefault();
    request.catch(err=>{if(err.name!=='AbortError'&&origin===a.href&&a.isConnected&&(a.id==='stExport'||opened==='share'))printImage(a,blob,name)});return;
   }
  }catch{ /* Use the original local image or download if file sharing is blocked. */ }}
  if(mobile&&(wx||ios)){e.preventDefault();printImage(a,blob,name);return}
  a.dataset.used='1';notify(mobile?'已请求下载，请在相册或「下载」中查看。':'已请求下载 PNG，也可右键另存图片。');
 };
}
$('designQR').onclick=()=>startArt($('designQR'));
$('homeDIY').onclick=()=>startArt($('homeDIY'));
$('filmDIY').onclick=()=>startArt($('filmDIY'));
let artSession=null;
function leaveArt(){if(history.state?.artwork)history.back();else closeArt()}
function closeArt(){
 closeAlbum();const current=artSession;artSession=null;show('artGate',false);studio?.close();studio=null;
 for(const node of [document.querySelector('header'),document.querySelector('main'),$('overlay')])node.inert=false;
 current?.button.focus({preventScroll:true});
}
function startArt(button,restored=false,explicitId=null){
 if(artSession||$('compose').classList.contains('sent'))return;
 const url=opened==='share'?showing:giftURL(gift);if(!movie.paused)pauseNow();
 const chosen=url===base?null:unpack(new URL(url).hash);
 if(url!==base&&!chosen){notify('链接不完整，请重新生成视频。');return}
 const matches=r=>r&&(url===base?(!r.film&&!r.gift&&r.art):(r.film&&r.gift&&giftURL(r.gift)===url));
 const specified=getRecord(explicitId||(restored?history.state?.poster:null));const same=getRecord(project);
 const row=matches(specified)?specified:matches(same)?same:records().find(r=>r.art&&matches(r));
 artSession={button,url,gift:chosen,key:row?.id||newId(),art:row?.art,from:restored?url:location.href,attempt:0};
 if(!restored)history.pushState({...history.state,poster:artSession.key,artwork:true},'',base+'?diy=1'+new URL(url).hash);
 for(const node of [document.querySelector('header'),document.querySelector('main'),$('overlay')])node.inert=true;
 loadArtEditor(artSession);
}
function ensureQR(retry){
 if(window.qrcode)return Promise.resolve();
 return new Promise((resolve,reject)=>{
  const initial=$('qrScript');const fresh=retry||!!initial.dataset.failed;
  const script=fresh?document.createElement('script'):initial;
  const done=()=>window.qrcode?resolve():reject(Error('Missing QR encoder'));
  script.addEventListener('load',done,{once:true});script.addEventListener('error',()=>reject(Error('QR not loaded')),{once:true});
  if(fresh){script.src='./qr.js?v=16';script.addEventListener('load',()=>{if(opened==='share')qrPreview()},{once:true});document.head.append(script)}
 });
}
async function loadArtEditor(session){
 const {url}=session,attempt=++session.attempt;
 show('artGate');show('artRetry',false);text('artStatus','正在打开二维码设计器…');$('artCancel').focus({preventScroll:true});
 let timer;
 try{
  const resources=Promise.all([(attempt===1?import('./studio.js?v=18'):import('./studio.js?v=18&retry='+attempt)).then(async m=>{await m.prepareStudio();return m}),import('./qr-tools.js?v=18'),ensureQR(attempt>1)]);
  const [module,tools]=await Promise.race([resources,new Promise((_,fail)=>{timer=setTimeout(()=>fail(Error('Editor timeout')),15000)})]);
  if(artSession!==session||attempt!==session.attempt)return;
  const code=cardData?.url===url?cardData.canvas:tools.makeCode(url);
  const backLabel=opened==='share'?'返回分享':gift?'返回视频':'返回首页';
  studio=module.openStudio({url,code,gift:session.gift,isCurrent:target=>artSession===session&&target===session.url,prior:session.art,onRecord:(value,manual)=>saveArt(session,value,manual),mobile,wx,notify,bindPNG,releasePNG,backLabel,leave:leaveArt,afterClose:()=>{studio=null}});
  show('artGate',false);
 }catch(error){
  if(artSession!==session||attempt!==session.attempt)return;
  console.error('Editor unavailable',error);$('studio')?.remove();document.body.classList.remove('inStudio');
  text('artStatus','二维码设计器暂时没能打开，请重新加载。');show('artRetry');$('artRetry').focus({preventScroll:true});
 }finally{clearTimeout(timer)}
}
$('artCancel').onclick=leaveArt;$('artRetry').onclick=()=>{if(artSession)loadArtEditor(artSession)};
$('shareTop').onclick=()=>sharing(true);$('shareGift').onclick=()=>sharing(false);$('linkText').onclick=()=>{$('linkText').select()};
async function copyURL(){const url=opened==='share'?showing:giftURL(gift);try{await navigator.clipboard.writeText(url);notify(url===base?'网站链接已复制，不含个人祝福':'视频链接已复制，可以粘贴到微信了')}catch{sharing(url===base);$('linkText').select();$('linkText').setSelectionRange(0,$('linkText').value.length);let ok=false;try{ok=document.execCommand('copy')}catch{}notify(ok?'链接已复制':'请长按已选中的链接复制')}}
$('copy').onclick=$('copySave').onclick=copyURL;$('nativeShare').onclick=async()=>{try{await navigator.share({title:showing===base?homeTitle:document.title,url:showing})}catch(e){if(e.name!=='AbortError'){show('sendGuide');notify('请用复制链接分享。')}}};
function canSend(){try{return !!(file&&navigator.share&&navigator.canShare?.({files:[file]}))}catch{return false}}
$('whileSaving').onclick=()=>sharing(false);
function wire(){
 const data=estimate?.bytes?.(),active=!!(job&&data?.total&&data.loaded<data.total);show('wireRate',active);show('whileSaving',!!job);
 if(!active)return;
 const {loaded,total,bytesPerSecond:b}=data,speed=b>1000000?`${(b/1e6).toFixed(1)} MB/s`:b>0?`${Math.max(1,Math.round(b/1000))} KB/s`:'测速中';
 text('wireRate',`${packLoaded&&hd?'本机素材 · ':supported?(available()?'深圳 · ':'备用 · '):''}${(loaded/1e6).toFixed(1)} / ${(total/1e6).toFixed(1)} MB  ·  ${speed}`);
}
function stage(){const d=estimate?.bytes?.();return !named()||(d?.total?d.loaded<d.total:progress<58)?'下载 '+resolution()+' 素材':'合成 '+resolution()+' 视频'}
function tips(){text('helper',failed?'保存未完成，仍可播放、分享或重试。':job?`${stage()} · ${progress}%`+(estimate?' · '+estimate.text():'') :file?`${resolution()} 完整视频已就绪 · ${(file.size/1e6).toFixed(1)} MB` :'可直接播放和分享，保存时再制作 '+resolution()+' 视频。');if(opened==='save')saveSheet()}
let importing=false,packLoaded=false;
$('packOpen').onclick=()=>$('packFile').click();
$('packFile').onchange=async e=>{
 const input=e.target,zip=input.files?.[0];input.value='';if(!zip||importing||!gift)return;
 const version=generation;importing=true;$('packOpen').disabled=true;
 text('packStatus','正在校验高清素材包…');
 try{
  const {installPack}=await import('./assets.js?v=20');
  await installPack(zip,p=>text('packStatus',`正在校验高清素材包 · ${p}%`));packLoaded=true;
  text('packStatus','已导入高清素材，可在本页重复使用。');
  if(version!==generation||!gift||file||!hd)return;
  if(job&&estimate?.bytes().loaded>=estimate?.bytes().total)return;
  resetExport();startExport();
 }catch(error){text('packStatus',error.message?.includes('素材包')?error.message:'未能导入，请选择完整的 For-You-HD.zip。当前下载不受影响。')}
 finally{importing=false;$('packOpen').disabled=false;if(opened==='save')saveSheet()}
};
function startExport(){if(job||file||!gift)return;failed=false;const current=new AbortController();job=current;progress=1;estimate=createETA({personal:named(),hd,mobile});tickEstimate();exportFilm(gift,p=>{if(job!==current||progress>=p)return;progress=p;tips()},current.signal,hd,data=>{if(job===current)estimate?.sample(data)}).then(f=>{if(job!==current)return;stopEstimate();file=f;objectURL=URL.createObjectURL(file);$('downloadFile').href=objectURL;$('downloadFile').download=f.name||`For-You-${resolution()}.mp4`;$('openFile').href=objectURL;job=null;progress=100;tips()}).catch(e=>{if(job!==current)return;console.error('MP4 export failed',e);stopEstimate();current.abort();failed=true;job=null;tips()})}
function saveSheet(){wire();show('packTools',hd&&!file&&!packLoaded);const ready=!!file,native=canSend();if(opened!=='save')dialog('save','保存视频');text('sheetTitle',failed?'换一种方式保存':ready?'视频已准备好':job?stage():'保存到相册');show('progress',!!job);show('timeEstimate',!!job);if(job)text('timeEstimate',estimate?.text()||'正在估算下载时间…');show('shareFile',native);show('downloadFile',ready);show('retry',failed||(!job&&!file));show('copySave',wx||failed||mobile&&!native);show('openFile',ready&&mobile);show('cancelSave',!!job);$('progress').setAttribute('aria-valuenow',String(progress));$('progress').querySelector('i').style.width=progress+'%';$('progress').querySelector('span').textContent=progress+'%';
 const instructions=ios?'在系统分享菜单中选择「存储视频」，即可在照片中查看。':'下载 MP4 后，在相册的「下载」或「视频」中查看。';
 const alt=ios?'如果下载到了「文件」，打开视频，轻点分享，再选「存储视频」。':'如果相册里没有，请到文件管理的「下载」文件夹打开视频。';
 text('saveText',job?`请保持网页打开。网速慢时可先发专属链接或二维码，视频会继续制作。`:failed?'重试时会复用已下载的部分。若仍未完成，请复制链接，用系统浏览器打开。':!mobile?'下载后即可播放，也可以用手机扫描分享二维码，在手机上保存。':ios&&!native?'点「下载 MP4 文件」保存到「文件」，再打开视频，轻点分享，选择「存储视频」。':instructions);
 text('saveNote',wx?(mobile?'微信内无法下载时，点右上角「···」，选择「在浏览器打开」。也可复制本页链接，在 '+(ios?'Safari':'系统浏览器')+' 打开。':'微信内无法下载时，请复制完整链接，在电脑浏览器中打开。'):ready&&mobile&&(!ios||native)?alt:'');
 $('shareFile').querySelector('span').textContent=ios?'打开分享菜单，存储视频':'用其他应用保存或分享';text('retry',failed?'重试生成':'制作可保存的视频');$('downloadFile').className=native&&ios?'secondary':'primary';}
async function sendFile(){try{await navigator.share({files:[file]})}catch(e){if(e.name!=='AbortError'){saveSheet();notify('系统暂不支持，请下载 MP4 文件。')}}}
$('shareFile').onclick=sendFile;$('retry').onclick=()=>{retryEdge();startExport()};$('howto').onclick=()=>{if(!mobile)sharing();else saveSheet()};$('save').onclick=()=>{if(!file){if(!failed)startExport();saveSheet();return}if(ios&&canSend()){sendFile();return}if(!wx){$('downloadFile').click();if(!mobile)notify(`已请求下载 For-You-${resolution()}.mp4`)}if(mobile||wx)saveSheet()};
// A single slow drift of the same warm, blue and white points as the film.
const dust=$('dust'),dc=dust.getContext('2d');let motes=[],cw,ch,tick=0;
function size(){const d=Math.min(devicePixelRatio||1,mobile?1.5:2);cw=innerWidth;ch=innerHeight;dust.width=cw*d;dust.height=ch*d;dc.setTransform(d,0,0,d,0,0);motes=Array.from({length:Math.floor(cw*ch/3700)},()=>[Math.random()*cw,Math.random()*ch,Math.random()**3*1.55+.35,Math.random()*6.28]);}
function drift(ms=0){if(ms&&(document.hidden||studio||opened||!movie.paused)){if(!reduced)requestAnimationFrame(drift);return}if(ms===0||ms-tick>50){tick=ms;dc.clearRect(0,0,cw,ch);for(const [x,y,r,p] of motes){const a=x+Math.sin(ms*.0005+p)*12,b=(y+ms*.009*r)%ch;dc.fillStyle=p<2?'#ffc3cc':p<4?'#c4d8ff':'#ffe0b7';dc.globalAlpha=.31+.24*Math.sin(ms*.00074+p);dc.beginPath();dc.arc(a,b,r,0,Math.PI*2);dc.fill();if(r>1.7){dc.fillRect(a-r*3,b-.34,r*6,.7);dc.fillRect(a-.34,b-r*3,.7,r*6)}}}if(!reduced)requestAnimationFrame(drift)}
// Check cached landings without interrupting a draft, playback, download or editor.
window.addEventListener('pageshow',async e=>{
 try{
  if(!e.persisted&&performance.getEntriesByType?.('navigation')[0]?.transferSize!==0)return;
  const current=document.querySelector('script[type=module]').getAttribute('src');
  const fresh=await fetch(base,{cache:'no-store',credentials:'omit'});if(!fresh.ok)return;
  const next=(await fresh.text()).match(/<script type="module" src="(app\.js\?v=\d+)"/);
  if(!next||next[1]===current||artSession||opened||job||file||mine||!movie.paused||$('name').value||$('wish').value)return;
  if(sessionStorage.getItem('noel-recheck')===next[1])return;
  sessionStorage.setItem('noel-recheck',next[1]);location.reload();
 }catch{}
});
// Resume only at the owner's request. A received greeting always takes priority.
let project='',suggested='',writeFailure=false;
const themeNames={knit:'毛绒小屋',bear:'小熊来信',candy:'糖霜派对',galaxy:'星河之树',cabin:'雪夜木屋',paper:'冬日信笺'};
function refreshWorks(recent){
 const rows=recent?.version===1?[recent]:records();$('historyBtn').querySelector('i').hidden=!rows.length;
 const last=rows[0];suggested=last?.id||'';
 show('resumeDraft',!!last&&!gift&&!$('name').value&&!$('wish').value);
 if(last)$('resumeDraft').querySelector('small').textContent=last.art?'二维码海报 · '+themeNames[last.art.state.theme]:last.film?'专属视频':'祝福草稿';
 show('newDraft',!!($('name').value||$('wish').value||project));
}
function storeWork(row,manual=false){
 try{const saved=putRecord({...row,saved:!!(row.saved||manual)});writeFailure=false;
  if(manual){notify('已保存到本机「制作记录」');try{navigator.storage?.persist?.()?.catch(()=>{})}catch{}}refreshWorks(saved);return saved;
 }catch{if(manual)notify('当前浏览器无法保存记录，请检查剩余空间或隐私模式。');writeFailure=true;return null}
}
function noteDraft(manual=false,finished=null){
 const form=finished||{name:$('name').value,wish:$('wish').value};
 if(!form.name.trim()&&!form.wish.trim()){if(manual)notify('先写下名字或祝福吧。');refreshWorks();return}
 const existing=getRecord(project);const old=existing?.gift?.name||existing?.gift?.wish?existing:null;const changed=old?.gift&&(old.gift.name!==form.name||old.gift.wish!==form.wish);
 // Editing a sent letter forks it. Its existing QR and saved poster remain immutable.
 const next=changed&&old.film?{id:newId(),art:old.art?JSON.parse(JSON.stringify(old.art)):null}:old||{id:newId()};
 if(next.art&&changed){const labels=[...next.art.state.layers,...(next.art.state.labels||[])];for(const l of labels){if(l.id==='sub'&&l.text===`致  ${old.gift.name}`)l.text=`致  ${form.name}`;if(l.type==='text'&&l.id!=='sub'&&l.id!=='title'&&l.id!=='foot'&&l.text===old.gift.wish)l.text=form.wish}}
 next.gift={...form};next.film=!!(finished||(!changed&&old?.film));
 const saved=storeWork(next,manual);if(saved)project=saved.id;
 text('draftInfo',saved?(saved.saved?'已保存到本机':'草稿已自动保存到本机'):'未保存，请检查浏览器存储');if(!saved)refreshWorks();
}
function saveArt(session,art,manual){
 const row=getRecord(session.key)||{id:session.key};row.gift=session.gift;row.film=!!session.gift;row.art=art;
 const saved=storeWork(row,manual);if(saved&&gift&&giftURL(gift)===session.url){project=saved.id;text('keepFilm',saved.saved?'已保存记录':'保存记录')}return !!saved;
}
function editRecord(row,mode='resume'){
 if(job){notify('请等待视频合成完成，或先暂停制作。');return}
 const movieMode=row?.film&&mode!=='edit';const g=movieMode?row.gift:null;
 closeSheet();history.pushState({made:!!g?.name,work:row?.id||''},'',giftURL(g));present(g,!!g?.name);
 project=row?.id||'';for(const [id,len] of [['name',12],['wish',40]]){$(id).value=row?.gift?.[id]||'';count(id,len)}
 titleInk();text('draftInfo',row?'已从本机恢复':'草稿仅存在本机浏览器');refreshWorks();
 if(mode==='resume'&&row?.art&&(row.film||!row.gift))startArt(g?$('filmDIY'):$('homeDIY'),false,row.id);
 else if(!g&&row)$('name').focus({preventScroll:true});
}
function buttonTo(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;return b}
function listWorks(){
 const panel=$('workList'),rows=records();panel.replaceChildren();
 if(!rows.length){const m=document.createElement('div');m.className='void';m.textContent='还没有记录。写祝福或设计海报时，会自动存一份草稿。';panel.append(m)}
 for(const row of rows){
  const card=document.createElement('article'),body=buttonTo('',()=>editRecord(row)),actions=document.createElement('div');actions.className='workActions';body.className='recordWords';
  const image=new Image(),caption=document.createElement('span'),head=document.createElement('b'),desc=document.createElement('small'),tag=document.createElement('em');const theme=row.art?.state.theme;
  image.src=['bear','knit','candy'].includes(theme)?`frame-${theme}-sm.webp`:theme==='galaxy'||!row.film?'sky-fast.webp':'end-fast.webp';image.alt='';
  head.textContent=(row.gift?.name?'致 '+row.gift.name:row.art?(row.film?'圣诞原片':'创作首页'):'未署名')+(theme?' · '+themeNames[theme]:'');desc.textContent=row.gift?.wish||(theme?'二维码海报':'祝福草稿');
  tag.textContent=[row.saved?'已保存':'自动草稿',row.film?'视频':'',theme?'海报':'',new Date(row.at).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false})].filter(Boolean).join('  ·  ');
  caption.append(head,desc,tag);body.append(image,caption);card.append(body,actions);panel.append(card);
  actions.append(buttonTo('继续编辑',()=>editRecord(row,row.art?'resume':'edit')));
  if(row.art&&row.gift?.name)actions.append(buttonTo('改祝福',()=>editRecord(row,'edit')));
  if(row.film)actions.append(buttonTo('看视频',()=>editRecord(row,'watch')));
  if(row.art)actions.append(buttonTo('另存一份',()=>{const copy=storeWork({...row,id:newId()},true);if(copy)editRecord(copy)}));
  if(!row.saved)actions.append(buttonTo('保存',()=>{storeWork(row,true);listWorks()}));
  actions.append(buttonTo('删除',()=>{
   const message=document.createElement('div');message.className='confirmLine';message.textContent='删除本机记录？已发出的分享链接仍然有效。';
   const cancel=buttonTo('取消',listWorks);actions.replaceChildren(message,cancel,buttonTo('确认删除',async e=>{
    e.currentTarget.disabled=true;try{await deleteRecord(row);if(project===row.id){project='';if(!gift){$('name').value=$('wish').value='';count('name',12);count('wish',40);titleInk();text('draftInfo','草稿仅存在本机浏览器')}}refreshWorks();listWorks();notify('已删除这条本机记录')}catch{listWorks();notify('删除未完成，请重试')}
   }));cancel.focus({preventScroll:true});
  }));
 }
}
$('historyBtn').onclick=()=>{if(!movie.paused)pauseNow();listWorks();dialog('library','制作记录')};
$('freshWork').onclick=$('newDraft').onclick=()=>editRecord(null,'edit');
$('resumeDraft').onclick=()=>{const row=getRecord(suggested);if(row)editRecord(row);else refreshWorks()};
$('saveDraft').onclick=()=>noteDraft(true);
$('keepFilm').onclick=()=>{if(!gift?.name)return;noteDraft(true,gift);text('keepFilm',writeFailure?'保存记录':'已保存记录')};
for(const id of ['name','wish']){const el=$(id),input=el.oninput,end=el.oncompositionend;el.oninput=e=>{input(e);if(!e.isComposing)noteDraft()};el.oncompositionend=()=>{end();noteDraft()}}
const originalIdea=$('inspire').onclick;$('inspire').onclick=()=>{originalIdea();noteDraft()};
window.addEventListener('storage',()=>{refreshWorks();if(opened==='library')listWorks()});
window.addEventListener('pageshow',refreshWorks);

const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;size();addEventListener('resize',()=>{size();if(reduced)drift()});drift();route();document.body.setAttribute('data-ready','');
