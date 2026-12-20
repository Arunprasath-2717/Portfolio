import { useState } from 'react';
import { JOURNAL } from '../content';

// Illustrative: synthetic headlines and 2-D vectors, computed in the browser.
export function TraceExperiment(){
 const [sample,setSample]=useState(0),[ran,setRan]=useState(false);
 const c=JOURNAL.traceCases[sample],v=c.vector;
 const score=v[0]/Math.hypot(...v),matched=score>JOURNAL.traceThreshold;
 return <div className="journal-experiment">
  <div className="journal-experiment-top"><span className="journal-mono">ATLX / DEDUPLICATION</span><span>Illustrative experiment</span></div>
  <div className="journal-trace-grid">
   <div className="journal-trace-input">
    <fieldset><legend>01 — Choose an example</legend><div className="journal-options">{JOURNAL.traceCases.map((x,i)=><button key={x.label} type="button" aria-pressed={sample===i} onClick={()=>{setSample(i);setRan(false);}}>{x.label}</button>)}</div></fieldset>
    <div className="journal-headline-pair"><div><span>ARTICLE A</span><p>{c.a}</p></div><div><span>ARTICLE B</span><p>{c.b}</p></div></div>
    <button className="journal-run" type="button" onClick={()=>setRan(!ran)}>{ran?'Reset experiment':'Compare articles'} <span aria-hidden="true">{ran?'↺':'→'}</span></button>
   </div>
   <div className="journal-trace-output" aria-live="polite">
    <p className="journal-mono">02 — Cosine similarity</p>
    <strong className="journal-score">{ran?score.toFixed(3):'—'}</strong>
    <div className="journal-scale" aria-hidden="true"><i style={{width:ran?score*100+'%':'0%'}}/><b style={{left:JOURNAL.traceThreshold*100+'%'}}/></div>
    <div className="journal-scale-labels"><span>0.00</span><span>Threshold 0.95</span><span>1.00</span></div>
    <div className="journal-result"><span className="journal-mono">03 — Decision</span><h3>{ran?(matched?'Group into one event':'Keep as separate events'):'Ready to compare'}</h3><p>{ran?(matched?'Similarity exceeds 0.95.':'Similarity does not exceed 0.95.'):'Run the example to see the decision.'}</p></div>
   </div>
  </div>
  <p className="journal-note">Synthetic headlines and illustrative two-dimensional vectors, not actual model embeddings or live results. The cosine score is computed in your browser.</p>
 </div>;
}
