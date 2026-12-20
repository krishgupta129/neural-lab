'use strict';
function activation(){
 let a=state.act,i=a.i
 const formula=['σ(x) = 1 / (1 + e⁻ˣ)','f(x) = max(0, x)','tanh(x) = (eˣ − e⁻ˣ) / (eˣ + e⁻ˣ)','f(x) = max(αx, x)','f(x) = x if x ≥ 0, else α(eˣ − 1)','pᵢ = exp(zᵢ) / Σⱼ exp(zⱼ)'][i]
 const hints=['Squashes any real value into (0, 1). Its slope becomes small at both extremes.','Clips negative inputs to zero. We use slope 0 at the corner.','Centers its response around zero. Saturation slows gradients for large inputs.','A small slope keeps negative inputs active. The graph uses the right derivative at zero.','Exponential linear units approach −α on the left. The right derivative is shown at zero.','The first logit varies along x. The two other logits stay fixed. The three probabilities sum to 1.'][i]
 $('main').innerHTML=lab('Trace a nonlinear response and its local slope.',`<h3>Function</h3>${select('func','Activation',M.funcs,i)}
 ${range('x',i===5?'Logit 1':'Input x',a.x,-6,6,.01)}
 ${i===5?range('y','Logit 2',a.y,-6,6,.1)+range('z','Logit 3',a.z,-6,6,.1):[3,4].includes(i)?range('alpha','α',a.alpha,.01,1,.01):''}
 <label><input id="slope" type="checkbox" ${a.slope?'checked':''}> Show derivative</label>
 <p>${hints}</p>`,graph(M.funcs[i],'Click to set x')+'<div class="formula">'+formula+'</div><p><span class="blue">● Response</span> &nbsp; <span class="purple" id="legend"></span></p>')
 change('func',v=>{a.i=v;record();render()})
 for(let id of ['x','y','z','alpha'])if($(id))slide(id,v=>{a[id]=v;draw()})
 on('slope',()=>{a.slope=$('slope').checked;draw()})
 function fn(x){
   let out=M.activate(i,[x,a.y,a.z],a.alpha),f=out[0]
   return [f,[f*(1-f),+(x>0),1-f*f,x<0?a.alpha:1,x<0?f+a.alpha:1,f*(1-f)][i],...out.slice(1)]
 }
 function draw(){
   let {c,X,Y,el,read,t,b}=axes(-6,6,[0,5].includes(i)?-.2:i===3?-6.5:-1.4,[0,2,5].includes(i)?1.3:6.5)
   let pts=seq(361,k=>[-6+k/30,...fn(-6+k/30)])
   let out=fn(a.x)
   for(let k=0;k<=Number(a.slope);k++){
     path(c,pts.map(p=>[X(p[0]),Y(p[k+1])]),colors[k],2.7)
     dot(c,X(a.x),Y(out[k]),5,colors[k],'white')
   }
   path(c,[[X(a.x),t],[X(a.x),b]],css('muted'))
   $('metrics').innerHTML=stats([['Input',a.x],[i===5?'p₁':'Response',fmt(out[0],5)],['Slope',fmt(out[1],5)],...(i===5?[['p₂',fmt(out[2],4)],['p₃',fmt(out[3],4)]]:[])])
   $('legend').textContent=a.slope?'● Derivative':''
   el.onpointermove=e=>{let x=read(e)[0];tip(e,'x '+fmt(x)+'   f '+fmt(fn(x)[0])+'   f′ '+fmt(fn(x)[1]))}
   el.onclick=e=>{a.x=+Math.min(6,Math.max(-6,read(e)[0])).toFixed(2);$('x').value=$('xVal').value=a.x;draw()}
 }
 resizeFn=draw;draw()
}
function gradient(){
 const o=state.grad
 $('main').innerHTML=lab('Follow the optimizer across a least-squares loss surface.',`<h3>Optimization</h3>
 ${select('method','Optimizer',M.optimizers,o.method)}
 ${range('rate','Learning rate',o.rate,.005,.25,.005)}
 ${o.method===2?range('size','Batch size',o.size,2,16):''}
 ${transport()}<p>${['Average the gradients of all 32 samples.','Sample one row uniformly at each step. Noise can keep the path moving near the minimum.','Average a random batch sampled with replacement. Larger batches reduce variance.','Accumulate 90% of the previous velocity before adding the new gradient.','Scale each coordinate by its running RMS gradient (decay 0.9).','Combine bias-corrected first and second moments (β₁ = 0.9, β₂ = 0.999).'][o.method]}</p>
 <small>Click the surface to set the starting weight and bias. The plot rescales if an update leaves the frame.</small>`,
 graph('Loss landscape','Weight w × bias b')+'<div class="formula">L(w,b) = Σ(wxᵢ + b − yᵢ)² / 64</div>',lineGraph('Full loss by step'))
 let bg,extent
 function reset(p=o.path[0]){halt();o.m=[0,0];o.v=[0,0];o.path=[p];draw()}
 change('method',v=>{o.method=v;reset();render()})
 slide('rate',v=>o.rate=v);if($('size'))slide('size',v=>o.size=v)
 runner(()=>{
   if(o.path.length>=501){toast('Reset to start a new run.');return false}
   if(o.path.length===1)record()
   M.descend(o);draw();return o.path.length<501
 },()=>reset(),55)
 function draw(){
   let limit=Math.max(4,Math.ceil(Math.max(...o.path.flat().map(Math.abs))+.15))
   const {c,X,Y,el,l,r,t,b,read}=axes(-limit,limit,-limit,limit,'plot',8,8)
   if(!bg||extent!==limit){
     extent=limit
     bg=document.createElement('canvas');bg.width=500;bg.height=360
     let ctx=bg.getContext('2d'),pixels=ctx.createImageData(500,360)
     const base=M.loss([0,0]),A=(M.loss([1,0])+M.loss([-1,0]))/2-base,B=M.loss([1,0])-A-base,D=M.loss([0,1])-.5-base,E=mean(M.samples.map(p=>p[0]))
     for(let i=0;i<500*360;i++){
       let x=(i%500/250-1)*limit,y=(1-Math.floor(i/500)/180)*limit
       let loss=A*x*x+B*x+.5*y*y+D*y+E*x*y+base
       let q=Math.log(1+loss*5),s=Math.exp(-q*.6),h=(q*3)%1<.047?46:0
       pixels.data.set([20+38*Math.sin(q*.66)**2+h,19+145*s+h,54+153*Math.exp(-q*.25)+h,255],4*i)
     }
     ctx.putImageData(pixels,0,0)
   }
   c.drawImage(bg,l,t,r-l,b-t)
   const pts=o.path.map(([w,b])=>[X(w),Y(b)])
   path(c,pts,'#fcdb88',2);pts.forEach(p=>dot(c,...p,2,'#ffedb3'))
   dot(c,...pts[0],5,'#ffa960','#fff');dot(c,...pts.at(-1),6,'#fff','#00c2ed')
   el.onclick=e=>{let p=read(e);if(p.every(x=>Math.abs(x)<=limit))reset(p)}
   el.onpointermove=e=>{let p=read(e);tip(e,'w '+fmt(p[0])+'   b '+fmt(p[1])+'   L '+fmt(M.loss(p)))}
   const p=o.path.at(-1)
   $('metrics').innerHTML=stats([['Step',o.path.length-1],['Loss',fmt(M.loss(p),5)],['Weight',fmt(p[0])],['Bias',fmt(p[1])]])
   historyPlot(o.path.map(M.loss),0)
 }
 resizeFn=draw;draw()
}
