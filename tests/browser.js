'use strict';
(async()=>{
 let count=0,errors=[],section='Start'
 const check=(v,msg)=>{if(!v)throw Error(section+' / '+msg);count++}
 const click=id=>{if(!$(id))throw Error('Missing '+id);$(id).click()}
 const set=(id,n,type='change')=>{$(id).value=n;$(id).dispatchEvent(new Event(type))}
 const wait=n=>new Promise(r=>setTimeout(r,n))
 window.addEventListener('error',e=>errors.push(section+' · '+e.message))
 const save=()=>{click('save');$('name').value=section;$('naming').requestSubmit();check(state.files[0].name===section,'Save')}
 try{
   state={...defaults(),theme:'dark',files:[],done:[],runs:0,lesson:0}
   section='Dashboard';go('home');click('theme');check(state.theme==='light','Light');click('theme')
   click('new');click('res0');check(page==='net','New network')
   section='Network';click('add');click('more');check(state.net.layers[2].b.length===4,'Add')
   click('less');click('remove');check(state.net.layers.length===3,'Remove')
   set('layer',1);set('fn',0);set('bias',2,'input');set('w0',1.5,'input');set('in0',.25,'input')
   click('prop');check($('net').querySelector('animateMotion'),'Animation')
   check(state.net.layers[0].w[0][0]===1.5,'Weight');click('random');save()
   section='ML';go('ml')
   for(let i=0;i<6;i++){
     set('alg',i)
     if($('k'))set('k',3,'input')
     if($('fit'))click('fit')
     else {click('step');click('run');await wait(120);halt()}
     check(state.ml.history.every(Number.isFinite)&&state.ml.step>0,M.algorithms[i])
     click('reset');check(!state.ml.step,'Reset')
   }
   set('alg',1);set('source',3);set('paint',1)
   const rect=$('plot').getBoundingClientRect()
   $('plot').dispatchEvent(new MouseEvent('click',{clientX:rect.x+rect.width/2,clientY:rect.y+100}))
   check(state.ml.raw.length===121,'Add observation')
   click('step');save()
   section='Activations';go('act')
   for(let i=0;i<6;i++){set('func',i);set('x',-.25,'input');check(!$('metrics').textContent.includes('NaN'),M.funcs[i])}
   set('y',1,'input');click('slope');check(!state.act.slope,'Slope');save()
   section='Gradient';go('grad')
   for(let i=0;i<6;i++){
     set('method',i);click('step');click('run');await wait(85);halt()
     check(state.grad.path.length>=3&&state.grad.path.flat().every(Number.isFinite),M.optimizers[i])
     click('reset');check(state.grad.path.length===1,'Reset')
   }
   save()
   section='Data';go('data')
   for(let i=0;i<4;i++){set('type',i);set('n',90,'input');click('generate');check(state.data.rows.length===90,'Generate')}
   set('chart',1);set('chart',2);set('chart',0)
   const dt=new DataTransfer();dt.items.add(new File(['x,y,class\n0,1,cat\n2,3,dog\n4,5,cat'],'points.csv'))
   $('file').files=dt.files;$('file').dispatchEvent(new Event('change'));await wait(100)
   check(state.data.rows.length===3,'CSV import')
   let exports=[]
   document.addEventListener('click',e=>{if(e.target.tagName==='A'){exports.push(e.target.download);e.preventDefault()}})
   const native=HTMLAnchorElement.prototype.click
   HTMLAnchorElement.prototype.click=function(){exports.push(this.download)}
   click('csv');save();click('send');check(state.ml.data.length===3,'Playground transfer')
   section='Experiments';go('files');click('Copy0');check(state.files.length===6,'Copy')
   click('Edit0');$('name').value='Renamed';$('naming').requestSubmit();check(state.files[0].name==='Renamed','Rename')
   click('Down0');check(exports.join(',')==='neural-data.csv,Renamed.json','Export');HTMLAnchorElement.prototype.click=native
   click('load0');check(page==='data'&&state.data.rows.length===3,'Load');go('files');click('Trash0');click('delete')
   check(state.files.length===5,'Remove')
   for(let i=0;i<5;i++){click('load'+i);check(page===state.files[i].p,'Load '+i);go('files')}
   const canonical=x=>JSON.stringify(x,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([a],[b])=>a.localeCompare(b))):v)
   state.files.forEach(f=>{
     const copy=readExperiment(JSON.stringify({version:1,...f}))
     check(copy.p===f.p&&canonical(copy.content)===canonical(f.content),'Round-trip '+f.p)
   })
   let rejected=false
   try{readExperiment('{"version":1,"p":"grad","content":{"method":45}}')}catch{rejected=true}
   check(rejected,'Invalid JSON snapshot')
   const json=new DataTransfer()
   json.items.add(new File([JSON.stringify({version:1,...state.files[0]})],'run.json'))
   $('snapshot').files=json.files;$('snapshot').dispatchEvent(new Event('change'));await wait(100)
   check(state.files.length===6,'Import JSON')
   section='Academy';go('learn')
   lessons.forEach((lesson,i)=>{click('lesson'+i);click('answer'+((lesson[7]+1)%3));check(state.done.length===i,'Incorrect');click('answer'+lesson[7]);check(state.done.length===i+1,'Pass')})
   click('next');check(page==='home'&&JSON.parse(localStorage.getItem(key)).done.length===8,'Persistence')
   click('search');set('query','gradient','input');click('res0');check(page==='grad','Search')
   document.dispatchEvent(new KeyboardEvent('keydown',{key:'1',altKey:true}));check(page==='home','Shortcut')
   click('shortcuts');click('close');click('help');click('close')
 }catch(e){errors.push(section+' · '+e.stack)}
 halt()
 const result=document.createElement('pre');result.style='position:fixed;top:0;left:0;z-index:55;background:#12223c;color:white;white-space:pre-wrap;padding:18px;margin:0;max-width:100%'
 result.textContent=count+' checks passed. '+(errors.length?errors.join('\n'):'No browser errors.')
 document.body.append(result)
})()
