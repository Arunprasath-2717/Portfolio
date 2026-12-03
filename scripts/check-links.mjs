import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import {resolve,sep} from 'node:path';
const root=resolve('dist');
const routes=['/','/work/verifai','/work/atlox-ai','/work/cadastravision','/404.html'];
const exists=async file=>{try{return (await stat(file)).isFile()}catch{return false}};
async function lookup(path){
 const file=resolve(root,'.'+decodeURIComponent(path));
 assert(file===root||file.startsWith(root+sep),'Invalid local path: '+path);
 for(const candidate of [file,file+'.html',resolve(file,'index.html')])if(await exists(candidate))return candidate;
 throw new Error('Missing local resource: '+path);
}
const pages=new Map();
for(const route of routes){
 const html=await readFile(await lookup(route),'utf8');
 const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length,route+' duplicate IDs');
 pages.set(route,{html,ids:new Set(ids)});
}
let count=0;
for(const [route,{html}] of pages){
 const tags=html.match(/<(?:a|img|script|link|source)\b[^>]*>/gi)??[];
 for(const tag of tags){
  const links=[...tag.matchAll(/\s(?:href|src)="([^"]+)"/g)].map(m=>m[1]);
  for(const m of tag.matchAll(/\ssrc[Ss]et="([^"]+)"/g))for(const entry of m[1].split(','))links.push(entry.trim().split(/\s+/)[0]);
  for(const raw of links){
   if(!raw.startsWith('/')&&!raw.startsWith('#'))continue;
   if(raw.startsWith('//'))continue;
   const url=new URL(raw.replaceAll('&amp;','&'),'https://local.test'+route);
   if(url.origin!=='https://local.test')continue;
   await lookup(url.pathname);
   if(url.hash&&pages.has(url.pathname))assert(pages.get(url.pathname).ids.has(decodeURIComponent(url.hash.slice(1))),route+' broken anchor '+raw);
   count++;
  }
 }
}
console.log('Local resource and anchor checks passed:',count);
