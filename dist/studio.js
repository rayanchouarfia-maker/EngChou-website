const $=id=>document.getElementById(id)
const formatNumber=(n,d=10)=>String(+n.toPrecision(d))
function compileMath(expr,names=[]){
 const funcs={sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan,log:Math.log10,ln:Math.log,abs:Math.abs,sqrt:Math.sqrt,exp:Math.exp}
 const a=expr.replaceAll('**','^').match(/(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?|[a-z]+|[^\s]/gi)||[]
 let i=0
 function fail(){throw Error('Check the operators and parentheses. Use * for multiplication.')}
 function parse(min=0){
   let t=a[i++], f
   if(t==='-'||t==='+'){const x=parse(3);f=v=>t==='-'?-x(v):x(v)}
   else if(t==='('){f=parse();if(a[i++]!==')')fail()}
   else if(Object.hasOwn(funcs,t)){if(a[i++]!=='(')fail();const arg=parse();if(a[i++]!==')')fail();f=v=>funcs[t](arg(v))}
   else if(names.includes(t))f=v=>v[names.indexOf(t)]
   else if(t==='pi'||t==='e')f=()=>t==='pi'?Math.PI:Math.E
   else if(Number.isFinite(Number(t)))f=()=>Number(t)
   else fail()
   while(i<a.length){
     const op=a[i],p=({'+':1,'-':1,'*':2,'/':2,'^':3})[op]
     if(!p||p<min)break
     i++
     const l=f,r=parse(op==='^'?p:p+1)
     f=v=>op==='+'?l(v)+r(v):op==='-'?l(v)-r(v):op==='*'?l(v)*r(v):op==='/'?l(v)/r(v):l(v)**r(v)
   }
   return f
 }
 const fn=parse();if(i!==a.length)fail()
 return (...args)=>fn(args)
}
function svgResult(c){
 const line=(y,s,size)=>'<text x="24" y="'+y+'" font-size="'+size+'" fill="#173437">'+escapeHtml(s)+'</text>'
 return '<svg xmlns="http://www.w3.org/2000/svg" width="720" height="156" viewBox="0 0 720 156" style="background:white" font-family="monospace">'+line(32,'EngChou / '+c.title,16)+line(80,c.formula,Math.min(18,1050/(c.formula.length||1)))+line(127,c.displayResult+' '+(c.unit||''),Math.min(23,1000/(c.displayResult.length||1)))+'</svg>'
}
function exportTex(r){
 const safe=s=>String(s).replace(/[\\{}%$_&#^~]/g,v=>({'\\':'\\textbackslash{}','~':'\\textasciitilde{}','^':'\\textasciicircum{}'})[v]||'\\'+v)
 downloadBlob('\\documentclass{article}\n\\begin{document}\n\\section*{'+safe(r.title)+'}\n'+r.sections.slice(1).map(s=>'\\subsection*{'+safe(s.title)+'}\n'+safe(s.content||'')+(s.items||[]).map(c=>'\n\\par '+safe([c.title,c.formula,c.displayResult,c.unit].join(' '))).join('')).join('\n')+'\n\\end{document}',slugify(r.title)+'.tex','application/x-tex')
}
const paths={
solver:'M4 4h16M4 20h16M8 9l8 6m0-6-8 6',converter:'M3 7h17l-4-4M21 17H4l4 4',reports:'M5 3h9l5 5v13H5z M14 3v6h5M9 13h6m-6 4h5',ode:'M3 18Q8 0 12 12T21 6',pde:'M3 8l9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5',fluids:'M2 7q3-4 10 0t10 0M2 12q3-4 10 0t10 0M2 17q3-4 10 0t10 0',history:'M3 12a9 9 0 1 1 2 6M3 6v6h6m3-5v6l4 2',plot:'M3 3v18h18M6 6q7 24 15-3',upload:'M4 15v5h16v-5M12 16V3m-5 5 5-5 5 5',copy:'M8 8h12v13H8zM4 15V3h11',check:'M4 12l5 5L20 6',box:'M3 6l9-4 9 4v12l-9 4-9-4zM3 6l9 5 9-5M12 11v11',download:'M4 15v5h16v-5M12 3v13m-5-5 5 5 5-5'}
function icon(k){return `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="${paths[k]}"/></svg>`}
let current,zoom=1
function setupStudio(){
 const nav=document.querySelector('[data-route="tool-gas"]').parentNode
 for(const m of modules){
  const route='tool-'+m.id
  TOOLS_CATALOG[route]={...m,route,urlHash:'#/tools/'+m.id,title:m.name+' | EngChou',compute:m.calculate.bind(m),defaults:Object.fromEntries(m.fields.map(f=>[f[0],f[3]])),fields:m.fields.map(([key,label,unit])=>({key,label,unit,step:'any'}))}
  nav.insertAdjacentHTML('beforeend',`<button class="ek-nav-item" data-route="${route}"><span></span>${escapeHtml(m.name)}</button>`)
 }
 let n=0
 for(const b of document.querySelectorAll('.ek-nav-item')){
  if(paths[b.dataset.route])b.firstElementChild.outerHTML=icon(b.dataset.route)
  else b.firstElementChild.textContent=String(++n).padStart(2,'0')
 }
 for(const el of document.querySelectorAll('header .w-6,aside .w-6'))el.outerHTML='<img width="35" height="35" src="mark.svg" alt="">'
 $('sidebar').lastElementChild.innerHTML='<a class="source" href="engchou-source.zip" download>'+icon('download')+'<div><strong>Download source</strong><small>Code and editing guide</small></div></a>'
 $('sidebar').lastElementChild.className='device'
 if(location.hash)state.route=Object.values(TOOLS_CATALOG).find(t=>t.urlHash===location.hash)?.route||location.hash.slice(2)
 if(![...document.querySelectorAll('[data-route]')].some(b=>b.dataset.route===state.route))state.route='solver'
}
function syncNav(){
 for(const b of document.querySelectorAll('.ek-nav-item')){
  const active=b.dataset.route===state.route
  b.classList.toggle('active',active)
  if(active)$('crumb').innerHTML='Workspace <i>/</i> <b>'+escapeHtml(b.textContent.replace(/^\d\d/,'').trim())+'</b>'
 }
 $('saved').innerHTML=icon('history')+' History ('+state.history.length+')'
}
function makePlot(c){
 if(!c.solutions)return
 const name=c.displayResult.split(' = ')[0]
 const [l,r='0']=normalizeMathInput(c.formula).split('=')
 const fn=compileMath('('+l+')-('+r+')',[name])
 const roots=c.solutions.map(s=>Number(s.decimal)).filter(x=>Number.isFinite(x)&&Math.abs(fn(x))<1e-4)
 const a=Math.min(0,...roots),b=Math.max(0,...roots),mid=(a+b)/2
 const span=Math.max(6,(b-a)*1.72)/zoom
 const x0=mid-span/2
 const vals=Array.from({length:401},(_,i)=>fn(x0+span*i/400))
 const clean=vals.filter(Number.isFinite)
 if(!clean.length)return
 const low=Math.min(...clean,0),high=Math.max(...clean,0),dy=(high-low||1)*1.22,y0=low-dy*.1
 const X=x=> (x-x0)*520/span,Y=y=>300-(y-y0)*300/dy
 if(!Number.isFinite(dy+span)||dy<1e-100)return;let graph='',curve='',down=false
 const label=(x,y,s,col='#586D73',anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="monospace" font-size="14" fill="${col}">${s}</text>`
 for(let i=0;i<2;i++){
  const range=i?dy:span,start=i?y0:x0,unit=10**Math.floor(Math.log10(range/6))
  const tick=[1,2,5,10].find(n=>n*unit>=range/8)*unit
  for(let j=Math.ceil(start/tick);j<=(start+range)/tick;j++){
   const v=j*tick,p=i?Y(v):X(v)
   graph+=`<path d="${i?'M0 '+p+'h520':'M'+p+' 0v300'}" stroke="${j?'#d7e4e4':'#829798'}" stroke-width="${j?1:1.5}"/>`
   if(j&&p>18&&p<(i?288:502))graph+=i?label(Math.max(32,Math.min(X(0)-9,485)),p+5,formatNumber(v,4),'#60787b','end'):label(p,Math.min(Y(0)+20,292),formatNumber(v,4))
  }
 }
 vals.forEach((v,i)=>{if(!Number.isFinite(v)){down=false;return}curve+=(down?'L':'M')+i*1.3+' '+Y(v);down=true})
 graph+=`<path d="${curve}" fill="none" stroke="#008775" stroke-width="3.6" stroke-linejoin="round"/>`
 roots.forEach(x=>{
 const px=X(x),py=Y(0),t=formatNumber(x,4),w=t.length*9+18
 if(px<0||px>520)return
 const cy=py<48?py+42:py-32
 graph+=`<circle cx="${px}" cy="${py}" r="9" fill="#009982" opacity=".16"/><circle cx="${px}" cy="${py}" r="6" fill="#007867" stroke="white" stroke-width="2"/><rect x="${px-w/2}" y="${cy-13}" width="${w}" height="26" rx="6" fill="#143c3c"/>`+label(px,cy+5,t,'white')})
 return {fn,x0,span,Y,svg:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 300" width="520" height="300" role="img" aria-label="Equation residual by ${escapeHtml(name)}"><defs><pattern id="sq" width="13" height="12.5" patternUnits="userSpaceOnUse"><path d="M13 0H0V12.5" stroke="#e8f0f0" fill="none"/></pattern></defs><rect width="520" height="300" fill="#fbfdfd"/><rect width="520" height="300" fill="url(#sq)"/>${graph}</svg>`}
}
const examples=['3x² - 11x - 20 = 0','2x + 7 = 19','x³ - 4x = 0','sqrt(144) + 5²']
function renderSolverView(app){
 if(!current)current=solveFreeformExpression(examples[0])
 const c=current,h=escapeHtml
 let plot
 try{plot=makePlot(c)}catch{}
 const solutions=c.solutions||[],checked=solutions.length&&solutions.every(s=>s.verify.includes('(Verified)'))
 const title=solutions.length?solutions.length===1?'Solution':'Solutions':'Result'
 app.innerHTML=`<div class="heading"><h1>Equation Solver</h1><label class="ek-btn no-print" tabindex="0" id="importLabel">${icon('upload')} Import JSON<input type="file" hidden id="impJson" accept=".json"></label></div>
 <form id="entry" class="ek-panel"><div class="entryline"><input id="exprInput" aria-label="Equation or expression" spellcheck="false" autocomplete="off" maxlength="240" value="${h(c.formula)}"><button aria-label="Clear equation" type="button" id="clear" class="no-print">×</button><button class="ek-btn ek-btn-primary no-print" id="solveBtn">Solve</button></div>
 <div id="solverErr" role="alert"></div>
 <div class="examples no-print"><span>Try an example</span>${examples.map((e,i)=>`<button data-example="${i}" type="button">${h(e)}</button>`).join('')}</div></form>
 <div id="output"><div class="duo"><section class="ek-panel result">
 <div class="panelTitle"><h2>${title}</h2>${checked?`<span class="verified">${icon('check')} Verified</span>`:''}<button class="square no-print" id="copy" title="Copy answer" aria-label="Copy answer">${icon('copy')}</button></div>
 <div class="answers">${solutions.length?solutions.map(s=>`<div><strong>${h(c.displayResult.split(' = ')[0])} = ${h(s.exact)}</strong>${s.decimal!==s.exact?'<small>≈ '+h(s.decimal)+'</small>':''}</div>`).join(''):`<div><strong>${h(c.displayResult)}</strong><small>${h(c.altResult)}</small></div>`}</div>
 <div class="steps"><h3>Solution steps</h3><ol>${derivation(c,checked).map(s=>`<li>${h(s.replace('Normalized form: ','').replace('Standard form: ','').replace('Symbolic solution(s): ',''))}</li>`).join('')}</ol></div>
 </section>
 <section class="ek-panel graph"><div class="panelTitle"><h2>${plot?'Graph':'Calculation'}</h2>${plot?`<div class="zoom no-print"><button id="minus" aria-label="Zoom out">−</button><button id="fit">Fit</button><button id="plus" aria-label="Zoom in">+</button></div>`:''}</div>
 ${plot?`<div id="plot">${plot.svg}</div><div class="legend"><span></span><output id="xy">${h(c.formula.replace(/\s*=\s*0$/,''))}${/=\s*[^0\s]/.test(c.formula)?' · LHS − RHS':''}</output></div>`:`<div class="p-5"><p>${h(c.formula)}</p><p class="mt-4 text-ekMuted">${h(c.assumptions)}</p></div>`}
 </section></div><section class="export ek-panel">${renderExportBar(c)}</section></div>
 <div class="foot">Saved in this browser. Check results independently before using them in a design.</div>`
 const input=$('exprInput')
 function run(expr){
 try{const result=solveFreeformExpression(expr);current=result;zoom=1;pushHistory(result);renderSolverView(app)}
 catch(e){$('solverErr').textContent=e.message;$('output').hidden=true}
 }
 $('entry').onsubmit=e=>{e.preventDefault();run(input.value)}
 input.oninput=()=>{$('solverErr').textContent='';$('output').hidden=input.value!==c.formula}
 $('clear').onclick=()=>{input.value='';input.oninput();input.focus()}
 app.querySelectorAll('[data-example]').forEach(b=>b.onclick=()=>run(examples[b.dataset.example]))
 $('importLabel').onkeydown=e=>{if(e.key==='Enter')$('impJson').click()}
 $('impJson').onchange=async e=>{
 try{const file=e.target.files[0];if(file.size>1000000)throw Error();const data=JSON.parse(await file.text());if(typeof data.formula!=='string')throw Error();input.value=data.formula;run(data.formula)}
 catch{$('solverErr').textContent='Choose a solver JSON file containing a formula.'}}
 $('copy').onclick=async()=>{try{await navigator.clipboard.writeText(c.displayResult);showToast('Answer copied')}catch{window.prompt('Copy answer',c.displayResult)}}
 if(plot){
 for(const [id,k] of [['minus',.75],['plus',1.35],['fit',0]])$(id).onclick=()=>{zoom=k?Math.min(100,Math.max(.01,zoom*k)):1;renderSolverView(app)}
 const original=$('xy').textContent
 $('plot').onpointermove=e=>{
 const box=$('plot').getBoundingClientRect(),x=plot.x0+(e.clientX-box.left)/box.width*plot.span
 $('xy').textContent='x = '+formatNumber(x,5)+'   ·   y = '+formatNumber(plot.fn(x),5)}
 $('plot').onpointerleave=()=>$('xy').textContent=original
 }
 bindExportBar({...c,graph:plot?.svg})
 $('bRep').innerHTML=icon('reports')+' Add to report'
 $('bRep').onclick=()=>addCalcToActiveReport(c)
}


function derivation(c,checked){
 const eq=normalizeMathInput(c.formula).replace(/\s|\*/g,'')
 const q=eq.match(/^([+-]?\d*)x\^2([+-]\d*)x([+-]\d+)(?:=0)?$/)
 const coefficient=s=>s==='-'?-1:s==='+'||!s?1:+s
 if(q&&checked){
 const [a,b,k]=q.slice(1).map(coefficient),d=b*b-4*a*k
 if(a&&Number.isSafeInteger(d)&&d>=0)return [
 'Identify a = '+a+', b = '+b+', c = '+k,
 'Δ = b² − 4ac = '+d,
 'x = ('+(-b)+' ± √'+d+') / '+(2*a),
 c.displayResult
 ]
 }
 if(!c.solutions)return c.steps
 return [c.steps[1].replace('Normalized form: ',''),c.displayResult,...c.solutions.map(s=>s.exact+' → '+s.verify)]
}
function reportTools(app,rep){
 const h=escapeHtml
 $('rt').insertAdjacentHTML('beforebegin',`<div class="docbar no-print"><select aria-label="Active report" id="activeDoc" class="ek-input">${state.reports.map(r=>`<option value="${h(r.id)}" ${r===rep?'selected':''}>${h(r.title)}</option>`).join('')}</select><button id="newDoc" class="ek-btn">New report</button></div>`)
 $('activeDoc').onchange=e=>{state.activeReportId=e.target.value;saveState();render()}
 $('rt').addEventListener('input',e=>$('activeDoc').selectedOptions[0].textContent=e.target.value)
 $('newDoc').onclick=()=>{
 const id='rep-'+Date.now()
 state.reports.push({id,title:'Report '+(state.reports.length+1),sections:DEFAULT_REPORT_TEMPLATES.engineering.sections.map(s=>({...s,items:[]}))})
 state.activeReportId=id;saveState();render();$('rt').select()
 }
 for(const [idx,s] of rep.sections.entries()){
 const panel=app.querySelector('.st[data-i="'+idx+'"]').parentElement
 if(s.type==='calculations'){
  if(!s.items?.length)panel.insertAdjacentHTML('beforeend','<small>Add results from a calculator or your history.</small>')
  for(const [j,item] of (s.items||[]).entries()){
   const row=document.createElement('div');row.className='docbar'
   row.innerHTML=`<span>${h(item.displayResult)}</span><button class="ek-btn">Remove</button>`
   row.querySelector('button').onclick=()=>{s.items.splice(j,1);saveState();render()}
   panel.append(row)
  }
 }
 }
}

