import {useMeta} from '../lib/meta';
const files=import.meta.glob('../notes/*.md',{query:'?raw',import:'default',eager:true}) as Record<string,string>;
export const NOTES=Object.entries(files).map(([path,body])=>({slug:path.split('/').at(-1)!.replace('.md',''),title:body.split('\n')[0].slice(2),body}));
export default function Notes({slug}:{slug?:string}){
 const note=NOTES.find(n=>n.slug===slug);
 useMeta((note?.title||'Engineering notes')+' | Arun Prasath P','Engineering post outlines; unfinished drafts.',note?'/notes/'+note.slug:'/notes');
 return <main id="main" className="suite-page"><p className="suite-kicker">Writing · draft outlines</p>{note?<><a href="/notes">← All notes</a><h1>{note.title}</h1><p>Reading time: ~1 min (outline only)</p><p>Unfinished draft. No evaluation outcome is asserted.</p><ul>{note.body.split('\n').filter(l=>l.startsWith('- ')).map(l=><li key={l}>{l.slice(2)}</li>)}</ul></>:<><h1>Notes.</h1><p>Engineering investigations in progress.</p><a href="/rss.xml">RSS ↗</a>{NOTES.map(n=><article className="ops-card" key={n.slug}><h2><a href={'/notes/'+n.slug}>{n.title}</a></h2><p>Draft outline · ~1 min · TODO: write body</p></article>)}</>}</main>;
}
