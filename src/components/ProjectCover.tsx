import covers from '../data/covers.json';
import type {CSSProperties} from 'react';
export type CoverSlug=keyof typeof covers;
export const coverSizes=(featured:boolean,caseStudy=false)=>caseStudy?'(max-width: 900px) 94vw, (max-width: 1600px) 58vw, 950px':featured?'(max-width: 740px) 94vw, (max-width: 1600px) 57vw, 980px':'(max-width: 740px) 94vw, (max-width: 1600px) 46vw, 780px';
export function coverProps(slug:string,featured=false,caseStudy=false){
 const data=covers[slug as CoverSlug];
 if(!data)return {src:'/project-covers/'+slug+'.webp'};
 const base='/project-covers/'+slug;
 return {src:base+'-800.webp',srcSet:[480,800,1200].map(w=>base+'-'+w+'.webp '+w+'w').concat(base+'.webp '+data.width+'w').join(', '),sizes:coverSizes(featured,caseStudy),width:data.width,height:data.height};
}
export default function ProjectCover({slug,alt,featured=false,caseStudy=false}:{slug:string;alt:string;featured?:boolean;caseStudy?:boolean}){
 const data=covers[slug as CoverSlug],props=coverProps(slug,featured,caseStudy);
 const style=data?{'--cover-placeholder':'url("'+data.placeholder+'")',aspectRatio:data.width+'/'+data.height} as CSSProperties:undefined;
 // Eager requests are discovered in prerendered HTML. Low priority avoids
 // competing with the hero; a direct case study gets high priority.
 return <span className="project-cover-media" style={style}><img {...props} alt={alt} loading="eager" fetchPriority={caseStudy?'high':featured?'auto':'low'} decoding="async"/></span>;
}
