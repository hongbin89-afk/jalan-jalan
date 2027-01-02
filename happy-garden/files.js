// Made by the build: every file with its fingerprint and size
const FILES={"assets/cars.bin.deflate":["e242ea5a69d8",6698469],
"assets/street.bin.deflate":["004de6613ada",4463786],
"assets/characters/frank.pack":["1d5a29175d2d",1354451],
"assets/characters/guard.pack":["f7be2f3a596a",1232043],
"assets/vehicles/iswara.pack":["0aac96a4bd95",1193636],
"assets/vehicles/corolla.pack":["be4f95abc6a7",1000085],
"assets/vehicles/hiace.pack":["ed01f3f1f370",997721],
"assets/characters/biker.pack":["d3a45f620e0b",979123],
"assets/characters/giuzai.pack":["d93f9725e75d",947302],
"assets/vehicles/myvi.pack":["3747ebf20d1b",875904],
"assets/vehicles/saga.pack":["a2b1926163bc",827891],
"assets/vehicles/jazz.pack":["e5e35159e630",683545],
"assets/characters/rider-arms.pack":["c0696619b807",424418],
"assets/characters/1403-bulldog.pack":["ff29195a38c2",323381],
"assets/textures/wirapaint.jpg":["411308b42830",304727],
"assets/textures/leaf.webp":["b2a56c1a880a",281414],
"assets/vehicles/Rockrider.pack":["59bd0f905c92",264519],
"assets/audio/1403-bulldog-bark.wav.deflate":["33121933ed1a",261462],
"assets/textures/front0.jpg":["a0833a190987",253984],
"assets/textures/grass.jpg":["639a0b0ff8dd",247934],
"assets/textures/front2.jpg":["cc08e8774b32",243224],
"assets/textures/pebble.jpg":["e0c07a322f58",239142],
"assets/textures/road.jpg":["c53383dd42c2",214559],
"assets/textures/wear.webp":["ec408bb8dfdf",212816],
"assets/textures/sheet.jpg":["a6b75c667f07",205685],
"assets/textures/cement.jpg":["4cfcf30abc7e",201232],
"assets/textures/front1.jpg":["35ff62765131",195005],
"assets/textures/stucco.jpg":["33b3461f46c4",189003],
"assets/textures/tile.jpg":["f3f96563a692",179774],
"assets/textures/w124lamp.jpg":["2f225e2bc73b",149730],
"assets/textures/steel.jpg":["b42478f205b9",144875],
"assets/textures/vitarapaint.jpg":["0fbf053fa169",137822],
"assets/textures/vioslamp.jpg":["d7b548cb43dc",126207],
"assets/textures/wiralamp.jpg":["efac293c84e9",115758],
"assets/textures/camrylamp.jpg":["641726938eee",98766],
"assets/textures/floral.jpg":["ee387185745f",80148],
"assets/textures/slab.jpg":["fb2a0f542286",63474],
"assets/textures/camrypaint.jpg":["d30358c80b46",60279],
"assets/audio/guard-no2.mp3":["7f3725bf13d8",51140],
"assets/ground.deflate":["cf9d20be8114",38058],
"assets/audio/guard-no1.mp3":["5bbb22cecfe6",35780],
"assets/audio/giuzai-bark.wav.deflate":["a53876173fb1",34315],
"assets/textures/vitaralamp.jpg":["13e41b87fb14",32784],
"assets/textures/iswaralamp.jpg":["84cbba45e76a",30941],
"assets/textures/brick.jpg":["4b497e1ff103",28440],
"assets/audio/guard-ask1.mp3":["ed5c9d63bb97",20107],
"assets/audio/guard-ask2.mp3":["25b70505972b",18226],
"assets/audio/guard-hello.mp3":["40c0a4fa810b",13524],
"assets/textures/plaster.jpg":["6282f265679c",12853],
"assets/textures/roadname.webp":["0c3f2f5293db",3776],
"assets/textures/brand.webp":["1401db506c4d",2754],
"assets/textures/model.webp":["8898129e8f47",2688],
"assets/textures/shade.webp":["2835db08aa75",2662],
"assets/textures/tyre.webp":["b931aa630c12",2532],
"assets/textures/letter.webp":["d51388b964be",1926],
"assets/textures/pillar.webp":["7b1483ada741",1884],
"assets/textures/mesh.webp":["7945b2c0cbe5",470]}
// Fetching, keeping and unpacking everything the street is made of. This runs before the large scripts have arrived, so the downloads start at once.
// Each file is asked for by its fingerprint, and a copy stays on the device: the next visit needs the network for the page itself only.
const HG=(()=>{
  const total=Object.entries(FILES).reduce((n,[k,v])=>n+(/audio/.test(k)?0:v[1]),0),waiting=new Map(),SHELF='happy-garden-files'
  const shelf=(async()=>{try{return self.caches?await caches.open(SHELF):null}catch(e){return null}})()
  const load=document.getElementById('load'),bar=document.getElementById('bar'),note=document.getElementById('note');let got=0,stage=0
  // the bar is moved by the compositor, so it also runs on while the page is busy building
  function show(part,seconds=.25,text){if(bar){bar.style.transition='transform '+seconds+'s '+(seconds>1?'cubic-bezier(.2,.6,.3,1)':'linear');bar.style.transform='scaleX('+Math.min(1,part).toFixed(3)+')'}if(text&&note)note.textContent=text}
  function add(n){got+=n;if(!stage)show(.03+.57*got/total,.25,got<total?'Fetching the street '+Math.min(99,Math.round(100*got/total))+'%':'Unpacking')}
  async function read(path){
    const [print,size]=FILES[path]||[],url=path+(print?'?h='+print:''),box=print?await shelf:null,counts=print&&!/audio/.test(path)
    if(box)try{const hit=await box.match(url);if(hit){const b=new Uint8Array(await hit.arrayBuffer());if(b.length===size){if(counts)add(size);return b}}}catch(e){}
    let error
    for(let go=0;go<3;go++){                                                 // a dropped connection should not end the visit
      let had=0
      try{
        const response=await fetch(url);if(!response.ok)throw Error('HTTP '+response.status)
        let b
        if(response.body&&size){const r=response.body.getReader();b=new Uint8Array(size);for(;;){const {done,value}=await r.read();if(done)break;if(had+value.length>size)throw Error('unexpected size');b.set(value,had);had+=value.length;if(counts)add(value.length)}if(had!==size)throw Error('incomplete')}
        else b=new Uint8Array(await response.arrayBuffer())
        if(box)box.put(url,new Response(b,{headers:{'content-type':'application/octet-stream'}})).catch(()=>{})      // no room, or a private window: fetched again next time
        return b
      }catch(e){error=e;if(counts)add(-had);await new Promise(f=>setTimeout(f,300+900*go))}
    }
    throw Error('Could not load '+path+' ('+error.message+')')
  }
  const bytes=path=>{const p=waiting.get(path)||read(path);waiting.delete(path);return p}
  const inflated=b=>new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))
  const open=b=>new Response(inflated(b)).arrayBuffer()
  // after the opening: take what is out of date off the shelf
  async function tidy(){
    const box=await shelf;if(!box)return
    try{const now=new Set(Object.entries(FILES).map(([k,v])=>new URL(k+'?h='+v[0],location.href).href));for(const q of await box.keys())if(!now.has(q.url))await box.delete(q)}catch(e){}
  }
  for(const k in FILES)if(!/audio/.test(k)){const p=read(k);p.catch(()=>{});waiting.set(k,p)}
  return {bytes,open,inflated,tidy,show,stage(part,seconds,text){stage++;show(part,seconds,text)}}
})()
// Models are stored as whole-number steps in byte planes, which packs far better; this gives back an ordinary GLB.
function unpackModel(buffer){
  const head=new Uint32Array(buffer,0,1)[0],{gltf,parts}=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,head))),src=new Uint8Array(buffer,4+head)
  const json=new TextEncoder().encode(JSON.stringify(gltf)),pad=-json.length&3,size=gltf.buffers[0].byteLength,out=new ArrayBuffer(28+json.length+pad+size),u=new Uint32Array(out,0,5),base=28+json.length+pad
  u.set([0x46546c67,2,out.byteLength,json.length+pad,0x4e4f534a]);const all=new Uint8Array(out);all.set(json,20);all.fill(32,20+json.length,20+json.length+pad);new Uint32Array(out,20+json.length+pad,2).set([size,0x004e4942])
  let p=0
  for(const [at,bytes,mode,c,w,step] of parts){
    if(!mode){all.set(src.subarray(p,p+bytes),base+at);p+=bytes;continue}
    const word=mode===2||mode===3&&c===4?4:c,n=bytes/word/w,deep=mode===1&&c<4?c+1:c
    const o=mode===2?new Float32Array(out,base+at,n*w):new (word===1?Uint8Array:word===2?Uint16Array:Uint32Array)(out,base+at,n*w)
    for(let k=0;k<w;k++){let v=0;for(let i=0,j=k;i<n;i++,j+=w){let q=src[p+i];if(deep>1)q|=src[p+i+n]<<8;if(deep>2)q|=src[p+i+2*n]<<16;if(deep>3)q|=src[p+i+3*n]<<24
      if(mode===3)o[j]=q;else{v=v+((q>>>1)^-(q&1))|0;o[j]=mode===2?v*step:v}}p+=n*deep}
  }
  if(p!==src.length)throw Error('Unexpected model size')
  return out
}
