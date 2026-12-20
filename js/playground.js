'use strict';
function freshML(alg=1,t=alg===0?0:alg===3?2:1){
 return {alg,t,raw:M.generate(t),source:M.types[t],rate:.08,k:alg===2?5:3,paint:0}
}
function initialize(m){
 const raw=m.raw
 const bounds=[0,1].map(j=>{
   let a=raw.map(d=>d[j]),lo=Math.min(...a),hi=Math.max(...a)
   return [(lo+hi)/2,(hi-lo)/6||1]
 })
 m.bounds=bounds
 m.data=raw.map(d=>[...bounds.map(([mid,s],j)=>(d[j]-mid)/s),d[2]])
 m.centers=[]
 for(let i=0;i<m.k;i++){
   let score=d=>Math.min(...m.centers.map(q=>M.dist(d,q)))
   m.centers.push((i?m.data.reduce((p,d)=>score(d)>score(p)?d:p):m.data[0]).slice(0,2))
 }
 m.history=[];m.w=[0,0,0];m.step=0;delete m.root
}
const binary=data=>data.every(p=>[0,1].includes(p[2]))
function playground(){
 const m=state.ml, a=m.alg, cls=![0,3].includes(a), single=[2,4].includes(a)
 if(!m.data)initialize(m)
 const descriptions=[
 'Fit a straight line with batch updates on half the mean squared error.',
 'Fit a probability surface by minimizing binary cross-entropy.',
 'Vote among the k closest training points using Euclidean distance.',
 'Assign points to their nearest center, then move centers to group means.',
 'Split on x or y to minimize weighted Gini impurity. Leaves vote by majority.',
 'Update the separating line after each misclassified training point.'
 ]
 const param=[2,3,4].includes(a)?range('k',['','','Neighbors','Clusters','Maximum depth'][a],m.k,a===3?2:1,Math.min(m.raw.length,a===2?19:7)):range('rate','Learning rate',m.rate,.005,.25,.005)
 $('main').innerHTML=lab('Fit a model, add points and inspect predictions.',`<h3>Model settings</h3>
 ${select('alg','Algorithm',M.algorithms,a)}${select('source','Dataset',[...M.types,'Current Dataset Lab data',...(m.t===5?[m.source]:[])],m.t)}
 ${param}${cls?select('paint','Add points as',['Class 0 · blue','Class 1 · purple'],m.paint):''}
 ${single?'<div class="flex">'+btn('fit','Fit model','Run','primary')+btn('reset','','Reset','','Reset model')+'</div>':transport()}
 <p>${descriptions[a]}</p><small>Axes use centered features scaled to ±3 at the original extremes. Click the chart to add points and reset the fit.</small>`,graph(a===0?'Regression fit':a===3?'Cluster map':'Decision regions','<span id="count"></span>'),single?'':lineGraph(['Mean squared error','Cross-entropy','','Mean squared distance','','Error rate'][a]+' by step'))
 const reset=()=>{halt();initialize(m);draw()}
 const step=()=>{
   if(m.step>=500){toast('500 steps reached. Reset to run again.');return false}
   M.fitStep(m);draw();return m.step<500&&!(a===3&&m.history.at(-1)===m.history.at(-2))&&!(a===5&&m.history.at(-1)===0)
 }
 if(single){runAction=()=>{initialize(m);step();record()};on('fit',runAction);on('reset',reset)}
 else runner(()=>{if(!m.step)record();return step()},reset)
 change('alg',v=>{
   let next=freshML(v)
   if(m.t>=4||cls&&![0,3].includes(v)){
     if([0,3].includes(v)||binary(m.raw))Object.assign(next,{raw:m.raw,source:m.source,t:m.t})
     else toast('Loaded Twin moons for binary classification.')
   }
   next.k=Math.min(next.k,next.raw.length);state.ml=next;render()
 })
 change('source',v=>{
   if(v===5)return
   const raw=v===4?structuredClone(state.data.rows):M.generate(v)
   if(cls&&!binary(raw)){toast('Choose a dataset with class labels 0 and 1 for this model.');$('source').value=m.t;return}
   Object.assign(m,{raw,t:v,source:v===4?state.data.name:M.types[v],k:Math.min(m.k,raw.length)})
   initialize(m);render()
 })
 if(cls)change('paint',v=>m.paint=v)
 if($('k'))slide('k',v=>{m.k=v;reset()})
 else slide('rate',v=>m.rate=v)
 function draw(){
   let {el,c,X,Y,l,r,t,b,read}=axes(-4,4,-4,4,'plot',8,8)
   const pred=d=>M.predict(m,d)
   if(m.step&&a){
     let size=a===2?Math.max(6,Math.ceil(Math.sqrt(m.data.length)/2)):4
     c.globalAlpha=.21
     for(let i=l;i<r;i+=size)for(let j=t;j<b;j+=size){
       const y=pred(read({offsetX:i+size/2,offsetY:j+size/2}))
       c.fillStyle=colors[Math.round(y)];c.fillRect(i,j,size,size)
     }
     c.globalAlpha=1
   }
   if(m.step&&!a)path(c,[-4,4].map(x=>[X(x),Y(pred([x,0]))]),colors[2],3)
   if(m.step&&[1,5].includes(a)){
     let [u,v,z]=m.w
     if(v||u)path(c,[-4,4].map(x=>Math.abs(v)>Math.abs(u)?[X(x),Y((-z-u*x)/v)]:[X((-z-v*x)/u),Y(x)]),css('text'),1.6)
   }
   m.data.forEach(p=>dot(c,X(p[0]),Y(p[1]),4,a===3?m.step?colors[pred(p)]:css('muted'):colors[p[2]??0],css('panel')))
   if(a===3)m.centers.forEach(([x,y],i)=>{dot(c,X(x),Y(y),9,css('text'),css('panel'));dot(c,X(x),Y(y),5,colors[i])})
   el.onpointermove=e=>{
     let d=read(e),s='('+d.map(n=>fmt(n,2)).join(', ')+')'
     if(m.step)s+='   →   '+(a===3?'Cluster '+(pred(d)+1):!a?'ŷ = '+fmt(pred(d)):'Class '+Math.round(pred(d))+(a===5?'':' · p₁ = '+fmt(pred(d))))
     tip(e,s)
   }
   el.onclick=e=>{
     let d=read(e);if(d.some(x=>Math.abs(x)>4))return
     if(m.raw.length>=1000)return toast('Point limit reached (1,000).')
     m.raw.push([...d.map((x,j)=>x*m.bounds[j][1]+m.bounds[j][0]),cls?m.paint:null])
     m.t=5;m.source='Edited points';initialize(m);render()
   }
   $('count').textContent=m.data.length+' points'
   const metric=a===0?'MSE':a===3?'Mean distance²':'Train accuracy'
   const value=!m.step?'—':cls?fmt(mean(m.data.map(p=>+(Math.round(pred(p))===p[2])))*100,1)+'%':fmt(m.history.at(-1),5)
   $('metrics').innerHTML=stats([[single?'Status':'Step',single?m.step?'Fitted':'Ready':m.step],[metric,value],a===0?['Slope',fmt(m.w[0])]:a===3?['Centers',m.k]:['Class balance',m.data.filter(p=>p[2]===0).length+' / '+m.data.filter(p=>p[2]===1).length]])+
    ([0,1,5].includes(a)?'<div class="formula">'+(a===0?'ŷ':'z')+' = '+fmt(m.w[0])+'x '+(a?' + '+fmt(m.w[1])+'y ':'')+' + '+fmt(m.w[2])+'</div>':'')
   if($('metrics').querySelector('.formula')){
     const f=$('metrics').querySelector('.formula')
     f.textContent=f.textContent.replaceAll('+ -','− ')
   }
   if(!single)historyPlot(m.history)
 }
 resizeFn=draw;draw()
}
function dataset(){
 const d=state.data
 $('main').innerHTML=lab('Create a sample, inspect its distribution or bring your own data.',`<h3>Generator</h3>
 ${select('type','Shape',M.types,d.t)}${range('n','Rows',d.n,10,1000,10)}${range('noise','Noise',d.noise,0,1,.01)}
 ${btn('generate','Generate data','Pulse','primary')}
 <hr><h3>Files</h3><input type="file" id="file" accept=".csv,text/csv" hidden>
 ${btn('upload','Import CSV','Up')}${btn('csv','Export CSV','Down')}<a class="button" download href="data/Neural-Lab.xlsx">${icon('Down')}Excel samples</a>
 <small>CSV format · x, y, optional class. Use 2–1,000 rows with an optional header. Text labels are encoded in first-seen order.</small>`,
 graph(esc(d.name),d.rows.length+' rows')+`<div class="row">${select('chart','View',['Scatter plot','Histogram · x','Histogram · y'],d.chart)}${btn('send','Open in Playground','Arrow','primary')}</div>`,
 '<section class="card"><h3>Data preview</h3><div class="scroll"><table><thead><tr><th>#</th><th>x</th><th>y</th><th>Class</th></tr></thead><tbody>'+d.rows.map((p,i)=>'<tr><td>'+(i+1)+'</td>'+p.map(v=>'<td>'+(v??'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></section>')
 change('type',v=>d.t=v);slide('n',v=>d.n=v);slide('noise',v=>d.noise=v)
 on('generate',()=>{d.rows=M.generate(d.t,d.n,d.noise,Math.random()*2**32);d.name=M.types[d.t];record();render()})
 on('upload',()=>$('file').click())
 on('file',async e=>{
   const f=e.target.files[0];if(!f)return
   try{
     if(f.size>500000)throw Error('Use a CSV under 500 KB.')
     const rows=M.parseCSV(await f.text())
     d.rows=rows;d.name=f.name;record();render()
   }catch(err){toast(err.message);e.target.value=''}
 },'change')
 on('csv',()=>{let n=d.rows[0][2]===null?2:3;download('neural-data.csv',[['x','y','class'],...d.rows].map(p=>p.slice(0,n).join(',')).join('\r\n'),'text/csv')})
 on('send',()=>{let m=freshML(binary(d.rows)?1:d.rows[0][2]==null?0:3);Object.assign(m,{raw:structuredClone(d.rows),source:d.name,t:5,k:Math.min(m.k,d.rows.length)});delete active.ml;state.ml=m;go('ml')})
 change('chart',v=>{d.chart=v;draw()})
 function draw(){
   let values=[0,1].map(i=>d.rows.map(p=>p[i])), bounds=values.map(a=>{let lo=Math.min(...a),hi=Math.max(...a),pad=Math.max((hi-lo)*.09,Math.abs(lo)*1e-14,Math.abs(hi)*1e-14)||1;return [lo-pad,hi+pad]})
   if(!d.chart){
     const {c,X,Y,el,read}=axes(...bounds.flat())
     d.rows.forEach(([x,y,k])=>dot(c,X(x),Y(y),4,colors[k??0],css('panel')))
     el.onpointermove=e=>{
       let p=d.rows.find(([x,y])=>Math.hypot(X(x)-e.offsetX,Y(y)-e.offsetY)<6)
       tip(e,p?'x '+p[0]+'   y '+p[1]+(p[2]==null?'':'  ·  class '+p[2]):read(e).map(v=>fmt(v)).join(' / '))
     }
   }else{
     let i=d.chart-1,[lo,hi]=bounds[i],bins=Array(16).fill(0),dx=(hi-lo)/16
     for(let x of values[i])bins[Math.min(15,Math.floor((x-lo)/dx))]++
     const {c,X,Y,el,read}=axes(lo,hi,0,Math.max(...bins)+1)
     bins.forEach((n,k)=>{c.fillStyle=colors[i];c.fillRect(X(lo+k*dx),Y(n),X(lo+dx)-X(lo)-2,Y(0)-Y(n))})
     el.onpointermove=e=>tip(e,(bins[Math.floor((read(e)[0]-lo)/dx)]||0)+' observations')
   }
   $('metrics').innerHTML=stats([['Mean x',fmt(mean(values[0]))],['Mean y',fmt(mean(values[1]))],['Classes',new Set(d.rows.map(p=>p[2]).filter(v=>v!=null)).size]])
 }
 resizeFn=draw;draw()
}
