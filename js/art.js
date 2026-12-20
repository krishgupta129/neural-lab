'use strict';
// Parametric wave sheets. Every luminous point is projected in the browser.
function wave(){
 const {c,w,h}=canvas('wave'),rand=M.rng(417)
 let stars=seq(360,()=>[rand(),rand(),rand()])
 let last=0
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches
 function draw(ms){
   if(!still)frame=requestAnimationFrame(draw)
   if(ms&&ms-last<50)return
   last=ms
   let time=ms*.00032
   c.clearRect(0,0,w,h)
   c.globalCompositeOperation='lighter'
   for(let [x,y,a] of stars){
     c.globalAlpha=.3+.22*Math.sin(x*75+time*3);dot(c,x*w,y*h,a*1.25,x>.64?'#9766ff':'#42bdff')
   }
   const grad=c.createLinearGradient(0,0,w,0)
   ;['#1673ff','#00d9ff','#229aff','#545aff','#974aff','#dc60ff'].forEach((v,i)=>grad.addColorStop(i/5,v))
   c.fillStyle=grad;c.strokeStyle=grad
   for(let j=0;j<57;j++){
     let q=j/56,phase=q*2.55+.45*Math.sin(time)
     let pts=[]
     for(let k=0;k<=185;k++){
       let u=k/185,x=u*w
       let y=h*(.53+.27*Math.sin(u*7.7+phase-1.45+time*.38)+.105*Math.cos(u*12.5-3*q+time*.52)+.22*(q-.5)+.09*Math.sin(q*5+u*5+time))
       pts.push([x,y])
     }
     c.globalAlpha=.15+.14*(1-q);c.lineWidth=j%6?.45:.85
     c.beginPath();pts.forEach(([x,y])=>c.lineTo(x,y));c.stroke()
     c.globalAlpha=.63+.21*Math.sin(q*10+time)
     c.beginPath()
     pts.forEach(([x,y],i)=>{let r=.58+.35*Math.sin(i*.125+q*5+time)+.3*(1-q);c.moveTo(x+r,y);c.arc(x,y,r,0,Math.PI*2)})
     c.fill()
   }
   c.globalAlpha=1;c.globalCompositeOperation='source-over'
 }
 draw(0)
}
function illustrations(){
 for(let i=0;i<5;i++){
   const {w,h,c}=canvas('art'+i),r=M.rng(154),s=Math.min(w/185,h/100)
   c.translate(w/2,h/2);c.scale(s,s)
   const color=['#469dff','#a478ff','#26d8d3','#ff975c','#ec72cc'][i]
   const gradient=c.createRadialGradient(0,0,0,0,0,94)
   gradient.addColorStop(0,color+'22');gradient.addColorStop(1,color+'00');c.fillStyle=gradient;c.fillRect(-95,-55,190,110)
   if(!i){
     let layers=[3,5,4,2].map((n,j)=>seq(n,k=>[(j-1.5)*38,(k-(n-1)/2)*18]))
     layers.slice(1).forEach((a,j)=>a.forEach(p=>layers[j].forEach(q=>path(c,[p,q],color+(r()>.7?'ce':'64')))))
     c.shadowColor=color;c.shadowBlur=9
     layers.flat().forEach(([x,y])=>dot(c,x,y,3.8,'#66baff','#bce8ff'))
   }
   if(i===1){
     for(let j=0;j<94;j++){
       let x=r()*130-65,y=(r()-.5)*77
       if(Math.abs(y+.56*x)<5)continue
       let clr=y+.56*x<0?'#ae76ff':'#548bff'
       c.shadowBlur=5;c.shadowColor=clr;dot(c,x,y,r()*1.6+1.3,clr)
     }
     c.setLineDash([5,4]);path(c,[[-68,38],[68,-38]],'#d1bbff',1.7)
   }
   if(i===2){
     for(let x=-60;x<=60;x+=20)path(c,[[x,-40],[x,40]],'#39ccc52b')
     for(let y=-40;y<=40;y+=20)path(c,[[-70,y],[70,y]],'#39ccc52b')
     path(c,[[0,-44],[0,44]],'#57d7d391');path(c,[[-73,0],[73,0]],'#57d7d391')
     c.shadowColor=color;c.shadowBlur=8
     path(c,seq(141,k=>[k-70,-29*Math.tanh((k-70)/18)]),color,2.8);dot(c,0,0,3.6,'white')
   }
   if(i===3){
     c.rotate(-.37)
     seq(7,j=>{c.beginPath();c.ellipse(0,0,13+j*10,6+j*5,0,0,7);c.strokeStyle=color;c.globalAlpha=1-j*.105;c.lineWidth=1.4;c.stroke()})
     c.globalAlpha=1
     let pts=[[-42,-29],[43,-18],[-21,-12],[19,-6],[0,0]]
     path(c,pts,'#ffb16c',1.8);c.shadowColor=color;c.shadowBlur=7
     pts.forEach(p=>dot(c,...p,3.1,'#ffe5b0',color))
   }
   if(i===4){
     const face=(pts,fill)=>{c.beginPath();pts.forEach(p=>c.lineTo(...p));c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle='#ffb0e655';c.stroke()}
     for(let j=0;j<5;j++)for(let k=0;k<5;k++){
       let x=(j-k)*13,y=(j+k)*6-6,z=7+Math.floor(r()*34)+(j===2?10:0)
       face([[x-12,y-z],[x,y-z+5],[x,y],[x-12,y-5]],'#aa55bd')
       face([[x+12,y-z],[x,y-z+5],[x,y],[x+12,y-5]],'#643282')
       face([[x-12,y-z],[x,y-z-5],[x+12,y-z],[x,y-z+5]],'#f796e4')
     }
   }
 }
}
