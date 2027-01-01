// One local record per work. Keep only compact editable state in localStorage so
// a tab can commit the final drag synchronously. Photos stay in IndexedDB.
const prefix='starlit:work:1:', pictures='starlit-noel-pictures';
export const newId=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,13);
const removed=new Set();
export const imageRefs=art=>[art?.state?.background,...(art?.state?.layers||[])].filter(l=>l?.type==='img'||l?.type==='bg').map(l=>l.source);
export function getRecord(id){
 if(!id)return null;
 try{const val=JSON.parse(localStorage.getItem(prefix+id));return val?.id===id&&val.version===1&&Number.isFinite(val.at)?val:null}catch{return null}
}
export function records(){
 const list=[];
 try{for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(key?.startsWith(prefix)){const item=getRecord(key.slice(prefix.length));if(item)list.push(item)}}}catch{}
 return list.sort((a,b)=>b.at-a.at);
}
export function putRecord(item){
 if(removed.has(item.id))throw Error('deleted');
 const row={...item,version:1,at:Date.now()};localStorage.setItem(prefix+row.id,JSON.stringify(row));return row;
}
let connection;
function db(){
 if(!connection)connection=new Promise((ok,no)=>{
  const req=indexedDB.open(pictures,1);
  req.onupgradeneeded=()=>req.result.createObjectStore('images');
  req.onsuccess=()=>{req.result.onversionchange=()=>{req.result.close();connection=null};ok(req.result)};
  req.onblocked=req.onerror=()=>no(Error('Photo storage unavailable'));
 }).catch(e=>{connection=null;throw e});return connection;
}
async function access(mode,fn){
 const store=await db();return new Promise((ok,no)=>{
  const tx=store.transaction('images',mode),req=fn(tx.objectStore('images'));
  tx.oncomplete=()=>ok(req?.result);tx.onabort=tx.onerror=()=>no(tx.error||Error('Local image storage failed'));
 });
}
// Persist a detached Blob before committing a layer that refers to it. No photo
// is sent to the web server or placed in the QR link.
export async function putPhoto(key,file,w,h){
 const blob=file.slice(0,file.size,file.type);const image={w,h,blob};
 try{await access('readwrite',store=>store.put(image,key))}catch(e){
  if(e?.name!=='DataCloneError')throw e;
  const fileBytes=await file.arrayBuffer();await access('readwrite',store=>store.put({w,h,bytes:fileBytes,type:file.type},key));
 }
}
export async function getPhoto(key){
 const file=await access('readonly',s=>s.get(key));if(!file)throw Error('Missing photo');
 return {...file,blob:file.blob||new Blob([file.bytes],{type:file.type})};
}
export async function cleanup(keys){
 if(!keys.length)return;
 const used=new Set(records().flatMap(item=>imageRefs(item.art)));const unused=keys.filter(key=>!used.has(key));
 if(unused.length)await access('readwrite',s=>{for(const key of unused)s.delete(key)});
}
export async function deleteRecord(item){
 const latest=getRecord(item.id)||item;localStorage.removeItem(prefix+item.id);removed.add(item.id);
 try{await cleanup(imageRefs(latest.art))}catch(e){removed.delete(item.id);localStorage.setItem(prefix+item.id,JSON.stringify(latest));throw e}
}
globalThis.window?.addEventListener?.('storage',e=>{if(e.key?.startsWith(prefix)&&e.newValue===null)removed.add(e.key.slice(prefix.length))});
