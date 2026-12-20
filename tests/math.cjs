'use strict'
const M=require('../js/math.js')
const assert=require('node:assert/strict')
let count=0
function test(condition){assert.ok(condition);count++}
function near(x,y,tol=1e-9){test(Math.abs(x-y)<tol)}
const v=[-1,0,1]
near(M.activate(0,v)[1],.5)
near(M.activate(1,v)[0],0)
near(M.activate(2,v)[0],-Math.tanh(1))
near(M.activate(3,v)[0],-.1)
near(M.activate(4,v)[0],.1*(Math.exp(-1)-1))
near(M.sum(M.activate(5,[900,900,899])),1)
near(M.forward({input:[1,2],layers:[{w:[[3,-1]],b:[1],f:1}]}).values[1][0],2)
const raw=M.generate(0)
test(raw.length===120&&raw[0][0]===-2.47125)
for(let i=0;i<4;i++){
 const rows=M.generate(i,1000)
 test(rows.flat().every(n=>n===null||Number.isFinite(n)))
 test(JSON.stringify(rows)===JSON.stringify(M.generate(i,1000)))
}
for(let txt of ['','a,b\n2,','a,b\n1,2\n4,0,5','2,3\n=1,4','0,0\nInfinity,2','1,1\n2,1e15']){
 assert.throws(()=>M.parseCSV(txt));count++
}
test(M.parseCSV('x,y,label\r\n"1",2,a\n3,4,b')[1][2]===1)
test(M.parseCSV('x,y,label\n1,1,1\n4,3,0')[0][2]===1)
const classification=[[-2,0,0],[-1,1,0],[-1,-1,0],[1,1,1],[1,-1,1],[2,0,1]]
for(let alg=0;alg<6;alg++){
 let m={alg,data:alg?classification:M.seq(7,i=>[i-3,2*(i-3)+1,null]),w:[0,0,0],centers:[[-2,0],[2,0]],rate:.1,k:alg===3?2:3,history:[],step:0}
 const steps=[250,100,1,4,1,10][alg]
 for(let j=0;j<steps;j++)M.fitStep(m)
 test(m.history.every(Number.isFinite))
 if(!alg){near(m.w[0],2);near(m.w[2],1)}
 else if(alg===3){near(m.centers[0][0],-4/3);near(m.centers[1][0],4/3)}
 else for(const point of classification)test(Math.round(M.predict(m,point))===point[2])
 console.log(M.algorithms[alg],steps,'steps, final metric',m.history.at(-1))
}
const rand=Math.random
try{
 for(let method=0;method<6;method++){
   Math.random=M.rng(101)
   const o={method,rate:.08,path:[[-2.9,2.6]],size:6,m:[0,0],v:[0,0]}
   for(let i=0;i<160;i++)M.descend(o)
   let last=o.path.at(-1)
   test(M.loss(last)<.1)
   test(o.path.flat().every(Number.isFinite))
   console.log(M.optimizers[method],M.loss(o.path[0]).toFixed(6),'=>',M.loss(last).toFixed(6),last)
 }
}finally{Math.random=rand}
console.log(count+' numerical and data checks passed')
