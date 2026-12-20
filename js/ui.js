'use strict';
const M=MathLab, {seq,mean,sum,sq}=M
const $=id=>document.getElementById(id), esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const fmt=(x,n=3)=>Math.abs(x)>=1e5||Math.abs(x)<10**(-n)&&x!==0?x.toExponential(2):String(+x.toFixed(n))
const icons={
 Home:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 Files:'M3 6q0-2 2-2h5l3 3h6q2 0 2 2v9q0 2-2 2H5q-2 0-2-2z M3 11h18',
 Network:'M8 5a2.5 2.5 0 1 0 0 .01M8 19a2.5 2.5 0 1 0 0 .01M21 12a2.5 2.5 0 1 0 0 .01M7.8 6l8 5M8 18l8-5M5.5 8v8',
 Play:'M9 3h6m-5 0v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8',
 Curve:'M2 12h20M12 3v18M3 18c12 0 5-12 18-12',
 Grad:'M2 19l8-14 4 7 3-5 5 12zM5 14l3-1 2 2 3-3',
 Data:'M3 6a9 3.5 0 1 0 18 0 9 3.5 0 1 0-18 0v12a9 3.5 0 0 0 18 0V6M3 12a9 3.5 0 0 0 18 0',
 Learn:'M2 9l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 9v7',
 Search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
 Menu:'M3 5h18M3 12h18M3 19h18', Close:'M6 6l12 12M6 18L18 6',
 Plus:'M12 5v14M5 12h14', Minus:'M5 12h14',
 Sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 Moon:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z',
 Key:'M2 5h20v14H2zM6 9h.3m3.7 0h.3m3.7 0h.3m3.7 0h.3M6 12h.3m3.7 0h.3m3.7 0h.3m3.7 0h.3M9 15h6',
 Arrow:'M4 12h16m-6-6 6 6-6 6', Up:'M6 18 18 6M6 6h12v12',
 Next:'M9 6l6 6-6 6', Save:'M4 3h12l5 5v13H3V3zM8 3v6h8V3M8 21v-7h8v7',
 Run:'M6 4v16l14-8z', Pause:'M8 5v14M16 5v14', Reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
 Down:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5', Check:'M4 12l5 5 11-11',
 Pulse:'M2 12h5l3-8 4 16 3-8h5', Clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l4 2',
 Book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14', Edit:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',
 Copy:'M9 9h12v12H9zM5 15H3V3h12v2', Trash:'M4 6h16M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7',
 Help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9a3 3 0 1 1 4 3q-1 0-1 2M12 17h.01',
 Panel:'M3 4h18v16H3zM9 4v16'
}
const icon=(n,s=18)=>n?'<svg aria-hidden="true" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[n]+'"/></svg>':''
const btn=(id,label,ic='',cls='',hint='')=>`<button id="${id}" class="${cls}" ${hint?'data-tip="'+esc(hint)+'" aria-label="'+esc(hint)+'"':''}>${icon(ic)}${label}</button>`
const select=(id,label,opts,i)=>`<label>${label}<select id="${id}">${opts.map((o,k)=>`<option value="${k}" ${k===i?'selected':''}>${esc(o)}</option>`).join('')}</select></label>`
const range=(id,label,v,min,max,step=1)=>`<label><output id="${id}Val">${v}</output>${label}<input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}"></label>`
const on=(id,f,event='click')=>$(id).addEventListener(event,f), change=(id,fn)=>on(id,e=>fn(+e.target.value),'change')
function slide(id,fn){on(id,e=>{$(id+'Val').value=e.target.value;fn(+e.target.value)},'input')}
const stats=items=>'<div class="stats">'+items.map(([key,val])=>`<div><small>${key}</small><strong>${val}</strong></div>`).join('')+'</div>'
const lab=(desc,controls,view,extra='')=>`<div class="row heading"><div><h1>${pages[page][0]}</h1><p>${desc}</p></div>${btn('save','Save experiment','Save','primary')}</div>
<div class="lab"><section class="card controls">${controls}</section><div class="stack"><section class="card view">${view}</section>${extra}</div></div>`
const graph=(title,tag='')=>`<div class="row"><h3>${title}</h3><small>${tag}</small></div><canvas id="plot" aria-label="${title}"></canvas><div id="metrics"></div>`
const lineGraph=title=>`<section class="card"><h3>${title}</h3><canvas id="history" aria-label="${title}"></canvas></section>`
let toastTimer,timer,frame,resizeFn,runAction
function toast(t){clearTimeout(toastTimer);$('toast').textContent=t;$('toast').className='show';toastTimer=setTimeout(()=>$('toast').className='',4200)}
function tip(e,msg){
 const el=$('tip'); el.textContent=msg||'';el.style.display=msg?'block':'none'
 if(msg){el.style.left=Math.max(5,Math.min(innerWidth-el.offsetWidth-6,e.clientX+14))+'px';el.style.top=(e.clientY+el.offsetHeight+22>innerHeight?e.clientY-el.offsetHeight-10:e.clientY+15)+'px'}
}
document.addEventListener('pointermove',e=>{if(e.target.id!=='plot'&&e.target.id!=='history')tip(e,e.target.closest('[data-tip]')?.dataset.tip)})
document.addEventListener('pointerout',()=>tip(null))
function modal(title,html){$('modal').innerHTML=`<div class="row"><h2>${title}</h2>${btn('close','','Close','plain','Close dialog')}</div>${html}`;$('modal').showModal();on('close',()=>$('modal').close())}
function download(name,data,type){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
const colors=['#409dff','#ba78ff','#20d7c1','#ffb447','#fb679c','#85d257','#e1e460','#7481ff','#ff8361','#bdaccf','#208793','#e25451']
function canvas(id){
 const el=$(id),w=el.clientWidth,h=el.clientHeight,d=Math.min(devicePixelRatio,2)
 el.width=w*d;el.height=h*d
 const c=el.getContext('2d');c.scale(d,d);return {c,w,h,el}
}
function path(c,points,color,l=1){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=l;c.stroke()}
function dot(c,x,y,r,color,border){c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=color;c.fill();if(border){c.strokeStyle=border;c.lineWidth=1;c.stroke()}}
const css=n=>getComputedStyle(document.body).getPropertyValue('--'+n)
function axes(x0=-4,x1=4,y0=-4,y1=4,id='plot',nx=6,ny=6){
 const {c,w,h,el}=canvas(id),l=51,r=w-24,t=16,b=h-30
 const X=x=>l+(x-x0)*(r-l)/(x1-x0),Y=y=>b-(y-y0)*(b-t)/(y1-y0)
 const read=e=>[x0+(e.offsetX-l)*(x1-x0)/(r-l),y0+(b-e.offsetY)*(y1-y0)/(b-t)]
 c.font='11px Consolas, monospace';c.fillStyle=css('muted')
 const grid=css('line'),axis=css('muted')
 c.textAlign='center'
 nx=Math.min(nx,Math.max(2,Math.floor((r-l)/65)))
 seq(nx+1,i=>{let v=x0+(x1-x0)*i/nx,x=X(v);path(c,[[x,t],[x,b]],grid);c.fillText(fmt(v,2),x,b+19,55)})
 c.textAlign='right'
 seq(ny+1,i=>{let v=y0+(y1-y0)*i/ny,y=Y(v);path(c,[[l,y],[r,y]],grid);c.fillText(fmt(v,2),l-8,y+4,40)})
 c.beginPath();c.rect(l,t,r-l,b-t);c.clip()
 c.globalAlpha=.45
 path(c,[[l,Y(0)],[r,Y(0)]],axis);path(c,[[X(0),t],[X(0),b]],axis);c.globalAlpha=1
 el.onpointermove=e=>tip(e,read(e).map(k=>fmt(k)).join('  /  '))
 return {c,X,Y,l,r,t,b,el,read,x0,x1,y0,y1}
}
function historyPlot(a,start=1){
 let {c,X,Y,el,read}=axes(start,start+Math.max(1,a.length-1),0,Math.max(...a,1e-9)*1.1,'history',5,3)
 if(!a.length){el.onpointermove=null;return}
 const pts=a.map((v,i)=>[X(i+start),Y(v)])
 path(c,pts,colors[2],2);dot(c,...pts.at(-1),3,colors[2])
 el.onpointermove=e=>{let i=Math.max(0,Math.min(a.length-1,Math.round(read(e)[0])-start));tip(e,'Step '+(i+start)+' · '+fmt(a[i],5))}
}
function halt(){clearInterval(timer);timer=null;cancelAnimationFrame(frame);if($('run'))$('run').innerHTML=icon('Run')+'Run'}
function runner(step,reset,delay=90){
 function once(){if(!step())halt()}
 runAction=()=>{if(timer)return halt();$('run').innerHTML=icon('Pause')+'Pause';timer=setInterval(once,delay);once()}
 on('run',runAction);on('step',()=>{halt();once()});on('reset',()=>{halt();reset()})
}
const transport=()=>`<div class="flex">${btn('run','Run','Run','primary')}${btn('step','Step','','','Advance one step')}${btn('reset','','Reset','','Reset trajectory')}</div>`
