import { LABS, getLab } from './labs.js';
import { executeRecipe, ORDERS } from './data.js';
import { PUBLIC_CONFIG } from './config.js';
import { PUBLIC_CATALOG, TRACKS } from './catalog.js';

const STORAGE_KEY='de-academy-demo-session-v1';
const TUTOR_KEY='de-academy-tutor-position';
const app=document.querySelector('#app');
const announcer=document.querySelector('#announcer');
const esc=(value='')=>String(value).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
const money=value=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(value);

function readSession(){
  try{return JSON.parse(sessionStorage.getItem(STORAGE_KEY))||{sessions:{}}}catch{return {sessions:{}}}
}
const state={...readSession(),labId:null,why:false,notice:'',tutorPos:readTutorPosition(),catalogFilter:'all'};
function save(){sessionStorage.setItem(STORAGE_KEY,JSON.stringify({sessions:state.sessions}))}
function readTutorPosition(){try{const p=JSON.parse(sessionStorage.getItem(TUTOR_KEY));return Number.isFinite(p?.x)&&Number.isFinite(p?.y)?p:null}catch{return null}}
function saveTutorPosition(){if(state.tutorPos)sessionStorage.setItem(TUTOR_KEY,JSON.stringify(state.tutorPos));else sessionStorage.removeItem(TUTOR_KEY)}
function announce(text){announcer.textContent='';requestAnimationFrame(()=>announcer.textContent=text)}

function freshSession(){return {active:0,view:0,values:{},completed:[],resources:{},result:null,done:false}}
function currentSession(){return state.sessions[state.labId]}
function currentLab(){return getLab(state.labId)}
function currentStep(){return currentLab()?.steps[currentSession()?.view]||null}
function isReviewing(){const s=currentSession();return s&&s.view!==s.active}

