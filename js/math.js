'use strict';
const MathLab = (() => {
 const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
 const sum=a=>a.reduce((t,x)=>t+x,0), mean=a=>sum(a)/a.length
 const sq=x=>x*x, dist=(a,b)=>sq(a[0]-b[0])+sq(a[1]-b[1])
 const rng=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const funcs=['Sigmoid','ReLU','Tanh','Leaky ReLU','ELU','Softmax']
 function activate(i,v,a=.1){
   const ex=i===5?v.map(x=>Math.exp(x-Math.max(...v))):[]
   return v.map((x,k)=>[()=>1/(1+Math.exp(-x)),()=>Math.max(0,x),()=>Math.tanh(x),
      ()=>x<0?a*x:x,()=>x<0?a*Math.expm1(x):x,()=>ex[k]/sum(ex)][i]())
 }
 function forward(net){
   let values=[net.input], z=[]
   for(const l of net.layers){
     let logits=l.w.map((row,j)=>l.b[j]+sum(row.map((w,k)=>w*values.at(-1)[k])))
     z.push(logits); values.push(activate(l.f,logits))
   }
   return {values,z}
 }
 const types=['Linear trend','Twin moons','Three clusters','Concentric rings']
 function generate(t,n=120,noise=.22,seed=42){
   const rand=rng(seed), normal=()=>Math.sqrt(-2*Math.log(1-rand()))*Math.cos(Math.PI*2*rand())*noise
   return seq(n,i=>{
     let c=i%2, a=rand()*Math.PI, x,y
     if(t===0){x=rand()*6-3;y=.74*x+.5+normal()*2;c=null}
     if(t===1){x=(c?.5-Math.cos(a):Math.cos(a)-.5)*1.8+normal();y=(c?.25-Math.sin(a):Math.sin(a)-.25)*1.8+normal()}
     if(t===2){c=i%3;x=[-1.8,1.8,0][c]+normal()*2.4;y=[-1,-1,1.9][c]+normal()*2.4}
     if(t===3){x=(1+1.6*c)*Math.cos(2*a)+normal();y=(1+1.6*c)*Math.sin(2*a)+normal()}
     return [+x.toFixed(5),+y.toFixed(5),c]
   })
 }
 function parseCSV(raw){
   const lines=raw.replace(/^\uFEFF/,'').trim().split(/\r\n?|\n/).filter(l=>l.trim())
   const cells=l=>l.split(',').map(x=>x.trim().replace(/^"([^"]*)"$/,'$1').trim())
   const numeric=x=>/^[+-]?(?:\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(x)&&Math.abs(+x)<=1e12
   if(!lines.length)throw Error('The file is empty.')
   let len=cells(lines[0]).length
   if(![2,3].includes(len))throw Error('Use two or three comma-separated columns (x, y, optional class).')
   let header=cells(lines[0]).every(x=>/^[a-z_]/i.test(x))
   if(header)lines.shift()
   if(lines.length<2||lines.length>1000)throw Error('Use between 2 and 1,000 data rows.')
   const preserveIds=len===3&&lines.every(l=>/^(?:[0-9]|1[01])$/.test(cells(l)[2]))
   const labels=new Map()
   return lines.map((line,i)=>{
     const r=cells(line), label=r[2]
     if(r.length!==len||!r.slice(0,2).every(numeric)||(len===3&&!label))throw Error('Invalid row '+(i+1+Number(header))+'. Check column count and numeric x, y (up to 10¹²).')
     if(len===3&&!labels.has(label))labels.set(label,labels.size)
     if(labels.size>12)throw Error('Use at most 12 distinct classes.')
     return [+r[0],+r[1],len===2?null:preserveIds?+label:labels.get(label)]
   })
 }
 // Greedy binary CART. Scan sorted thresholds with cumulative counts.
 function tree(data,depth){
   const n=data.length,p=sum(data.map(d=>d[2]))
   if(!depth||!p||p===n)return {v:p/n}
   let best=Infinity,split
   for(let j=0;j<2;j++){
     const s=data.slice().sort((a,b)=>a[j]-b[j]);let l=0
     for(let i=1;i<n;i++){
       l+=s[i-1][2]
       if(s[i][j]===s[i-1][j])continue
       const cost=l*(1-l/i)+(p-l)*(1-(p-l)/(n-i))
       if(cost<best){best=cost;split={j,t:(s[i][j]+s[i-1][j])/2}}
     }
   }
   if(!split)return {v:p/n}
   const {j,t}=split, left=data.filter(d=>d[j]<t),right=data.filter(d=>d[j]>=t)
   if(!left.length||!right.length)return {v:p/n}
   return {j,t,left:tree(left,depth-1),right:tree(right,depth-1)}
 }
 function nearest(centers,d){
   let k=0
   centers.forEach((p,i)=>{if(dist(p,d)<dist(centers[k],d))k=i})
   return k
 }
 const algorithms=['Linear regression','Logistic regression','K-nearest neighbors','K-means','Decision tree','Perceptron']
 function predict(m,d){
   let [x,y]=d,[u,v,b]=m.w
   switch(m.alg){
     case 0:return u*x+b
     case 1:return 1/(1+Math.exp(-u*x-v*y-b))
     case 2:{
       let top=[]
       for(const p of m.data){
         let r=dist(p,d),i=top.length
         if(i===m.k&&r>=top[i-1][0])continue
         while(i&&top[i-1][0]>r)i--
         top.splice(i,0,[r,p[2]])
         if(top.length>m.k)top.pop()
       }
       return mean(top.map(p=>p[1]))
     }
     case 3:return nearest(m.centers,d)
     case 4:{let t=m.root;while(t.v===undefined)t=d[t.j]<t.t?t.left:t.right;return t.v}
     case 5:return +(u*x+v*y+b>=0)
   }
 }
 function fitStep(m){
   const {alg,data,rate}=m
   if(alg===4)m.root=tree(data,m.k)
   if(alg===3){
     const groups=m.centers.map(()=>[])
     data.forEach(p=>groups[predict(m,p)].push(p))
     m.centers=groups.map((g,k)=>g.length?[0,1].map(j=>mean(g.map(p=>p[j]))):m.centers[k])
   }
   if([0,1,5].includes(alg)){
     const grad=[0,0,0]
     data.forEach(p=>{
       let error=predict(m,p)-p[alg===0?1:2]
       ;[p[0],alg?p[1]:0,1].forEach((v,k)=>{
         if(alg===5)m.w[k]-=rate*error*v
         else grad[k]+=error*v/data.length
       })
     })
     m.w=m.w.map((x,i)=>x-rate*grad[i])
   }
   m.step++
   const loss=mean(data.map(p=>{
     const v=predict(m,p)
     if(!alg)return sq(v-p[1])
     if(alg===3)return dist(p,m.centers[v])
     if(alg===1)return -Math.log(Math.max(1e-15,p[2]?v:1-v))
     return +(Math.round(v)!==p[2])
   }))
   m.history.push(loss)
 }
 const optimizers=['Batch GD','Stochastic GD','Mini-batch GD','Momentum','RMSprop','Adam']
 const samples=seq(32,i=>{let x=(i-12)/8;return [x,.85*x-.65+.32*Math.sin(i*3.1+1)]})
 const loss=([w,b])=>mean(samples.map(([x,y])=>sq(w*x+b-y)))/2
 function descend(o){
   const {method,rate}=o, t=o.path.length, [w,b]=o.path.at(-1)
   const batch=[1,2].includes(method)?seq(method===1?1:o.size,()=>samples[Math.floor(Math.random()*samples.length)]):samples
   const errors=batch.map(([x,y])=>w*x+b-y)
   const g=[mean(errors.map((e,i)=>e*batch[i][0])),mean(errors)]
   o.path.push([w,b].map((p,i)=>{
     o.m[i]=.9*o.m[i]+(method===5?.1:1)*g[i]
     const beta=method===5?.999:.9
     o.v[i]=beta*o.v[i]+(1-beta)*sq(g[i])
     let u=g[i]
     if(method===3)u=o.m[i]
     if(method===4)u/=Math.sqrt(o.v[i])+1e-8
     if(method===5)u=o.m[i]/(1-.9**t)/(Math.sqrt(o.v[i]/(1-.999**t))+1e-8)
     return p-rate*u
   }))
 }
 return {seq,sum,mean,sq,dist,rng,funcs,activate,forward,types,generate,parseCSV,algorithms,predict,fitStep,optimizers,samples,loss,descend}
})()
if(typeof module!=='undefined')module.exports=MathLab
