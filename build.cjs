const fs=require('node:fs'),crypto=require('node:crypto')
const root=__dirname+'/'
const read=p=>fs.readFileSync(root+p,'utf8')
const base64=p=>fs.readFileSync(root+p).toString('base64')
const logo='data:image/svg+xml;base64,'+base64('mark.svg')
const book='data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,'+base64('data/Neural-Lab.xlsx')
const hashes=[]
let html=read('index.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>').replace('mark.svg',logo)
html=html.replace(/<script src="(js\/[^"]+)"><\/script>/g,(_,path)=>{
 let code=read(path).replaceAll('mark.svg',logo).replace('download href="data/Neural-Lab.xlsx"','download="Neural-Lab.xlsx" href="'+book+'"').replaceAll('\r\n','\n')
 hashes.push("'sha256-"+crypto.createHash('sha256').update(code).digest('base64')+"'")
 return '<script>'+code+'</script>'
})
html=html.replace("default-src 'self' file: data: blob:; style-src 'self' file:", "default-src 'none'; img-src data:; script-src "+hashes.join(' ')+"; style-src")

fs.writeFileSync(root+'Portable.html',html)
console.log('Standalone bytes',Buffer.byteLength(html))
