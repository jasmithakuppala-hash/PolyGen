(function(root){
  const {count,extract,fits}=root.WordControl;
  const models=[
    {id:'TextRank',tasks:['summary']},{id:'Word frequency',tasks:['summary']},{id:'Lead',tasks:['summary']},
    {id:'Device voice',tasks:['tts']},{id:'Scene Studio',tasks:['draw','film']},{id:'Palette analyser',tasks:['vision']}
  ];
  const recognition=root.SpeechRecognition||root.webkitSpeechRecognition;
  if(recognition)models.push({id:'Browser dictation',tasks:['stt']});
  const provider={id:'local',name:'Built-in tools',ready:true,note:'Extractive summaries, speech and procedural visuals',models:models.map(m=>({...m,rate:[0,0]}))};
  const palettes={
    twilight:['#24165c','#ab6bb0','#ffb287','#fff5ce','#443476','#17143e'],
    night:['#070e31','#21408a','#809ede','#ebf9ff','#272e62','#0b1030'],
    dawn:['#4853b5','#e0809e','#ffcf86','#fffad2','#95496f','#301b4f'],
    emerald:['#176e83','#63c4bc','#ffebaa','#fffcd7','#296f75','#07344a'],
    winter:['#244570','#8abde8','#ffe0e0','#fffaf2','#7385aa','#1c3154'],
    desert:['#743967','#f7805f','#ffce78','#ffefbc','#bb5141','#512544']
  };
  function plan(prompt){
    const q=prompt.toLowerCase(),has=re=>re.test(q);
    const world=has(/space|planet|orbit|galax|cosmos|saturn/)?'space':has(/city|tower|building|skyline|hyderabad|neon|street/)?'city':has(/beach|ocean|sea\b|waves|island/)?'ocean':'mountains';
    const palette=has(/green|teal|forest|emerald|tropical/)?'emerald':has(/snow|winter|ice|blue/)?'winter':has(/desert|red|orange|sand/)?'desert':has(/night|dark|moon|star/ )||world==='space'?'night':has(/dawn|sunrise|pink|morning/)?'dawn':'twilight';
    const seed=[...prompt].reduce((h,c)=>Math.imul(h^c.codePointAt(0),16777619),2166136261)>>>0;
    return {world,palette,seed,rain:has(/rain|storm/),birds:!has(/empty|still|no birds/)&&world!=='space',balloon:has(/balloon/),speed:has(/fast|quick/)?1.6:1};
  }
  function paint(canvas,s,t){
    const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
    ctx.save();ctx.scale(w/960,h/540);
    let seed=s.seed;
    const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    const [sky,mid,glow,sun,far,near]=palettes[s.palette],night=s.palette==='night';
    const circle=(x,y,r,color)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()};
    const line=(a,b,c,d,color,width=1)=>{ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()};
    const gradient=(y,h,...colors)=>{const g=ctx.createLinearGradient(0,y,0,h);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g};
    t*=s.speed;
    ctx.fillStyle=gradient(0,365,sky,mid,glow);ctx.fillRect(0,0,960,540);
    const sx=280+rand()*400+t*2,sy=225-t*9;
    const aura=ctx.createRadialGradient(sx,sy,5,sx,sy,245);
    aura.addColorStop(0,sun+'d9');aura.addColorStop(1,glow+'00');circle(sx,sy,245,aura);
    for(let i=0;i<215;i++){
      ctx.globalAlpha=(night?.8:.32)*(.58+.4*Math.cos(i+t*2));
      circle(rand()*960,rand()*260,rand()*1.45,sun);
    }
    ctx.globalAlpha=1;circle(sx,sy,night?52:71,sun);
    if(s.world==='space'){
      const px=665-t*10,py=300;
      ctx.beginPath();ctx.ellipse(px,py,275,52,-.28,0,Math.PI*2);ctx.strokeStyle='#ffe0b799';ctx.lineWidth=19;ctx.stroke();
      circle(px,py,152,gradient(150,445,'#ffd3aa','#e186a2',far,near));
      ctx.beginPath();ctx.ellipse(px,py,275,52,-.28,0,Math.PI);ctx.strokeStyle='#ffe0b7c9';ctx.lineWidth=19;ctx.stroke();
      circle(180+t*14,355,43,gradient(312,400,glow,near));
      for(let i=0;i<5;i++){const x=(rand()*1120+t*120)%1120,y=rand()*380+t*29;line(x-55,y-13,x,y,'#ffffff50',1.3);circle(x,y,2,'white')}
      ctx.restore();return;
    }
    for(let i=0;i<22;i++){
      const x=(rand()*1160+t*(4+rand()*8))%1160-100,y=rand()*210+45;
      ctx.fillStyle=sun+'21';ctx.beginPath();ctx.ellipse(x,y,rand()*97+18,rand()*4+.8,-.03,0,Math.PI*2);ctx.fill();
    }
    if(s.world==='city'){
      for(let j=0;j<3;j++){
        ctx.globalAlpha=.48+j*.26;
        for(let x=-70;x<1020;){
          const width=rand()*46+17,top=310-rand()*(165-j*29)+j*22;
          const left=x-t*(j+1)*2;
          ctx.fillStyle=j===0?far:near;ctx.fillRect(left,top,width,380-top);
          if(rand()>.6)line(left+width/2,top,left+width/2,top-32,near,2);
          for(let y=top+8;y<358;y+=10)for(let col=left+5;col<left+width-5;col+=8)if(rand()>.65){ctx.fillStyle=rand()>.4?sun+'b3':'#74e5fd93';ctx.fillRect(col,y,3,4)}
          x+=width+rand()*8;
        }
      }
    }else{
      for(let j=0;j<4;j++){
        ctx.globalAlpha=.38+j*.19;ctx.fillStyle=j<2?far:near;
        ctx.beginPath();ctx.moveTo(-100,380);
        const phase=rand()*8;
        for(let x=-100;x<1080;x+=3){
          const a=x+t*(j+1)*2.1;
          const y=(s.world==='ocean'?336:241)+j*(s.world==='ocean'?6:29)+(s.world==='ocean'?.25:1)*(Math.sin(a/82+phase)*36+Math.sin(a/32+phase)*12+Math.sin(a/12)*4+rand()*5);
          ctx.lineTo(x,y);
        }
        ctx.lineTo(1080,380);ctx.fill();
      }
    }
    ctx.globalAlpha=1;ctx.fillStyle=gradient(358,540,mid,far,near);ctx.fillRect(0,358,960,182);
    for(let i=0;i<780;i++){
      const d=rand(),y=360+d*180,x=rand()*980+Math.sin(t*2+i)*8;
      const lit=Math.abs(sx-x)<(rand()*70+8)*(1+d),l=rand()*33*d+4;
      line(x,y,x+l,y,lit?sun+'a1':i%3===0?near+'70':glow+'45',d*2+.45);
    }
    if(s.birds)for(let i=0;i<6;i++){
      const x=128+t*46+i*37,y=144+Math.sin(i*1.83)*22-t*4,flap=Math.sin(t*5+i)*6;
      line(x-9,y+flap,x,y+3,near,2);line(x,y+3,x+9,y+flap,near,2);
    }
    if(s.balloon){
      const x=710+t*6,y=152-t*9;
      circle(x,y,38,'#ff785f');ctx.fillStyle=sun;ctx.beginPath();ctx.ellipse(x,y,15,38,0,0,Math.PI*2);ctx.fill();
      line(x-17,y+32,x-6,y+55,near);line(x+17,y+32,x+6,y+55,near);ctx.fillStyle=near;ctx.fillRect(x-8,y+54,16,11);
    }
    if(s.rain)for(let i=0;i<380;i++){const y=(rand()*590+t*370)%590-22,x=(rand()*1050-t*55+1050)%1050;line(x,y,x-3,y+18,'#f2f5ff64')}
    ctx.restore();
  }
  // Convert a model's declarative shapes into a drawing. Never evaluate model code or HTML.
  function vectorPlan(text){
    let doc;
    try{doc=JSON.parse(text.slice(text.indexOf('{'),text.lastIndexOf('}')+1))}catch{}
    if(!Array.isArray(doc?.layers))throw Error('The model returned an invalid scene. Try a simpler prompt or another text model.');
    const color=v=>/^#[0-9a-f]{6}$/i.test(v)?v:null;
    const number=v=>Math.max(-3000,Math.min(3000,Number(v)||0));
    const bg=[color(doc.sky?.[0])||'#382979',color(doc.sky?.[1])||'#ffb17e'];
    const layers=doc.layers.slice(0,32).map(layer=>{
      const shapes=[];
      for(const shape of (Array.isArray(layer?.shapes)?layer.shapes:[]).slice(0,60)){
        if(!Array.isArray(shape))continue;
        const [type,fill,...args]=shape;if(!color(fill))continue;
        const [x,y,w,h]=args.map(number);
        const path=new Path2D();
        if(type==='circle'&&w>0)path.arc(x,y,w,0,Math.PI*2);
        else if(type==='rect'&&w&&h)path.rect(x,y,w,h);
        else if(type==='ellipse'&&w>0&&h>0)path.ellipse(x,y,w,h,0,0,Math.PI*2);
        else if(type==='poly'&&args.length>=6){
          path.moveTo(x,y);for(let k=2;k+1<Math.min(300,args.length);k+=2)path.lineTo(number(args[k]),number(args[k+1]));path.closePath();
        }else continue;
        shapes.push([path,fill]);
      }
      return {shapes,dx:number(layer?.move?.[0]),dy:number(layer?.move?.[1]),sway:number(layer?.sway)};
    }).filter(l=>l.shapes.length);
    if(!layers.length)throw Error('No usable shapes in the response. Try another model.');
    return {bg,layers,description:String(doc.description||'AI-generated vector scene').slice(0,800)};
  }
  function paintVector(canvas,scene,t){
    const ctx=canvas.getContext('2d');ctx.save();ctx.scale(canvas.width/960,canvas.height/540);
    const bg=ctx.createLinearGradient(0,0,0,540);bg.addColorStop(0,scene.bg[0]);bg.addColorStop(1,scene.bg[1]);ctx.fillStyle=bg;ctx.fillRect(0,0,960,540);
    const zoom=1+0.045*t/5;
    ctx.translate(480,270);ctx.scale(zoom,zoom);ctx.translate(-480,-270);
    for(const l of scene.layers){
      ctx.save();ctx.translate(l.dx*t/5,l.dy*t/5+l.sway*Math.sin(t*1.6));
      for(const [path,fill] of l.shapes){ctx.fillStyle=fill;ctx.fill(path)}
      ctx.restore();
    }
    ctx.restore();
  }
  // A single WebM cluster with a one millisecond timebase and explicit duration.
  // Fixed frame timestamps keep recordings independent of tab throttling.
  function webm(chunks,width,height,fps){
    const bytes=(...n)=>Uint8Array.from(n);
    const number=(v,size)=>bytes(...Array.from({length:size},(_,i)=>Math.floor(v/256**(size-i-1))&255));
    const join=parts=>{
      const result=new Uint8Array(parts.reduce((n,a)=>n+a.byteLength,0));let pos=0;
      for(const a of parts){result.set(a,pos);pos+=a.byteLength}return result;
    };
    const str=s=>new TextEncoder().encode(s);
    const box=(id,...items)=>{
      const data=join(items),l=data.length;
      if(l>=268435455)throw Error('Clip too large.');
      return join([number(id,Math.ceil(Math.log2(id+1)/8)),number(l+0x10000000,4),data]);
    };
    const duration=new DataView(new ArrayBuffer(8));duration.setFloat64(0,chunks.length*1000/fps);
    const header=box(0x1a45dfa3,box(0x4286,bytes(1)),box(0x42f7,bytes(1)),box(0x42f2,bytes(4)),box(0x42f3,bytes(8)),box(0x4282,str('webm')),box(0x4287,bytes(2)),box(0x4285,bytes(2)));
    const info=box(0x1549a966,box(0x2ad7b1,number(1000000,3)),box(0x4d80,str('PolyGen')),box(0x5741,str('PolyGen')),box(0x4489,new Uint8Array(duration.buffer)));
    const track=box(0x1654ae6b,box(0xae,box(0xd7,bytes(1)),box(0x73c5,bytes(1)),box(0x83,bytes(1)),box(0x86,str('V_VP8')),box(0x23e383,number(Math.round(1e9/fps),4)),box(0xe0,box(0xb0,number(width,2)),box(0xba,number(height,2)))));
    const blocks=chunks.map(({time,key,data})=>box(0xa3,bytes(0x81),number(time,2),bytes(key?128:0),data));
    const cluster=box(0x1f43b675,box(0xe7,bytes(0)),...blocks);
    return new Blob([header,box(0x18538067,info,track,cluster)],{type:'video/webm'});
  }
  async function encode(canvas,draw,scene){
    // Lossy WebP stores a VP8 keyframe. Packing these frames directly keeps the
    // five-second timeline intact even when windows are in the background.
    const fps=16,chunks=[];
    const signature=(buf,i)=>String.fromCharCode(...buf.subarray(i,i+4));
    for(let i=0;i<fps*5;i++){
      draw(canvas,scene,i/fps);
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',.80));
      if(!blob||blob.type!=='image/webp')throw Error('WebP unavailable');
      const buf=new Uint8Array(await blob.arrayBuffer());
      const view=new DataView(buf.buffer);
      let offset=12,found=false;
      while(offset+8<buf.length){
        const size=view.getUint32(offset+4,true);
        if(signature(buf,offset)==='VP8 '){
          chunks.push({time:Math.round(i*1000/fps),data:buf.slice(offset+8,offset+8+size),key:true});
          found=true;break;
        }
        offset+=8+size+(size%2);
      }
      if(!found)throw Error('No lossy VP8 frame');
    }
    return webm(chunks,canvas.width,canvas.height,fps);
  }
  async function render(prompt,video,vector=false){
    const scene=vector?vectorPlan(prompt):plan(prompt),canvas=document.createElement('canvas');
    const draw=vector?paintVector:paint;
    canvas.width=video?960:1280;canvas.height=video?540:720;draw(canvas,scene,0);
    const description=vector?scene.description:'Procedural '+scene.palette+' '+scene.world+' scene'+(scene.birds?' with birds':'')+(scene.rain?' and rain':'')+(scene.balloon?' and a hot-air balloon':'')+'.';
    if(!video)return {media:canvas.toDataURL('image/png'),units:1,unit:'image',description};
    if(canvas.toBlob){
      try{
        const blob=await encode(canvas,draw,scene);
        return {media:await asData(blob),units:5,unit:'seconds',description};
      }catch{draw(canvas,scene,0)}
    }
    if(!window.MediaRecorder||!canvas.captureStream)throw Error('Open in Chrome or Edge for local video recording.');
    const mime=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/mp4','video/webm'].find(x=>MediaRecorder.isTypeSupported(x));
    if(!mime)throw Error('This browser has no compatible video encoder.');
    const stream=canvas.captureStream(24),rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:3600000}),chunks=[];
    const blob=await new Promise((resolve,reject)=>{
      rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
      rec.onerror=()=>reject(Error('Video recording failed.'));
      rec.onstop=()=>resolve(new Blob(chunks,{type:mime.split(';')[0]}));
      rec.start();const start=performance.now();
      const timer=setInterval(()=>{const t=(performance.now()-start)/1000;draw(canvas,scene,t);if(t>=5){clearInterval(timer);if(rec.state!=='inactive')rec.stop();stream.getTracks().forEach(x=>x.stop())}},1000/24);
    });
    if(!blob.size)throw Error('Recording is empty. Keep this tab in front during generation.');
    return {media:await asData(blob),units:5,unit:'seconds',description};
  }
  function asData(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('Could not read file.'));reader.readAsDataURL(file)})}
  function speak(text){
    if(!root.speechSynthesis)throw Error('Speech is unavailable in this browser.');
    speechSynthesis.cancel();
    const units=text.match(/.{1,170}(?:\s+|$)|\S+/gu)||[text];
    for(const chunk of units)speechSynthesis.speak(new SpeechSynthesisUtterance(chunk));
  }
  async function listen(){
    return new Promise((resolve,reject)=>{
      const rec=new recognition();rec.lang=navigator.language||'en-US';rec.interimResults=false;rec.continuous=false;
      rec.onresult=e=>resolve(e.results[0][0].transcript);
      rec.onerror=e=>reject(Error('Dictation unavailable ('+e.error+'). Check microphone permissions or use Groq with an audio file.'));
      rec.onend=()=>reject(Error('No speech detected. Try again.'));
      rec.start();
    });
  }
  async function palette(file){
    const image=new Image();image.src='data:'+file.mime+';base64,'+file.data;await image.decode();
    const c=document.createElement('canvas');c.width=c.height=90;
    const ctx=c.getContext('2d');ctx.drawImage(image,0,0,90,90);
    const data=ctx.getImageData(0,0,90,90).data,bins={};let bright=0;
    for(let i=0;i<data.length;i+=4){
      bright+=.2126*data[i]+.7152*data[i+1]+.0722*data[i+2];
      const color='#'+[data[i],data[i+1],data[i+2]].map(n=>Math.min(255,Math.round(n/32)*32).toString(16).padStart(2,'0')).join('');
      bins[color]=(bins[color]||0)+1;
    }
    const top=Object.keys(bins).sort((a,b)=>bins[b]-bins[a]).slice(0,5);
    return 'The uploaded '+(image.width===image.height?'square':image.width>image.height?'landscape':'portrait')+' image measures '+image.width+' by '+image.height+' pixels. Its mean brightness is '+Math.round(bright/8100/2.55)+' percent. The most common approximate colours are '+top.join(', ')+'. This local analysis measures colour and composition only.';
  }
  async function run(r){
    const start=performance.now();let result={};
    if(r.task==='summary'){
      result.text=extract(r.prompt,r.target,r.model);
      if(!fits(result.text,r.target))throw Error('This source contains '+count(r.prompt)+' words. Lower the word target or add more text. Local extraction cannot expand a short source.');
      result.target=r.target;result.units=count(r.prompt);result.unit='input words';
    }else if(r.task==='tts'){
      speak(r.prompt);result={speech:r.prompt,unit:'characters',units:r.prompt.length};
    }else if(r.task==='stt'){
      result.text=await listen();result.unit='words';result.units=count(result.text);
    }else if(r.task==='vision'){
      result.text=await palette(r.file);result.unit='image';result.units=1;
    }else if(['draw','film'].includes(r.task))result=await render(r.prompt,r.task==='film');
    else throw Error('Choose a connected provider for this task.');
    return {...result,words:count(result.text),ms:Math.round(performance.now()-start),cost:0,model:r.model,provider:'local',task:r.task};
  }
  root.Studio={run,asData,speak,provider,plan,paint,render,vectorPlan,webm};
})(globalThis);