function route(){
  const hash=location.hash||'#home';
  const match=hash.match(/^#lab\/([a-z0-9-]+)$/);
  if(match&&getLab(match[1]))return openLab(match[1]);
  if(hash==='#labs')return renderLanding('labs');
  if(hash==='#curriculum')return renderLanding('curriculum');
  if(hash==='#approach')return renderLanding('approach');
  renderLanding();
}

function renderLanding(scrollTarget=''){
  state.labId=null; state.why=false;
  app.innerHTML=`<div class="landing">
    <header class="site-header"><a class="brand" href="#home" aria-label="Data Engineering Hands-On Academy home"><span class="brand-shape">DE</span><span>Data Engineering<br><small>Hands-On Academy</small></span></a><nav aria-label="Main navigation"><a href="#labs">Free demos</a><a href="#curriculum">Full curriculum</a><a href="#approach">How it works</a></nav><a class="header-cta" href="#labs">Start a free lab</a></header>
    <main id="main">
      <section class="hero-public"><div class="hero-copy"><span class="free-pill">Limited public demonstration</span><h1>Learn Data Engineering<br><em>by Doing</em></h1><p>Explore a complete hands-on training curriculum covering Azure Databricks and Azure Data Factory. Try three interactive guided labs for free.</p><div class="hero-metrics" aria-label="Curriculum summary"><div><strong>36</strong><span>Hands-On Labs</span></div><div><strong>399</strong><span>Guided Steps</span></div><div><strong>3</strong><span>Free Interactive Demos</span></div></div><div class="hero-actions"><a class="cta" href="#labs">Start a Free Lab <span>→</span></a><a class="text-link" href="#curriculum">Explore Full Curriculum</a></div><div class="hero-facts"><span>✓ No cloud account required</span><span>✓ No installation required</span><span>✓ No cloud resource charges</span></div></div>
      <div class="hero-preview"><div class="preview-window"><div class="preview-bar"><i></i><i></i><i></i><span>Actual guided notebook simulation</span></div><img src="./assets/tutor-guidance-preview.png" alt="Notebook simulation with SQL editor and floating guided-mode tutor"></div></div></section>
      <section class="trust-strip" aria-label="Technologies covered"><span>Practice workflows inspired by</span><strong>Azure Databricks</strong><i></i><strong>Azure Data Factory</strong><i></i><strong>Cloud data engineering</strong></section>
      <section class="labs-section" id="labs"><div class="section-intro"><span class="eyebrow-public">Available now</span><h2>Try three free interactive labs</h2><p>These complete guided simulations are immediately available. No account or cloud environment is required.</p></div><div class="demo-cards">${LABS.map((lab,index)=>labCard(lab,index)).join('')}</div></section>
      <section class="curriculum-section" id="curriculum"><div class="curriculum-heading"><div><span class="eyebrow-public">Complete learning roadmap</span><h2>Explore all 36 hands-on labs</h2><p>Browse the full planned curriculum. Three labs are interactive public demos; 33 show the scope of the complete edition.</p></div><div class="catalog-summary"><strong>36</strong><span>labs across three learning tracks</span></div></div><div class="catalog-filters" role="group" aria-label="Filter curriculum"><button data-catalog-filter="all" aria-pressed="true">All Labs</button><button data-catalog-filter="free" aria-pressed="false">Free Demos</button><button data-catalog-filter="databricks" aria-pressed="false">Databricks</button><button data-catalog-filter="datafactory" aria-pressed="false">Data Factory</button><button data-catalog-filter="integrated" aria-pressed="false">Integrated Workflows</button></div><div id="catalog-groups">${catalogGroups('all')}</div></section>
      <section class="approach" id="approach"><div><span class="eyebrow-public">A practical way to learn</span><h2>Professional workflows,<br>without the infrastructure.</h2><p>The interface guides you through realistic decisions while every cloud resource remains safely simulated in your browser.</p></div><ol><li><span>01</span><div><h3>Follow realistic actions</h3><p>Navigate product-inspired interfaces and configure meaningful settings.</p></div></li><li><span>02</span><div><h3>Understand why</h3><p>Open concise explanations exactly when a decision needs context.</p></div></li><li><span>03</span><div><h3>Practice at your pace</h3><p>Inspect code and results for as long as you need before continuing.</p></div></li></ol></section>
      <section class="privacy-note"><strong>Private by design.</strong><span>Your demo progress stays in this browser session. No account, analytics, tracking pixels, or personal-data collection.</span></section>
    </main>
    <footer class="site-footer"><div class="brand"><span class="brand-shape">DE</span><span>Data Engineering Hands-On Academy</span></div><p>This is an independent educational simulation. It is not affiliated with, endorsed by, or sponsored by Microsoft or Databricks. All cloud resources and workloads are simulated.</p><span>Free educational demo</span></footer>
  </div>`;
  bindCatalog();
  if(scrollTarget)requestAnimationFrame(()=>document.querySelector(`#${scrollTarget}`)?.scrollIntoView());
}

function labCard(lab,index){
  const icons=['☁','⌘','⇄'];
  return `<article class="demo-card"><div class="card-top"><span class="free-demo-label">Free demo</span><span class="tech-icon">${icons[index]}</span></div><span class="tech-label">${esc(lab.technology)}</span><h3>${esc(lab.title)}</h3><p>${esc(lab.description)}</p><dl><div><dt>Duration</dt><dd>${esc(lab.duration)}</dd></div><div><dt>Level</dt><dd>${esc(lab.difficulty)}</dd></div><div><dt>Main skill</dt><dd>${esc(lab.skill)}</dd></div></dl><a class="card-cta" href="#lab/${lab.id}">Start lab <span>→</span></a></article>`;
}

function catalogGroups(filter){
  const filtered=PUBLIC_CATALOG.filter(lab=>filter==='all'||filter==='free'&&lab.demoId||lab.track===filter);
  return Object.entries(TRACKS).map(([track,details])=>{
    const labs=filtered.filter(lab=>lab.track===track);if(!labs.length)return '';
    return `<section class="track-section" data-track="${track}"><header><div><span>${esc(details.label)}</span><h3>${esc(details.label)} learning track</h3><p>${esc(details.description)}</p></div><strong>${labs.length} ${labs.length===1?'lab':'labs'}</strong></header><div class="curriculum-grid">${labs.map(catalogCard).join('')}</div></section>`;
  }).join('');
}

function catalogCard(lab){
  const available=Boolean(lab.demoId),skills=lab.skills.slice(0,3).map(skill=>`<span>${esc(skill)}</span>`).join('');
  const action=available?`<a class="catalog-action available" href="#lab/${lab.demoId}">Start lab <span>→</span></a>`:`<button class="catalog-action" data-locked-lab="${esc(lab.id)}">View lab details</button>`;
  return `<article class="curriculum-card ${available?'available':'locked'}" data-catalog-id="${esc(lab.id)}" data-availability="${available?'free':'locked'}"><div class="curriculum-card-top"><span class="module-label">${esc(lab.module)}</span>${available?'<span class="free-demo-label">Free demo</span>':'<span class="full-edition-label"><i aria-hidden="true">🔒</i> Full edition</span>'}</div><h4>${esc(lab.title)}</h4><p>${esc(lab.objective)}</p><div class="skill-tags" aria-label="Relevant skills">${skills}</div><dl><div><dt>Duration</dt><dd>${lab.minutes} min</dd></div><div><dt>Difficulty</dt><dd>${esc(lab.difficulty)}</dd></div></dl>${action}</article>`;
}

function bindCatalog(){
  document.querySelectorAll('[data-catalog-filter]').forEach(button=>button.addEventListener('click',()=>updateCatalog(button.dataset.catalogFilter)));
  bindLockedCards();
}

function updateCatalog(filter){
  state.catalogFilter=filter;
  document.querySelectorAll('[data-catalog-filter]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.catalogFilter===filter)));
  const groups=document.querySelector('#catalog-groups');if(groups)groups.innerHTML=catalogGroups(filter);
  bindLockedCards();
  announce(`Curriculum filtered to ${document.querySelectorAll('.curriculum-card').length} labs`);
}

function bindLockedCards(){document.querySelectorAll('[data-locked-lab]').forEach(button=>button.addEventListener('click',()=>openLockedLab(button.dataset.lockedLab)))}

function linkedInFeedback(){return /^https:\/\/([a-z0-9-]+\.)?linkedin\.com\//i.test(PUBLIC_CONFIG.linkedInFeedbackUrl||'')}

function openLockedLab(id){
  const lab=PUBLIC_CATALOG.find(item=>item.id===id);if(!lab)return;
  document.querySelector('.locked-modal-backdrop')?.remove();
  const feedback=linkedInFeedback()?`<a class="feedback-link" href="${esc(PUBLIC_CONFIG.linkedInFeedbackUrl)}" target="_blank" rel="noopener noreferrer">Share feedback on LinkedIn ↗</a>`:'<p class="feedback-fallback">To share feedback, return to the LinkedIn post where you found this demo and tell us which full-edition lab interests you most.</p>';
  document.body.insertAdjacentHTML('beforeend',`<div class="locked-modal-backdrop"><section class="locked-modal" role="dialog" aria-modal="true" aria-labelledby="locked-title" tabindex="-1"><button class="modal-close" data-modal-close aria-label="Close lab details">×</button><span class="full-edition-label"><i aria-hidden="true">🔒</i> Full edition</span><h2 id="locked-title">${esc(lab.title)}</h2><p class="locked-message">This lab is part of the complete 36-lab training curriculum. The current public demo includes three free interactive labs. The full edition is not yet publicly available.</p><div class="locked-meta"><span>${esc(TRACKS[lab.track].label)}</span><span>${lab.minutes} min</span><span>${esc(lab.difficulty)}</span></div><div class="locked-actions"><a href="#labs">Explore free demos</a>${feedback}</div></section></div>`);
  const backdrop=document.querySelector('.locked-modal-backdrop'),dialog=backdrop.querySelector('.locked-modal');
  const close=()=>backdrop.remove();backdrop.querySelector('[data-modal-close]').addEventListener('click',close);
  backdrop.addEventListener('click',event=>{if(event.target===backdrop)close()});
  backdrop.addEventListener('keydown',event=>{if(event.key==='Escape')close()});dialog.focus();
}

function openLab(id,restart=false){
  state.labId=id; state.why=false; state.notice='';
  if(restart||!state.sessions[id])state.sessions[id]=freshSession();
  const session=currentSession();
  if(session.done)return renderCompletion();
  session.view=Math.min(session.view,session.active);
  save();renderLab();
}

function renderLab(){
  const lab=currentLab(),session=currentSession(),step=currentStep();
  if(!lab||!step)return renderCompletion();
  const shell=lab.id==='build-adf-pipeline'?renderAdf(lab,session,step):renderDatabricks(lab,session,step);
  app.innerHTML=`<main id="main" class="simulation">${shell}</main>${renderTutor(lab,session,step)}<div class="demo-disclaimer">Independent educational simulation · All cloud resources are simulated</div>`;
  bindLabEvents();requestAnimationFrame(()=>{highlightTarget();positionTutor();enableTutorDrag()});
}

function renderDatabricks(lab,session,step){
  const screen=step.screen||'home';
  return `<div class="workspace"><header class="dbx-top"><a class="sim-brand" href="#home">DATA ACADEMY</a><span class="workspace-name">demo-workspace</span><div class="global-search">⌕ Search workspace</div><span class="desktop-note">Desktop provides the most realistic experience</span><a class="exit-demo" href="#labs">← Demo labs</a></header><div class="dbx-layout"><nav class="dbx-nav" aria-label="Databricks simulation"><button data-target="nav-home"><span>⌂</span>Home</button><button data-target="nav-workspace"><span>▱</span>Workspace</button><button><span>◫</span>Catalog</button><button data-target="nav-compute"><span>☁</span>Compute</button><div>SQL</div><button><span>⌘</span>SQL Editor</button><button><span>▤</span>Dashboards</button></nav><section class="product-main"><div class="product-title"><div><small>Workspace / Demo Academy</small><h1>${screenTitle(screen)}</h1></div><span class="zero-cost">Simulated charge: $0</span></div><div class="product-content">${dbxScreen(lab,session,step)}</div></section></div></div>`;
}

function screenTitle(screen){return ({home:'Home',compute:'Compute','compute-form':'Create compute','compute-status':'Compute',workspace:'Workspace',notebook:'sales_analysis','adf-welcome':'Azure Data Factory','adf-home':'Home','adf-author':'Author','adf-pipeline':'pl_copy_orders','adf-monitor':'Monitor'})[screen]||screen}

function dbxScreen(lab,session,step){
  const screen=step.screen;
  if(screen==='home')return `<div class="welcome-grid"><article><h2>Welcome to your demo workspace</h2><p>Use the sidebar to explore workspace objects and processing resources.</p></article><article><h3>Suggested</h3><p>Start with a focused guided workflow.</p></article></div>`;
  if(screen==='compute')return `<div class="list-actions"><button class="product-primary" data-target="create-compute">Create compute</button><button>Policies</button></div><table class="resource-table"><thead><tr><th>Name</th><th>State</th><th>Type</th><th>Runtime</th></tr></thead><tbody><tr><td>shared-demo</td><td><span class="ready-dot"></span>Running</td><td>All-purpose</td><td>17.3 LTS</td></tr></tbody></table>`;
  if(screen==='compute-form')return computeForm(session,step);
  if(screen==='compute-status')return `<div class="list-actions"><button>Start all</button><button>Filter</button></div><table class="resource-table"><thead><tr><th>Name</th><th>State</th><th>Compute type</th><th>Runtime</th><th>Auto termination</th></tr></thead><tbody><tr data-target="compute-status"><td><strong>demo-compute</strong></td><td><span class="ready-dot"></span>Running</td><td>Classic all-purpose</td><td>17.3 LTS</td><td>20 minutes</td></tr></tbody></table>`;
  if(screen==='workspace')return `<div class="workspace-browser"><div><h3>Workspace</h3><p>⌄ Users</p><p>&nbsp;&nbsp;⌄ demo-user</p><p>&nbsp;&nbsp;&nbsp;&nbsp;sales_analysis</p></div><section><button class="product-primary" data-target="create-notebook">＋ Create notebook</button><h2>Workspace objects</h2><p>Organize notebooks, files, and shared engineering assets.</p></section></div>`;
  return notebook(session,step);
}

function fieldValue(session,step){return session.values[step.id]??''}
function savedTargetValue(target){
  const match=currentLab().steps.find(item=>item.target===target&&currentSession().values[item.id]!==undefined);
  return match?currentSession().values[match.id]:'';
}
function computeForm(session,step){
  return `<div class="compute-form"><div class="form-heading"><h2>Create compute</h2><p>Configure a processing resource for interactive workloads.</p></div><section><h3>General</h3><label>Compute type<select data-target="compute-type" ${disabled(step,'compute-type')}><option value="">Select…</option><option ${selected(savedTargetValue('compute-type'),'Classic all-purpose')}>Classic all-purpose</option><option>Serverless</option></select></label><label>Compute name<div class="field-with-action"><input data-target="compute-name" value="${esc(savedTargetValue('compute-name'))}" placeholder="demo-compute" ${disabled(step,'compute-name')}><button data-fill="compute-name">Use sample</button></div></label><label>Databricks Runtime<select data-target="runtime" ${disabled(step,'runtime')}><option value="">Select…</option><option ${selected(savedTargetValue('runtime'),'17.3 LTS')}>17.3 LTS</option><option>Current</option></select></label><label>Auto termination<select data-target="auto-termination" ${disabled(step,'auto-termination')}><option value="">Select…</option><option ${selected(savedTargetValue('auto-termination'),'20 minutes')}>20 minutes</option><option>60 minutes</option></select></label></section><section class="cost-card" data-target="cost-estimate"><div><span>Estimated consumption</span><strong>0.75 DBU/hour + cloud infrastructure</strong><small>Illustrative only · actual demo charge ${money(0)}</small></div><div class="cost-bars"><i></i><i></i><i></i><i></i></div></section><footer><button>Cancel</button><button class="product-primary" data-target="create-resource">Create compute</button></footer></div>`;
}

function notebook(session,step){
  const value=fieldValue(session,step), result=session.result;
  return `<div class="notebook"><div class="notebook-title"><div><input aria-label="Notebook name" data-target="notebook-name" value="${esc(savedTargetValue('notebook-name')||'sales_analysis')}" ${disabled(step,'notebook-name')}><small>Workspace / demo-user</small></div>${step.target==='notebook-name'&&!isReviewing()?'<button data-fill="notebook-name">Use sample</button>':''}<button data-target="run-cell">▶ Run cell</button><select aria-label="Attached compute" data-target="attach-compute" ${disabled(step,'attach-compute')}><option value="">Connect</option><option ${selected(savedTargetValue('attach-compute'),'demo-compute')}>demo-compute</option></select><button>Share</button></div><div class="notebook-menu"><span>File</span><span>Edit</span><span>View</span><span>Run</span><select aria-label="Notebook language" data-target="language" ${disabled(step,'language')}><option value="">Language</option><option ${selected(savedTargetValue('language'),'SQL')}>SQL</option><option>Python</option></select></div><div class="cell"><div class="cell-toolbar"><button data-target="run-cell" aria-label="Run cell">▶</button><span>SQL</span><span>Ready</span></div><div class="editor-wrap"><span>1</span><textarea aria-label="SQL code editor" data-target="code-editor" spellcheck="false" ${disabled(step,'code-editor')}>${esc(step.target==='code-editor'?value:(session.values['notebook-09']||session.values['notebook-06']||''))}</textarea></div>${step.target==='code-editor'&&!isReviewing()?`<div class="editor-actions"><button data-fill="code-editor">Insert sample SQL</button><span>Code is never executed automatically.</span></div>`:''}</div>${result?resultView(result,step.target==='result-panel'):'<div class="empty-results">Run a reviewed query to display results derived from the bundled dataset.</div>'}</div>`;
}

function renderAdf(lab,session,step){
  return `<div class="workspace"><header class="adf-top"><a class="sim-brand adf" href="#home"><span>◇</span> Data Academy Factory</a><span>demo-data-factory</span><div class="spacer"></div><span class="desktop-note">Desktop provides the most realistic experience</span><a class="exit-demo" href="#labs">← Demo labs</a></header><div class="adf-layout"><nav class="adf-rail" aria-label="ADF simulation"><button data-target="adf-home"><b>⌂</b>Home</button><button data-target="adf-author"><b>✎</b>Author</button><button data-target="adf-monitor"><b>▥</b>Monitor</button><button><b>⚙</b>Manage</button></nav><aside class="factory-tree"><h3>Factory Resources</h3><input aria-label="Search factory resources" placeholder="Search resources"><p>⌄ Pipelines</p><span>&nbsp;&nbsp;pl_copy_orders</span><p>⌄ Datasets</p><span>&nbsp;&nbsp;ds_orders_csv</span><span>&nbsp;&nbsp;ds_orders_parquet</span></aside><section class="adf-main"><div class="adf-command"><h1>${screenTitle(step.screen)}</h1><div class="spacer"></div><button>Validate all</button><button data-target="debug-pipeline">▷ Debug</button><button class="adf-blue" data-target="publish-all">Publish all</button></div><div class="adf-content">${adfScreen(session,step)}</div></section></div></div>`;
}

function adfScreen(session,step){
  if(step.screen==='adf-welcome')return `<div class="adf-welcome"><div class="adf-symbol">◇</div><h2>Azure Data Factory simulation</h2><p>Build and monitor a data movement workflow using preconfigured synthetic resources.</p><button class="adf-blue" data-target="open-studio">Open ADF Studio</button></div>`;
  if(step.screen==='adf-home')return `<div class="adf-home-grid"><article><b>⇩</b><h3>Ingest</h3><p>Copy data at scale using guided tools.</p></article><article><b>◇</b><h3>Orchestrate</h3><p>Build pipelines with data movement activities.</p></article><article><b>▥</b><h3>Monitor</h3><p>Inspect pipeline and trigger runs.</p></article></div>`;
  if(step.screen==='adf-author')return `<div class="author-empty"><h2>Factory Resources</h2><p>Create a pipeline to orchestrate the preconfigured datasets.</p><button class="adf-blue" data-target="create-pipeline">＋ New pipeline</button></div>`;
  if(step.screen==='adf-monitor')return monitorView(session);
  return pipelineCanvas(session,step);
}

function pipelineCanvas(session,step){
  const value=fieldValue(session,step);
  return `<div class="pipeline-name"><label>Pipeline name <input data-target="pipeline-name" value="${esc(savedTargetValue('pipeline-name')||'pl_copy_orders')}" ${disabled(step,'pipeline-name')}></label>${step.target==='pipeline-name'?'<button data-fill="pipeline-name">Use sample</button>':''}</div><div class="pipeline-author"><aside><h4>Activities</h4><input placeholder="Search activities" aria-label="Search activities"><button data-target="copy-activity"><b>⇄</b> Copy data</button><button><b>◇</b> Databricks notebook</button><button><b>✓</b> Validation</button></aside><div class="pipeline-grid"><div class="copy-node"><b>⇄</b><strong>Copy orders</strong><small>Copy data</small></div><span class="flow-line">→</span><div class="storage-node"><b>▱</b><strong>Curated storage</strong><small>Parquet dataset</small></div></div></div><div class="pipeline-config"><nav><button>General</button><button class="active">Source</button><button>Sink</button><button>Mapping</button><button>Settings</button></nav><div class="config-fields"><label>Source dataset<select data-target="source-dataset" ${disabled(step,'source-dataset')}><option value="">Select…</option><option ${selected(savedTargetValue('source-dataset'),'ds_orders_csv')}>ds_orders_csv</option></select></label><label>Destination dataset<select data-target="sink-dataset" ${disabled(step,'sink-dataset')}><option value="">Select…</option><option ${selected(savedTargetValue('sink-dataset'),'ds_orders_parquet')}>ds_orders_parquet</option></select></label><div class="connection-summary" data-target="connection-summary"><span>Linked service</span><strong>ls_demo_storage</strong><span>Integration runtime</span><strong>AutoResolveIntegrationRuntime</strong></div></div></div>${session.result?resultView(session.result,step.target==='debug-result'):''}${step.target==='trigger-run'?'<button class="adf-blue trigger-button" data-target="trigger-run">Trigger now</button>':''}`;
}

function monitorView(session){
  const result=session.result;
  return `<div class="monitor-filters"><button>Pipeline: All</button><button>Last 24 hours</button><button>Status: All</button></div><table class="resource-table monitor"><thead><tr><th>Pipeline name</th><th>Run ID</th><th>Triggered by</th><th>Duration</th><th>Status</th><th>Rows written</th></tr></thead><tbody><tr data-target="monitor-result"><td>pl_copy_orders</td><td>demo-8f31</td><td>Manual</td><td>4 seconds</td><td><span class="success-pill">Succeeded</span></td><td>${result?.metrics?.rows_written??ORDERS.length}</td></tr></tbody></table><div class="monitor-detail"><h3>Activity runs</h3><div><strong>Copy orders</strong><span>landing/orders.csv → curated/orders.parquet</span><b>${ORDERS.length} records transferred</b></div></div>`;
}

function resultView(result,isTarget){
  if(result.columns)return `<section class="result-panel" ${isTarget?'data-target="result-panel"':''}><header>${esc(result.title)} <span>${result.rows.length} rows</span></header><div class="table-scroll"><table><thead><tr>${result.columns.map(x=>`<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${result.rows.map(row=>`<tr>${row.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
  return `<section class="result-panel" ${isTarget?'data-target="debug-result"':''}><header>${esc(result.title)}</header><dl>${Object.entries(result.metrics).map(([key,value])=>`<div><dt>${esc(key.replaceAll('_',' '))}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl></section>`;
}

function disabled(step,target){return step.target===target&&!isReviewing()?'':'disabled'}
function selected(value,option){return value===option?'value="'+esc(option)+'" selected':'value="'+esc(option)+'"'}

function renderTutor(lab,session,step){
  const reviewing=isReviewing(),canPrevious=session.view>0,canNext=session.view<session.active||(!reviewing&&step.pace==='manual');
  const percent=Math.round((session.view+1)/lab.steps.length*100);
  return `<aside class="tutor" id="tutor" aria-label="Guided mode"><div class="tutor-head" tabindex="0" title="Drag to move · double-click to restore default position"><div class="tutor-head-row"><span class="guided-label"><i></i>Guided mode</span><span class="tutor-step-nav"><button data-tutor="previous" aria-label="Previous step" ${canPrevious?'':'disabled'}>‹</button><span>Step ${session.view+1} of ${lab.steps.length}</span><button data-tutor="next" aria-label="Next step" ${canNext?'':'disabled'}>›</button></span></div><div class="tutor-progress"><span style="width:${percent}%"></span></div></div><div class="tutor-body"><div class="tutor-spark">✦</div><div><p class="instruction">${esc(step.instruction)}</p>${reviewing?'<small>Read-only review · use › to return to your active step.</small>':step.pace==='manual'?'<small>Review at your pace, then use › when ready.</small>':''}${state.why?`<div class="why-panel">${esc(step.why)}</div>`:''}${state.notice?`<div class="tutor-notice">${esc(state.notice)}</div>`:''}</div></div><div class="tutor-footer"><button data-tutor="why" aria-expanded="${state.why}">Why am I doing this?</button><button data-tutor="show">◎ Show me where</button></div></aside>`;
}

function bindLabEvents(){
  app.querySelectorAll('[data-target]').forEach(node=>{
    const event=node.matches('select,input,textarea')?'change':'click';
    node.addEventListener(event,e=>handleTarget(node.dataset.target,node.type==='checkbox'?(node.checked?'checked':'unchecked'):('value'in node?node.value:null),e));
  });
  app.querySelectorAll('[data-fill]').forEach(button=>button.addEventListener('click',()=>fillSample(button.dataset.fill)));
  document.querySelector('[data-tutor="previous"]')?.addEventListener('click',previousStep);
  document.querySelector('[data-tutor="next"]')?.addEventListener('click',nextStep);
  document.querySelector('[data-tutor="why"]')?.addEventListener('click',()=>{state.why=!state.why;renderLab()});
  document.querySelector('[data-tutor="show"]')?.addEventListener('click',showTarget);
}

function fillSample(target){
  const step=currentStep();if(step.target!==target||isReviewing())return;
  currentSession().values[step.id]=step.sample;
  if(step.pace==='manual'){state.notice='Sample inserted. Inspect it for as long as you need; nothing ran automatically.';save();return renderLab()}
  advanceActive(step);
}

function handleTarget(target,value,event){
  const step=currentStep(),session=currentSession();
  if(isReviewing()){state.notice='Completed steps are read-only. Use the next arrow to return to your active step.';return renderLab()}
  if(step.target!==target){state.notice='Follow the highlighted control for the current guided step.';return renderLab()}
  if(['input','select','code'].includes(step.action)){
    if(value!==step.sample){state.notice=`Use the guided value: ${step.sample}`;return renderLab()}
    session.values[step.id]=value;
    if(step.pace==='manual'){state.notice='Setting saved for review. Use the next arrow when you are ready.';save();return renderLab()}
  }
  if(step.action==='inspect'&&step.pace==='manual'){state.notice='Take your time to inspect this information, then use the next arrow.';return renderLab()}
  advanceActive(step);
}

function advanceActive(step){
  const session=currentSession(),lab=currentLab();
  if(step.recipe)session.result=executeRecipe(step.recipe);
  if(step.id==='compute-08')session.resources.compute={name:'demo-compute',status:'Running'};
  if(step.id==='adf-11')session.resources.pipeline={name:'pl_copy_orders',published:true};
  session.completed=[...new Set([...session.completed,step.id])];
  session.active++;session.view=session.active;state.why=false;state.notice='';
  if(session.active>=lab.steps.length){session.done=true;save();return renderCompletion()}
  save();announce(`Step ${session.active+1}: ${lab.steps[session.active].instruction}`);renderLab();
}

function previousStep(){const s=currentSession();if(s.view>0){s.view--;state.why=false;state.notice='';save();renderLab()}}
function nextStep(){
  const s=currentSession(),step=currentStep();
  if(s.view<s.active){s.view++;state.why=false;state.notice='';save();return renderLab()}
  if(step.pace!=='manual')return;
  if(['select','code'].includes(step.action)&&s.values[step.id]!==step.sample){state.notice='Complete the highlighted configuration before continuing.';return renderLab()}
  advanceActive(step);
}

function highlightTarget(pulse=false){
  document.querySelectorAll('.target-highlight,.target-pulse').forEach(x=>x.classList.remove('target-highlight','target-pulse'));
  const target=document.querySelector(`[data-target="${CSS.escape(currentStep().target)}"]`);
  if(target){target.classList.add('target-highlight');if(pulse)target.classList.add('target-pulse');target.scrollIntoView({block:'center',behavior:pulse?'smooth':'auto'})}
  return target;
}
function showTarget(){const before=currentSession().active,target=highlightTarget(true);positionTutor(true);if(target)target.focus({preventScroll:true});if(currentSession().active!==before)throw new Error('Show me where cannot advance progress')}

function clampPosition(position,tutor=document.querySelector('#tutor')){const m=8;return{x:Math.min(Math.max(m,position.x),Math.max(m,innerWidth-tutor.offsetWidth-m)),y:Math.min(Math.max(m,position.y),Math.max(m,innerHeight-tutor.offsetHeight-m))}}
function applyPosition(position,tutor=document.querySelector('#tutor')){if(tutor){tutor.style.left=`${Math.round(position.x)}px`;tutor.style.top=`${Math.round(position.y)}px`}}
function overlaps(a,b){return !(a.right+8<b.left||a.left-8>b.right||a.bottom+8<b.top||a.top-8>b.bottom)}
function positionTutor(avoidTarget=false){
  const tutor=document.querySelector('#tutor');if(!tutor)return;tutor.style.width='';
  const target=document.querySelector(`[data-target="${CSS.escape(currentStep().target)}"]`);
  const targetRegion=target?.closest('.notebook-title,.field-with-action,.pipeline-name,.editor-actions')||target;
  const tr=targetRegion?.getBoundingClientRect();
  if(state.tutorPos){const p=clampPosition(state.tutorPos,tutor);state.tutorPos=p;saveTutorPosition();const r={left:p.x,top:p.y,right:p.x+tutor.offsetWidth,bottom:p.y+tutor.offsetHeight};if(!avoidTarget||!tr||!overlaps(r,tr))return applyPosition(p,tutor)}
  const gap=14,corners=[{x:innerWidth-tutor.offsetWidth-gap,y:gap},{x:gap,y:gap},{x:innerWidth-tutor.offsetWidth-gap,y:innerHeight-tutor.offsetHeight-gap},{x:gap,y:innerHeight-tutor.offsetHeight-gap}];
  const score=p=>tr&&overlaps({left:p.x,top:p.y,right:p.x+tutor.offsetWidth,bottom:p.y+tutor.offsetHeight},tr)?1000:0;
  applyPosition(corners.reduce((best,p)=>score(p)<score(best)?p:best,corners[0]),tutor);
}
function enableTutorDrag(){
  const tutor=document.querySelector('#tutor'),head=tutor?.querySelector('.tutor-head');if(!head)return;let drag=null,pending=null,frame=null;
  const move=e=>{if(!drag||e.pointerId!==drag.id)return;e.preventDefault();pending=clampPosition({x:e.clientX-drag.dx,y:e.clientY-drag.dy},tutor);if(!frame)frame=requestAnimationFrame(()=>{applyPosition(pending,tutor);frame=null})};
  const end=e=>{if(!drag||e.pointerId!==drag.id)return;const r=tutor.getBoundingClientRect();state.tutorPos=clampPosition({x:r.left,y:r.top},tutor);saveTutorPosition();head.classList.remove('dragging');drag=null};
  head.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('button'))return;const r=tutor.getBoundingClientRect();drag={id:e.pointerId,dx:e.clientX-r.left,dy:e.clientY-r.top};head.setPointerCapture(e.pointerId);head.classList.add('dragging');e.preventDefault()});
  head.addEventListener('pointermove',move);head.addEventListener('pointerup',end);head.addEventListener('pointercancel',end);
  head.addEventListener('dblclick',e=>{if(!e.target.closest('button')){state.tutorPos=null;saveTutorPosition();positionTutor()}});
  head.addEventListener('keydown',e=>{if(!e.altKey||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;const delta={ArrowLeft:[-20,0],ArrowRight:[20,0],ArrowUp:[0,-20],ArrowDown:[0,20]}[e.key],r=tutor.getBoundingClientRect();state.tutorPos=clampPosition({x:r.left+delta[0],y:r.top+delta[1]},tutor);saveTutorPosition();applyPosition(state.tutorPos,tutor);e.preventDefault()});
}
addEventListener('resize',()=>{if(state.labId&&state.tutorPos){state.tutorPos=clampPosition(state.tutorPos);saveTutorPosition();positionTutor()}});

function renderCompletion(){
  const lab=currentLab();if(!lab)return renderLanding();
  const feedback=/^https:\/\/([a-z0-9-]+\.)?linkedin\.com\//i.test(PUBLIC_CONFIG.linkedInFeedbackUrl||'')?`<a class="feedback-link" href="${esc(PUBLIC_CONFIG.linkedInFeedbackUrl)}" target="_blank" rel="noopener noreferrer">Share feedback on LinkedIn ↗</a>`:`<p class="feedback-fallback">Did this simulation help? Return to the LinkedIn post where you found this demo and share what worked, what felt unrealistic, and what you would improve.</p>`;
  app.innerHTML=`<main id="main" class="completion-page"><section class="completion-card"><div class="completion-check">✓</div><span>Lab completed</span><h1>${esc(lab.title)}</h1><p>${esc(lab.completion)}</p><div class="skills-practiced"><h2>Skills practiced</h2>${lab.skills.map(skill=>`<span>${esc(skill)}</span>`).join('')}</div><div class="completion-actions"><button data-complete="repeat">Repeat this lab</button><a href="#labs">Choose another demo lab</a></div><div class="feedback-box"><h2>Your feedback would help</h2>${feedback}</div><small>This short simulation is a practice experience, not a professional qualification or official certification.</small></section></main>`;
  app.querySelector('[data-complete="repeat"]')?.addEventListener('click',()=>openLab(lab.id,true));
}

addEventListener('hashchange',route);
route();
