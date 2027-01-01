// Only media for the public production site can use this mirror. No URL or
// fragment belonging to a visitor is carried into a request for a shared file.
const mirror='https://120.79.27.28/noel/';
export const supported=globalThis.isSecureContext===true&&globalThis.location?.origin==='https://starlit-noel.zipsite.eu';
let down=0;
export const available=()=>supported&&Date.now()>down;
export function unavailable(){down=Date.now()+60000}
export function retryEdge(){down=0}
export const edgeFile=key=>mirror+key;
export function previewFile(key){return available()?edgeFile(key):key}
export const onEdge=path=>!!path?.startsWith(mirror);
