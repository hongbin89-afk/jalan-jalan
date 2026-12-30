// Node 20+. Rebuild or inspect the two Happy Garden geometry packs.
// node tools/geometry.cjs unpack scene.raw
// node tools/geometry.cjs pack scene.raw
// scene.raw contains the original interleaved sequence of attribute arrays
// specified by layout in geometry.js. Keep this working file outside the site.
const fs=require('node:fs')
const path=require('node:path')
const zlib=require('node:zlib')
const {Readable}=require('node:stream')
const {geometryFiles,geometryFields,geometryBytes,decodeGeometry}=require('../happy-garden/geometry.js')
const asset=file=>path.join(__dirname,'../happy-garden/assets',file)

function encode(file,raw){
  const blocks=[]
  for(const field of geometryFields){
    if(field.file!==file)continue
    const {offset,count,width,mode}=field
    const size=count*width*4
    if(mode==='raw'){
      blocks.push(raw.subarray(offset,offset+size))
      continue
    }
    const words=new Uint32Array(raw.buffer,raw.byteOffset+offset,count*width)
    const bytes=Buffer.allocUnsafe(size)
    for(let channel=0;channel<width;channel++){
      let previous=0
      for(let i=0;i<count;i++){
        const value=words[i*width+channel]
        const change=(value-previous)|0
        previous=value
        const code=mode==='delta'?(change<<1)^(change>>31):value
        const p=channel*4*count+i
        bytes[p]=code
        bytes[p+count]=code>>>8
        bytes[p+2*count]=code>>>16
        bytes[p+3*count]=code>>>24
      }
    }
    blocks.push(bytes)
  }
  return zlib.deflateSync(Buffer.concat(blocks),{level:9})
}

async function decode(packs){
  const buffer=new ArrayBuffer(geometryBytes)
  for(const [file,pack] of packs){
    const reader=Readable.toWeb(Readable.from([pack]).pipe(zlib.createInflate())).getReader()
    await decodeGeometry(file,reader,buffer)
  }
  return Buffer.from(buffer)
}

async function main(){
  const [action,filename]=process.argv.slice(2)
  if(!filename||!['pack','unpack'].includes(action))throw Error('Use pack or unpack and a raw file path')
  if(action==='unpack'){
    const packs=geometryFiles.map(file=>[file,fs.readFileSync(asset(file))])
    fs.writeFileSync(filename,await decode(packs),{flag:'wx'})
    return
  }
  const raw=fs.readFileSync(filename)
  if(raw.length!==geometryBytes)throw Error('Input size does not match layout')
  const packs=geometryFiles.map(file=>[file,encode(file,raw)])
  if(!raw.equals(await decode(packs)))throw Error('Geometry failed round-trip check')
  for(const [file,packed] of packs){
    fs.writeFileSync(asset(file),packed)
    console.log(file,packed.length,'bytes')
  }
}
main().catch(error=>{console.error(error);process.exitCode=1})
