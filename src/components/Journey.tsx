import {ClaimChip} from './ClaimChip';
import {ScrollFloat} from './ScrollTypography';
import {Link} from '../lib/router';

type Milestone={date:string;category:string;title:string;org:string;description:string;skills:string[];proofs?:{label:string;url:string}[];claim?:string};
const milestones:Milestone[]=[
 {date:'2024',category:'Foundation',title:'Started engineering',org:'Computer Science & Engineering',description:'Began the degree and developed foundations in programming, databases and core computer science.',skills:['Programming','Core CS'],proofs:[{label:'Education',url:'/#education'}]},
 {date:'Aug–Sep 2025',category:'Learning',title:'Python for Data Science',org:'NPTEL',description:'Extended programming fundamentals into data processing and analysis.',skills:['Python','Data science']},
 {date:'May 2026',category:'Internship',title:'Full Stack Web Development Intern',org:'Ascentz Technologies · On-site',description:'Built responsive interfaces and connected application workflows to REST APIs and database-backed services.',skills:['Web applications','REST APIs','Database workflows']},
 {date:'July 2026',category:'Internship',title:'AI & Machine Learning Intern',org:'Pluto Academy · Virtual',description:'Worked with classification models, data preprocessing, model evaluation and exploratory analysis.',skills:['Python','scikit-learn','Pandas'],proofs:[{label:'Titanic study',url:'https://github.com/Arunprasath-2717/titanic-survival-prediction'},{label:'Netflix study',url:'https://github.com/Arunprasath-2717/Netflix-EDA'}]},
 {date:'Aug–Oct 2026',category:'Cloud',title:'Cloud Computing',org:'NPTEL',description:'Built a foundation in cloud computing to complement backend and AI engineering.',skills:['Cloud infrastructure','Distributed systems']},
 {date:'Oct–Nov 2026',category:'Infrastructure',title:'Networking Basics',org:'Cisco Networking Academy',description:'Developed networking fundamentals for understanding how services communicate and are deployed.',skills:['Networking','Connectivity']},
 {date:'Nov 2026',category:'Engineering',title:'Testing evidence-grounded AI',org:'VerifAI',description:'A documented backend regression rehearsal backed the verification pipeline with reproducible test evidence.',skills:['FastAPI','Pytest','CI'],claim:'verifai-tests',proofs:[{label:'View case study',url:'/work/verifai.html'}]}
];
export default function Journey(){
 return <section className="studio-section studio-journey journey-editorial" id="path" aria-labelledby="path-heading">
  <div className="studio-section-top"><span>06 — Journey</span><span>2024 — Present</span></div>
  <div className="studio-heading-row"><ScrollFloat id="path-heading">From learning to building.</ScrollFloat><p>From computer science fundamentals to backend services, cloud infrastructure and applied AI.</p></div>
  <div className="journey-spread">
   <div className="journey-experience">
    <p className="journey-eyebrow">The timeline</p>
    <ol className="journey-timeline">
     {milestones.map((item,index)=><li key={item.date} className="journey-milestone"><div className="journey-date"><span>{item.date}</span><span aria-hidden="true">{String(index+1).padStart(2,'0')}</span></div><article data-slide="left"><p className="journey-org">{item.org}<span>{item.category}</span></p><h3>{item.title}</h3><p className="journey-description">{item.description}</p>{item.claim&&<p className="journey-evidence"><ClaimChip id={item.claim}/><span>Documented historical regression</span></p>}<div className="journey-skills">{item.skills.map(s=><span key={s}>{s}</span>)}</div>{item.proofs&&<div className="journey-proof">{item.proofs.map(p=><Link key={p.label} to={p.url}>{p.label} ↗</Link>)}</div>}</article></li>)}
    </ol>
   </div>
   <aside className="journey-achievements" aria-labelledby="achievement-heading">
    <h3 id="achievement-heading" className="journey-eyebrow">Beyond the classroom</h3>
    <article><span className="journey-small-date">2026 · Competitive programming</span><strong className="journey-award"><ClaimChip id="code-rush"/></strong><h4>Code Rush</h4><p>Kanam 2K26 · NGP College</p></article>
    <article><span className="journey-small-date">2026 · Leadership</span><strong className="journey-award journey-lead">Event lead</strong><h4>Render Rush</h4><p>Kalam 2026 · Coordinated a DSA and web development event.</p></article>
    <article className="journey-direction"><span className="journey-small-date">Present · Direction</span><h4>Backend. Cloud. Applied AI.</h4><p>Connecting reliable software engineering with intelligent systems and operational discipline.</p><Link to="/#flagships">Explore the work ↗</Link></article>
   </aside>
  </div>
  <div className="journey-next" data-slide="left"><div><span className="journey-eyebrow"><i aria-hidden="true"/> The next chapter</span><h3>Building for the real world.</h3><p>Seeking a team where I can learn from production systems and contribute to reliable backend, cloud and applied AI engineering.</p></div><Link className="studio-primary" to="/#contact">Let's connect <span aria-hidden="true">↗</span></Link></div>
 </section>;
}
