'use strict';
// Reconstruct supported fields only. No markup, executable code or serialized trees
// are trusted from an experiment file.
function readExperiment(text){
 const file=JSON.parse(text)
 const check=ok=>{if(!ok)throw Error('Invalid or unsupported Neural Lab snapshot.')}
 const num=(n,min,max)=>{check(Number.isFinite(n)&&n>=min&&n<=max);return n}
 const int=(n,lo,hi)=>{check(Number.isInteger(n));return num(n,lo,hi)}
 const str=(s,n)=>{check(typeof s==='string'&&s.trim()&&s.length<=n);return s}
 const list=(v,min,max,fn)=>{check(Array.isArray(v));int(v.length,min,max);return v.map(fn)}
 const vector=(a,size,limit)=>list(a,size,size,v=>num(v,-limit,limit))
 function rows(a){
   return list(a,2,1000,row=>{
     check(Array.isArray(row)&&row.length===3)
     return [num(row[0],-1e14,1e14),num(row[1],-1e14,1e14),row[2]===null?null:int(row[2],0,11)]
   })
 }
 check(file?.version===1&&labs.includes(file.p)&&file.content)
 let {content:s,p}=file,c
 if(p==='net'){
   const input=list(s.input,1,8,n=>num(n,-3,3))
   let prev=input.length
   const layers=list(s.layers,1,6,l=>{
     const b=list(l.b,1,8,n=>num(n,-3,3))
     const w=list(l.w,b.length,b.length,row=>vector(row,prev,3))
     prev=b.length
     return {w,b,f:int(l.f,0,5)}
   })
   let layer=int(s.layer,0,layers.length)
   c={input,layers,layer,unit:int(s.unit,0,(layer?layers[layer-1].b:input).length-1)}
 }else if(p==='act'){
   c={i:int(s.i,0,5),x:num(s.x,-6,6),y:num(s.y,-6,6),z:num(s.z,-6,6),alpha:num(s.alpha,.01,1),slope:!!s.slope}
 }else if(p==='data'){
   c={rows:rows(s.rows),t:int(s.t,0,3),n:int(s.n,10,1000),noise:num(s.noise,0,1),chart:int(s.chart,0,2),name:str(s.name,300)}
 }else if(p==='grad'){
   c={method:int(s.method,0,5),size:int(s.size,2,16),rate:num(s.rate,.005,.25),m:vector(s.m,2,1e8),v:vector(s.v,2,1e12),path:list(s.path,1,501,v=>vector(v,2,1e5))}
   check(c.v.every(x=>x>=0))
 }else{
   let alg=int(s.alg,0,5),raw=rows(s.raw)
   check([0,3].includes(alg)||binary(raw))
   c={alg,raw,t:int(s.t,0,5),source:str(s.source,300),paint:int(s.paint,0,1),rate:num(s.rate,.005,.25),k:int(s.k,alg===3?2:1,Math.min(raw.length,alg===2?19:7))}
   initialize(c)
   let step=int(s.step,0,[2,4].includes(alg)?1:500)
   if([2,4].includes(alg)){if(step)M.fitStep(c)}
   else{
     c.step=step;c.history=list(s.history,step,step,x=>num(x,0,1e8))
     c.w=vector(s.w,3,1e7)
     if(alg===3)c.centers=list(s.centers,c.k,c.k,v=>vector(v,2,10))
   }
 }
 return {p,name:str(file.name,70),content:c,time:Date.now(),id:stamp()}
}
function importExperiment(){
 $('snapshot').click()
}
async function receiveExperiment(e){
 const file=e.target.files[0]
 if(!file)return
 try{
   if(file.size>1500000)throw Error()
   const item=readExperiment(await file.text())
   state.files.unshift(item)
   if(persist())toast('Experiment imported.')
   go('files')
 }catch{toast('Choose a valid Neural Lab v1 JSON file under 1.5 MB.');e.target.value=''}
}
