'use strict';
const weight=()=>+(Math.random()*2-1).toFixed(2)
function reshape(n){
 let prev=n.input.length
 for(let l of n.layers){
   l.w=l.b.map((_,i)=>seq(prev,j=>l.w[i]?.[j]??weight()))
   prev=l.b.length
 }
 n.unit=Math.min(n.unit,(n.layer?n.layers[n.layer-1].b:n.input).length-1)
}
function newNet(){
 let n={input:[.8,-.5,.4],layers:[5,4,2].map((k,i)=>({w:[],b:Array(k).fill(0),f:i===2?5:2})),layer:1,unit:0}
 reshape(n);return n
}
function network(){
 const n=state.net, l=n.layers[n.layer-1],arr=l?l.b:n.input
 const title=i=>!i?'Inputs':i===n.layers.length?'Output':'Hidden '+i
 const layerNames=seq(n.layers.length+1,title)
 $('main').innerHTML=lab('Select any neuron to inspect its calculation.',`<h3>Architecture</h3>
 <div class="flex">${btn('add','Add layer','Plus')}${btn('remove','','Minus','','Remove selected hidden layer')}</div>
 ${select('layer','Selected layer',layerNames,n.layer)}
 <div class="row">${btn('less','','Minus','','Remove last neuron')}<b>${arr.length} neurons</b>${btn('more','','Plus','','Add a neuron')}</div>
 ${l?select('fn','Activation',M.funcs,l.f):''}
 ${btn('prop','Propagate signal','Run','primary')}${btn('random','Randomize weights','Reset')}
 <hr><h3>Input values</h3>${n.input.map((v,i)=>range('in'+i,'x'+(i+1),v,-3,3,.01)).join('')}`,
 '<div class="row"><h3>Signal flow</h3><small><span class="blue">● Positive</span>　<span class="purple">● Negative</span></small></div><div id="net"></div><div id="metrics"></div>',
 `<section class="card"><div class="row"><h3>${title(n.layer)} · Neuron ${n.unit+1}</h3><small>${l?M.funcs[l.f]:'Input'}</small></div><div id="calc" class="formula"></div>
 <div class="weights">${l?range('bias','Bias',arr[n.unit],-3,3,.01)+l.w[n.unit].map((v,j)=>range('w'+j,'Weight '+(j+1),v,-3,3,.01)).join(''):'<p>Edit the input values to change the signal.</p>'}</div></section>`)
 function update(){reshape(n);render()}
 on('add',()=>{n.layers.splice(n.layers.length-1,0,{w:[],b:[0,0,0],f:1});n.layer=n.layers.length-1;update()})
 $('add').disabled=n.layers.length>=6
 $('remove').disabled=!l||n.layer===n.layers.length
 on('remove',()=>{n.layers.splice(n.layer-1,1);update()})
 change('layer',v=>{n.layer=v;n.unit=0;render()})
 $('less').disabled=arr.length===1;$('more').disabled=arr.length>=8
 on('less',()=>{arr.pop();update()});on('more',()=>{arr.push(0);n.unit=arr.length-1;update()})
 on('random',()=>{n.layers.forEach(x=>x.w=[]);update()})
 if(l){
   change('fn',v=>{l.f=v;draw()})
   slide('bias',v=>{arr[n.unit]=v;draw()})
   l.w[n.unit].forEach((_,j)=>slide('w'+j,v=>{l.w[n.unit][j]=v;draw()}))
 }
 n.input.forEach((_,i)=>slide('in'+i,v=>{n.input[i]=v;draw()}))
 runAction=()=>{record();draw(true)}
 on('prop',runAction)
 function draw(animate=false){
   const {values,z}=M.forward(n)
   const w=Math.max(540,120*n.layers.length+100),h=Math.max(310,Math.max(...values.map(a=>a.length))*48+55)
   const X=i=>50+(w-100)*i/n.layers.length,Y=(i,j)=>h/2+10+(j-(values[i].length-1)/2)*Math.min(65,(h-55)/values[i].length)
   let edges='',nodes=''
   values.forEach((row,i)=>{
     let x=X(i)
     nodes+=`<text x="${x}" y="17" fill="var(--muted)">${title(i)}</text>`
     row.forEach((v,j)=>{
       let y=Y(i,j),active=n.layer===i&&n.unit===j
       if(i)n.layers[i-1].w[j].forEach((a,k)=>{
         let d='M'+X(i-1)+' '+Y(i-1,k)+' L'+x+' '+y,clr=colors[+(a<0)]
         edges+=`<path d="${d}" stroke="${clr}" opacity="${active?.92:.18+.15*Math.abs(a)}" stroke-width="${.6+Math.abs(a)}"><title>Weight ${a} · contribution ${fmt(a*values[i-1][k])}</title></path>`
         if(animate&&a*values[i-1][k])edges+=`<circle r="3" fill="${clr}" opacity="0"><set attributeName="opacity" to="1" begin="${(i-1)*.65}s" dur=".65s"/><animateMotion path="${d}" dur=".65s" begin="${(i-1)*.65}s"/></circle>`
       })
       nodes+=`<g tabindex="0" role="button" aria-label="${title(i)} neuron ${j+1}" data-node="${i}-${j}"><title>${title(i)} · ${v}</title><circle cx="${x}" cy="${y}" r="20" fill="var(--bg)" stroke="${active?'var(--text)':colors[+(v<0)]}" stroke-width="${active?3:1.6}"/><circle cx="${x}" cy="${y}" r="18" fill="${colors[+(v<0)]}" opacity="${Math.min(.52,.12+Math.abs(v)*.29)}">${animate?`<animate attributeName="opacity" values="1;.2" begin="${i*.65}s" dur=".6s"/>`:''}</circle><text x="${x}" y="${y+4}" fill="var(--text)" font-size="11">${Math.abs(v)>=100?fmt(v,0).slice(0,6):+v.toFixed(2)}</text></g>`
     })
   })
   $('net').innerHTML=`<svg viewBox="0 0 ${w} ${h}" style="min-width:${w*.8}px" text-anchor="middle">${edges+nodes}</svg>`
   $('net').querySelectorAll('g').forEach(g=>{
     g.onclick=()=>{[n.layer,n.unit]=g.dataset.node.split('-').map(Number);render()}
     g.onkeydown=e=>{if(e.key==='Enter')g.onclick()}
   })
   $('metrics').innerHTML=stats([['Parameters',sum(n.layers.map(x=>x.b.length*(x.w[0].length+1)))],['Output vector',values.at(-1).map(x=>fmt(x)).join(' · ')]])
   $('calc').textContent=l?'z = '+l.w[n.unit].map((a,j)=>'('+fmt(values[n.layer-1][j])+' × '+a+')').join(' + ')+' + '+arr[n.unit]+' = '+fmt(z[n.layer-1][n.unit])+'   →   '+fmt(values[n.layer][n.unit],5):'x = '+arr[n.unit]
 }
 draw()
}
