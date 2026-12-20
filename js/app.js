'use strict';
const pages={
 home:['Dashboard','Home',dashboard],files:['Experiments','Files',manager],
 net:['Neural Network','Network',network,'Build & visualize','#529fff'],
 ml:['ML Playground','Play',playground,'Train 6 algorithms','#a77aff'],
 act:['Activation Functions','Curve',activation,'Explore nonlinearities','#33d5c9'],
 grad:['Gradient Descent','Grad',gradient,'Compare optimizers','#ff9f61'],
 data:['Dataset Lab','Data',dataset,'Generate & explore','#ee77cc'],
 learn:['Earth Academy','Learn',academy]
}
const labs=['net','ml','act','grad','data']
function defaults(){
 return {net:newNet(),ml:freshML(),act:{i:0,x:1,y:.5,z:0,alpha:.1,slope:true},
 grad:{method:5,size:6,rate:.12,m:[0,0],v:[0,0],path:[[-2.9,2.6]]},
 data:{name:M.types[1],t:1,n:120,noise:.22,rows:M.generate(1),chart:0}}
}
let page='home',state={...defaults(),theme:'dark',files:[],runs:0,done:[],lesson:0},active={},saved=true
const key=document.body.hasAttribute('data-test')?'neural-lab.test':'neural-lab.v1'
try{
 let cached=JSON.parse(localStorage.getItem(key))
 if(cached&&Array.isArray(cached.files)&&Array.isArray(cached.done))Object.assign(state,cached)
}catch{saved=false;toast('Could not restore this browser’s storage. Export important runs.')}
function persist(){
 try{localStorage.setItem(key,JSON.stringify(state));saved=true}
 catch{saved=false;toast('Storage unavailable or full. Export experiments before closing.')}
 if($('storage'))$('storage').textContent=saved?'Local storage':'Session only'
 return saved
}
function record(){state.runs++;persist()}
function go(p){page=p;document.body.classList.remove('open');$('modal').close();render();window.scrollTo(0,0)}
function render(){
 halt();cancelAnimationFrame(frame);resizeFn=runAction=null;tip(null)
 document.body.dataset.theme=state.theme
 document.title=pages[page][0]+' · Neural Lab'
 let link=p=>`<button class="nav ${page===p?'selected':''}" data-go="${p}">${icon(pages[p][1],19)}${pages[p][0]}</button>`
 $('side').innerHTML=`<button class="brand" data-go="home"><img src="mark.svg" width="39" alt="">Neural Lab</button>
 <nav><h4>Workspace</h4>${link('home')+link('files')}<h4>Laboratories</h4>${labs.map(link).join('')}<h4>Learning</h4>${link('learn')}</nav>
 <footer>${btn('shortcuts','Keyboard shortcuts','Key','nav')}${btn('help','Quick guide','Help','nav')}
 <div class="status"><i></i><span id="storage">${saved?'Local storage':'Session only'}</span><small>v1.0</small></div></footer>`
 $('top').innerHTML=`<div class="flex">${btn('menu','',innerWidth<=900?'Menu':'Panel','plain','Toggle sidebar')}<span class="crumb">${labs.includes(page)?'Laboratories':page==='learn'?'Learning':'Workspace'}${icon('Next',15)}</span><b>${pages[page][0]}</b></div><div class="flex">
 <button id="search">${icon('Search',16)}<span>Search Neural Lab</span><kbd>Ctrl K</kbd></button>
 ${btn('theme','',state.theme==='dark'?'Sun':'Moon','plain','Switch appearance')}</div>`
 on('menu',()=>{document.body.classList.toggle(innerWidth<=900?'open':'collapsed');resizeFn?.()})
 on('theme',()=>{state.theme=state.theme==='dark'?'light':'dark';render()})
 on('search',()=>chooser(false));on('shortcuts',shortcuts)
 on('help',()=>modal('Quick guide',`<p>Start in Dataset Lab. Choose Twin moons, generate a sample and open it in ML Playground. Run logistic regression and compare its boundary with a decision tree.</p><p>Save experiment creates a local snapshot. Reopen it in Experiments to update, duplicate or export JSON. Use Import JSON to restore an exported copy. Current lab settings also persist in this browser. Keep this folder in place and export important results before clearing browser data.</p><p>Dashboard activity counts new model runs, forward passes, optimizer runs, activation changes and generated or imported samples. Quiz passes unlock lesson credit.</p><button data-go="learn">${icon('Learn')} Earth Learning Academy</button>`))
 pages[page][2]()
 if($('save'))on('save',saveExperiment)
 persist()
}
function shortcuts(){
 modal('Keyboard shortcuts',[['Ctrl + K','Search'],['Alt + 1–8','Open pages in sidebar order'],['Ctrl + S','Save current lab'],['Space','Run or pause in supported labs'],['?','Keyboard shortcuts'],['Esc','Close a dialog or mobile menu']].map(([k,t])=>'<div class="row item"><span>'+t+'</span><kbd>'+k+'</kbd></div>').join(''))
}
function chooser(create){
 modal(create?'New experiment':'Search Neural Lab',`<p>${create?'Start with default settings. Save your current setup first to keep a copy.':'Find labs, lessons and saved experiments.'}</p><input type="search" placeholder="Search…" id="query" autofocus><div id="results"></div>`)
 let options=(create?labs:Object.keys(pages)).map(p=>[pages[p][0],pages[p][1],()=>{if(create){state[p]=defaults()[p];delete active[p]}go(p)}])
 if(!create)options.push(...state.files.map(f=>[f.name,pages[f.p][1],()=>openFile(f)]),...lessons.map((v,i)=>[v[0],'Book',()=>{state.lesson=i;go('learn')}]))
 function filter(){
   let items=options.filter(v=>v[0].toLowerCase().includes($('query').value.toLowerCase()))
   $('results').innerHTML=items.map(([s,ic],i)=>btn('res'+i,esc(s),ic,'nav')).join('')||'<p>No matches.</p>'
   items.forEach((v,i)=>on('res'+i,v[2]))
 }
 filter();$('query').focus();on('query',filter,'input');on('query',e=>{if(e.key==='Enter')$('res0')?.click()},'keydown')
}
const stamp=()=>Date.now()+Math.random()
function openFile(f){state[f.p]=structuredClone(f.content);active[f.p]=f.id;go(f.p)}
function namePrompt(title,value,submit,fn){
 modal(title,`<form id="naming"><label>Experiment name<input id="name" maxlength="70" required value="${esc(value)}"></label><button class="primary">${submit}</button></form>`)
 $('name').select()
 on('naming',e=>{e.preventDefault();let name=$('name').value.trim();if(!name)return $('name').focus();$('modal').close();fn(name);render()},'submit')
}
function saveExperiment(){
 halt()
 const old=state.files.find(f=>f.id===active[page])
 namePrompt(old?'Update experiment':'Save experiment',old?.name||[pages[page][0],page==='ml'?M.algorithms[state.ml.alg]:page==='grad'?M.optimizers[state.grad.method]:page==='act'?M.funcs[state.act.i]:page==='data'?state.data.name:state.net.layers.length+' layers'].join(' · '),old?'Update snapshot':'Save snapshot',name=>{
   const f={id:old?.id||stamp(),name,p:page,time:Date.now(),content:structuredClone(state[page])}
   state.files=[f,...state.files.filter(x=>x!==old)];active[page]=f.id
   if(persist())toast('Experiment saved locally.')
 })
}
function list(files,full){
 return files.map((f,i)=>`<div class="item row"><button id="load${i}" class="entry"><span class="badge" style="--accent:${pages[f.p][4]}">${icon(pages[f.p][1],19)}</span><span>${esc(f.name)}<small>${pages[f.p][0]} · ${new Date(f.time).toLocaleString()}</small></span></button>
 ${full?'<div class="actions">'+[['Edit','Rename'],['Copy','Duplicate'],['Down','Export JSON'],['Trash','Delete']].map(([ic,s])=>btn(ic+i,'',ic,'plain',s)).join('')+'</div>':btn('open'+i,'','Next','plain','Open experiment')}</div>`).join('')
}
function bindFiles(files,full){
 files.forEach((f,i)=>{
   on('load'+i,()=>openFile(f))
   if(!full)return on('open'+i,()=>openFile(f))
   on('Edit'+i,()=>namePrompt('Rename experiment',f.name,'Rename',v=>f.name=v))
   on('Copy'+i,()=>{state.files.unshift({...structuredClone(f),id:stamp(),time:Date.now(),name:f.name.slice(0,63)+' · Copy'});render()})
   on('Down'+i,()=>download(f.name.replace(/[^\w.-]/g,'_')+'.json',JSON.stringify({version:1,...f},null,2),'application/json'))
   on('Trash'+i,()=>{modal('Delete experiment?',`<p>The saved snapshot “${esc(f.name)}” will be removed from this browser.</p>${btn('delete','Delete snapshot','Trash')}`);on('delete',()=>{state.files=state.files.filter(x=>x!==f);$('modal').close();render()})})
 })
}
function manager(){
 $('main').innerHTML=`<div class="row heading"><div><h1>Experiments</h1><p>${state.files.length} saved on this device</p></div><div class="flex"><input id="snapshot" type="file" hidden accept=".json,application/json">${btn('import','Import JSON','Up')}${btn('new','New experiment','Plus','primary')}</div></div>
 <section class="card">${list(state.files,true)||'<p>Open a laboratory and choose Save experiment to create your first snapshot.</p>'}</section>`
 on('import',importExperiment);on('snapshot',receiveExperiment,'change')
 bindFiles(state.files,true);on('new',()=>chooser(true))
}
function dashboard(){
 const recent=state.files.slice(0,3),progress=Math.round(100*state.done.length/lessons.length)
 const next=lessons.findIndex((_,i)=>!state.done.includes(i))
 const examples=[['Multilayer perceptron','net'],['Twin moons classification','ml'],['Adam optimization','grad']]
 $('main').innerHTML=`<div class="hero">
 <canvas id="wave" aria-hidden="true"></canvas><div class="heroText"><h1>Make intelligence <em>visible.</em></h1>
 <p>Your interactive AI and machine learning laboratory.</p>
 <div class="flex">${btn('new','New experiment','Plus','primary')}<button data-go="learn">${icon('Learn')}Open academy</button></div></div></div>
 <div class="sectionTitle row"><h2>Explore laboratories</h2></div>
 <div class="tiles">${labs.map((p,i)=>`<button data-go="${p}" class="tile card" style="--accent:${pages[p][4]}">${icon('Up',16)}<canvas id="art${i}"></canvas><b>${pages[p][0]}</b><small>${pages[p][3]}</small></button>`).join('')}</div>
 <div class="lower"><section class="card"><div class="row"><h2>Recent experiments</h2><button class="text" data-go="files">View all ${icon('Arrow',15)}</button></div>
 ${list(recent,false)||examples.map(([label,p],i)=>`<div class="item row"><button class="entry" id="ex${i}"><span class="badge" style="--accent:${pages[p][4]}">${icon(pages[p][1],19)}</span><span>${label}<small>${pages[p][0]}</small></span></button><small class="tag">Example</small>${btn('launch'+i,'','Next','plain','Open example')}</div>`).join('')}</section>
 <section class="card progress"><h2>Learning progress</h2>
 <div class="summary"><div class="ring" style="--progress:${progress}%"><b>${progress}%</b></div><div><strong>Earth Academy</strong><p>${state.done.length} of ${lessons.length} lessons complete</p>
 <button class="text" id="resume">${next<0?'Review lessons':progress?'Continue learning':'Start learning'} ${icon('Arrow',16)}</button></div></div>
 ${stats([['Saved',state.files.length],['Lab activities',state.runs],['Quiz passes',state.done.length]])}</section></div>`
 on('new',()=>chooser(true));on('resume',()=>{state.lesson=Math.max(next,0);go('learn')})
 if(recent.length)bindFiles(recent,false)
 else examples.forEach(([,p],i)=>{let start=()=>{state[p]=defaults()[p];delete active[p];go(p)};on('ex'+i,start);on('launch'+i,start)})
 resizeFn=()=>{cancelAnimationFrame(frame);wave();illustrations()};resizeFn()
}
document.addEventListener('click',e=>{let p=e.target.closest('[data-go]')?.dataset.go;if(p)go(p)})
on('shade',()=>document.body.classList.remove('open'))
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')document.body.classList.remove('open')
 if($('modal').open)return
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();chooser(false)}
 else if(e.altKey&&/^[1-8]$/.test(e.key)){e.preventDefault();go(Object.keys(pages)[+e.key-1])}
 else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'&&labs.includes(page)){e.preventDefault();saveExperiment()}
 else if(!e.target.closest('input,select,button')){
   if(e.key==='?')shortcuts()
   if(e.code==='Space'&&runAction){e.preventDefault();runAction()}
 }
})
let resizeTimer
window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>resizeFn?.(),100)})
window.addEventListener('pagehide',persist)
document.addEventListener('visibilitychange',()=>{if(document.hidden)persist()})
window.addEventListener('error',e=>{halt();toast('Unexpected error. '+e.message)})
render()
