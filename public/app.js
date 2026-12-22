'use strict';
const $=id=>document.getElementById(id);
const $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons={
  plus:'M12 5v14M5 12h14',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  history:'M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5m4 0v5l3 2',layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2.2c-1.4 1-2 1.3-2 3M12 17h.01',
  diagonal:'M5 19 19 5M7 5h12v12',menu:'M3 5h18M3 12h18M3 19h18',right:'m9 6 6 6-6 6',down:'m6 9 6 6 6-6',
  refresh:'M3 11a9 9 0 0 1 15-6l3 3m0-5v5h-5M21 13a9 9 0 0 1-15 6l-3-3m0 5v-5h5',
  compare:'M3 4h7v16H3zM14 4h7v16h-7z',close:'M5 5l14 14M19 5 5 19',check:'m5 12 4 4L19 6',
  upload:'M12 16V3m-5 5 5-5 5 5M3 15v5h18v-5',wand:'m4 20 13-13-3-3L1 17zM10 8l3 3M20 2v4m-2-2h4m-3 9v6m-3-3h6M5 3v4M3 5h4',
  trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',clip:'m20 11-8.4 8.4A6 6 0 0 1 3 11l9-9a4 4 0 0 1 6 6l-9 9a2 2 0 0 1-3-3l8-8',
  spark:'M10 3c1.2 6 2 7 8 8-6 1.2-7 2-8 8-1-6-2-7-8-8 6-1 7-2 8-8ZM19 2v5m-2.5-2.5h5M19 16v6m-3-3h6',
  shield:'M12 2 4 5v6q0 7 8 11 8-4 8-11V5zM8 12l3 3 5-6',
  Text:'M4 7V4h16v3m-8-3v16m-4 0h8',Audio:'M3 10v4m4-8v12m5-16v20m5-16v12m4-8v4',
  Image:'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm-2 14 6-6 4 4 3-3 5 5M16 7a1 1 0 1 1 0 2 1 1 0 1 1 0-2',
  Video:'M3 5h12v14H3zM15 10l6-4v12l-6-4',summary:'M4 4h16M4 9h12M4 14h16M4 19h9',
  chat:'M5 4h14q2 0 2 2v10q0 2-2 2H9l-6 4V6q0-2 2-2Z',code:'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  translate:'M2 5h12M8 2v3M5 8c1 4 4 6 7 8M11 5C10 11 6 15 2 17m10 4 5-13 5 13m-8-4h6',
  route:'M5 19q0-7 7-7t7-7M5 19V5m-3 3 3-3 3 3m8-3h3v3',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
  copy:'M8 8h12v13H8zM4 16V3h12',download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',box:'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5m-9 5v10',
  play:'M6 3v18l14-9z',stop:'M5 5h14v14H5z',chart:'M4 19v-6m6 6V5m6 14v-9m5 9V2'
};
function icon(id,size=17,cls=''){
  return '<svg class="'+cls+'" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(icons[id]||icons.spark)+'"/></svg>';
}
$$('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i,el.closest('nav')?18:16));
const modes={
 Text:['#6444e9','#f1edff','#e2dcfb',['summary','chat','qa','translate','code']],
 Audio:['#b24b8b','#fff0f6','#f6ddeb',['tts','stt']],
 Image:['#12836d','#e5f7f1','#cceee4',['draw','illustrate','vision']],
 Video:['#336ed6','#eaf2ff','#d5e4fa',['film','animate','clip']]
};
function art(mode,color){
  let a='';
  if(mode==='Text'){
    for(let i=0;i<34;i++){
      const x=8+i*3.45,y=104-i*1.2;
      a+='<path d="M'+x+' 120 C'+(x+26)+' '+(y-43)+' '+(x-15)+' '+(y-91)+' '+(x+53)+' '+(y-63)+' S'+(x+93)+' '+(y+5)+' '+(x+126)+' '+(y-47)+'" opacity="'+(.32+i*.018)+'"/>';
    }
  }else if(mode==='Audio'){
    for(let i=0;i<45;i++){
      const h=8+Math.abs(Math.sin(i*.19))*Math.pow(Math.sin(i*.074),2)*79+Math.sin(i*.51)**2*12;
      a+='<path stroke-width="2.15" stroke-linecap="round" d="M'+(i*3.4+5)+' '+(60-h/2)+'v'+h+'" opacity="'+(.26+.55*Math.sin(i*.064))+'"/>';
    }
  }else if(mode==='Image'){
    a+='<circle cx="87" cy="30" r="14" fill="'+color+'" opacity=".27" stroke="none"/>';
    for(let i=0;i<31;i++)a+='<path d="M-5 '+(100+i*2)+'Q 45 '+(15+i*2.7)+' 76 '+(56+i*2.2)+' T 161 '+(10+i*3.5)+'" opacity=".48"/>';
    for(let i=0;i<19;i++)a+='<path d="M30 '+(108+i*2)+'Q74 '+(74+i*1.4)+' 101 '+(42+i*3)+'T 170 '+(74+i*3)+'" opacity=".58"/>';
  }else{
    for(let i=0;i<18;i++)a+='<rect width="78" height="57" rx="10" transform="translate('+(19+3.6*i)+' '+(42-1.1*i)+') rotate(-16 39 27)" opacity="'+(.23+.03*i)+'" fill="'+(i===17?'#dbeaff':'none')+'"/>';
    a+='<path d="m109 41 5 19 15-14z" stroke="none" fill="'+color+'" opacity=".76"/>';
  }
  return '<svg class="art" viewBox="0 0 150 106" preserveAspectRatio="xMaxYMax slice" fill="none" stroke="'+color+'" stroke-width="1.15" aria-hidden="true">'+a+'</svg>';
}
const sample='At sunrise, a student stepped onto an empty Hyderabad metro platform. The arrival board was still working, but no one was waiting for a train. His watch announced that everyone had moved into a virtual world called Eternity. It promised an endless supply of perfect memories. On the way to college he passed a street where the tea stalls were closed and the traffic lights changed for nobody. Inside the lecture hall, the attendance display read zero out of sixty. A familiar voice invited him to cross a glowing doorway and join his friends. Just before he stepped through, he heard a flute. He followed the music to a river and found Krishna sitting beneath a banyan tree. They skipped stones across the water and watched a butterfly settle on a leaf. The student realised he could remember thousands of photographs of his friends, but could barely remember their laughter. Krishna asked which moments he would choose to keep if every screen went dark. Together they climbed onto a swing and rose into the morning light. When the student opened his eyes, his alarm was ringing. He put his phone face down, opened the curtains, and called to his mother from the doorway. This time, he waited to hear her answer.';
const tasks={
 illustrate:['AI illustration','spark','Describe an original illustration…','A coral hot-air balloon floating above green hills and a lake at sunrise.','Illustrate'],
 animate:['AI animation','spark','Describe a scene and motion…','A small rocket with orange fins rises past a ringed planet and bright stars.','Animate'],
 summary:['Summarise','summary','Paste your text here to summarise…',sample,'Summarise'],
 chat:['Chat','chat','Ask anything or continue this conversation…','Give me three memorable opening lines for a short film about the last student online.','Send'],
 qa:['Q&A','help','Ask a specific question…','Why do colours in the sky change during sunrise? Explain in three sentences.','Ask'],
 translate:['Translate','translate','Enter the text you want to translate…','The world was never empty. We just forgot to look up.','Translate'],
 code:['Code help','code','Describe a coding problem or paste your code…','Write a Java method to find the first non-repeating character. Explain time complexity.','Run prompt'],
 tts:['Text to speech','Audio','Enter the words to be read aloud…','He put his phone face down, opened the curtains, and stepped into the morning light.','Generate speech'],
 stt:['Speech to text','summary','Optional context or language hint…','','Transcribe'],
 draw:['Generate image','Image','Describe an image, including its style and lighting…','A pink sunrise over mountain peaks, a hot air balloon and birds above a quiet lake.','Generate image'],
 vision:['Understand image','spark','Ask about this image or leave blank for a description…','Describe the composition, main subject and colours of this image.','Analyse image'],
 film:['Generate video','Video','Describe a scene, its motion and atmosphere…','A futuristic city skyline at night with soft rain, a glowing moon and moving reflections in the water.','Generate video'],
 clip:['Summarise video','summary','Optional focus for the summary…','Describe key events in order and include the main spoken message.','Summarise video']
};
const mediaTypes={stt:'audio',vision:'image',clip:'video'};
const labels={home:'Playground',providers:'Providers',history:'History'};
let mode='Text',task='summary',compare=false,providers=[Studio.provider],picks=[],routing='manual',fallback='',busy=false,historyItems=[],last=null,chat=[],objectURL='',activeFile=null,loading=false;
const {count}=WordControl;
const getP=id=>providers.find(p=>p.id===id);
const name=id=>getP(id)?.name||id;
const keyFor=(p,m)=>p+'|'+m;
const toPair=k=>{const [provider,model]=k.split('|');return {provider,model}};
const allFor=(t=task)=>providers.flatMap(p=>p.models.filter(m=>m.tasks.includes(t)).map(m=>({...m,provider:p.id,ready:p.ready,key:keyFor(p.id,m.id)})));
const available=(t=task)=>allFor(t).filter(i=>i.ready);
function logo(id){
 const colors={groq:['#ffede7','#d94822'],gemini:['#e6efff','#3f72d9'],openai:['#e3f7f0','#168774'],anthropic:['#ffe9de','#bd5a30'],local:['#ece7ff','#643fee'],mistral:['#fff2d4','#dc7708'],ollama:['#efeff3','#313143']};
 const c=colors[id]||['#edf0fb','#464dab'];
 return '<span class="logo" style="--lc:'+c[0]+';--lg:'+c[1]+'">'+(id==='local'?icon('layers',15):id==='gemini'?'✦':esc(name(id)?.[0]||'?'))+'</span>';
}
function toast(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('toast').hidden=true,3600)}
function error(s=''){$('error').hidden=!s;$('error').textContent=s}
function modal(title,html){$('modalTitle').textContent=title;$('modalBody').innerHTML=html;$('dialog').showModal()}
$('close').onclick=()=>$('dialog').close();
$('menu').onclick=() =>document.body.classList.toggle('open');
$('scrim').onclick=()=>document.body.classList.remove('open');
function show(page){
 for(const id in labels)$(id).hidden=page!==id;
 document.body.classList.remove('open');
 $$('nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===page));
 $('crumb').textContent=labels[page];document.title='PolyGen · '+labels[page];
 if(page==='history')drawHistory();
 if(page==='providers')drawProviders();
 window.scrollTo(0,0);
}
$$('[data-page]').forEach(b=>b.onclick=()=>show(b.dataset.page));
$('status').onclick=()=>show('providers');
function drawProviders(){
 $('providerList').innerHTML=providers.map(p=>'<div class="provider"><div class="row">'+logo(p.id)+'<h3>'+esc(p.name)+'</h3><span class="tag '+(p.ready?'yes':'')+'">'+(p.ready?(p.source==='live'?'Connected':p.id==='local'?'Available':'Key saved'):'Not configured')+'</span></div><p>'+esc(p.note)+'</p><div class="row"><code>'+esc(p.env|| (p.id==='ollama'?'OLLAMA_HOST':'No key needed'))+'</code>'+(p.link?'<a href="'+esc(p.link)+'" target="_blank" rel="noreferrer">'+(p.env?'Get key':'Get Ollama')+' ↗</a>':'')+'</div><details><summary>'+p.models.length+' '+(p.source==='live'?'discovered':'listed')+' models</summary>'+p.models.map(m=>'<div>'+esc(m.id)+' · '+m.tasks.map(t=>tasks[t][0]).join(', ')+'</div>').join('')+'</details></div>').join('');
}
async function refresh(force=false){
 if(loading)return;
 loading=true;$('refresh').classList.add('turn');
 try{
   const res=await fetch('/api/providers'+(force?'?refresh=1':''),{signal:AbortSignal.timeout(17000)});
   if(!res.ok)throw Error();
   const remote=await res.json();
   for(const p of remote){
     const rank=m=>['qwen/qwen3.8-27b','gemini-3.1-flash-lite','whisper-large-v3-turbo','gemini-3.1-flash-tts-preview'].includes(m.id)?-1:0;
     p.models=p.models.filter(m=>!/^gemini-2\.5-(flash|flash-lite|pro)$/.test(m.id)).sort((a,b)=>rank(a)-rank(b));
     for(const m of p.models){
       if(m.id.startsWith('gemini-')&&m.id.includes('transcribe'))m.tasks=['stt'];
       if(m.id.startsWith('gemini-nano-banana')&&!m.tasks.includes('draw'))m.tasks=[];
       if(m.id==='gemini-3.1-flash-lite')m.rate??=[.25,1.50];
       if(m.tasks.includes('chat'))m.tasks=[...m.tasks,'illustrate','animate'];
     }
     p.models=p.models.filter(m=>m.tasks.length);
   }
   providers=[...remote,Studio.provider];
   if(!busy&&(!picks.length||picks.every(k=>k.startsWith('local|'))&&!$('prompt').value))picks=[];
   if(force)toast('Provider list refreshed.');
 }catch{toast('Server offline. Start PolyGen to connect cloud providers.')}
 finally{
   loading=false;$('refresh').classList.remove('turn');
   updateStatus();if(!busy)drawRoutes();
 }
}
function updateStatus(){
 const n=providers.filter(p=>p.ready&&p.env).length;
 $('connected').textContent=n?n+' API'+(n===1?'':'s')+' configured':getP('ollama')?.ready?'Ollama available':'Local tools only';
 $('status').querySelector('.dot').classList.toggle('on',!!n||!!getP('ollama')?.ready);
 drawProviders();
}
$('reload').onclick=$('refresh').onclick=()=>refresh(true);
function option(value,label,chosen,disabled=false){
 return '<option value="'+esc(value)+'"'+(value===chosen?' selected':'')+(disabled?' disabled':'')+'>'+esc(label)+'</option>';
}
let bySpeed={};
try{bySpeed=JSON.parse(localStorage.getItem('poly-speed')||'{}')}catch{}
function ranked(pool){
 return [...pool].sort((a,b)=>{
   const score=m=>routing==='speed'?bySpeed[m.key]??Infinity:routing==='price'?(m.rate?m.rate[0]+m.rate[1]:Infinity):0;
   return score(a)-score(b);
 });
}
function defaultPicks(t=task){
 const all=ranked(available(t)),unique=[];
 if(routing==='manual'){
   const priority=m=>(m.provider==='local'&&['draw','film'].includes(t))||(m.provider==='gemini'&&['vision','clip','tts'].includes(t))?-1:m.provider==='ollama'?2:0;
   all.sort((a,b)=>priority(a)-priority(b));
 }
 for(const i of all)if(!unique.some(x=>x.provider===i.provider))unique.push(i);
 const chosen=[...unique,...all.filter(x=>!unique.includes(x))];
 return chosen.map(x=>x.key);
}
function drawRoutes(){
 const pool=available(),all=allFor(),choices=defaultPicks();
 if(compare&&choices.length<3){compare=false;toast('This task needs three available models to compare.')}
 const slots=compare?3:1;
 const next=[];
 for(let i=0;i<slots;i++){
    const want=picks[i];
    const key=choices.includes(want)&&!next.includes(want)?want:choices.find(k=>!next.includes(k));
    next.push(key||all[0]?.key||'|');
 }
 picks=next;
 $('compare').setAttribute('aria-pressed',String(compare));
 $('routers').className=compare?'routes':'';
 const select=(label,id,options,prefix,disabled=false)=>'<div><label for="'+id+'">'+label+'</label><div class="field">'+prefix+'<select id="'+id+'" '+(disabled?'disabled':'')+'>'+options+'</select>'+icon('down',15)+'</div></div>';
 $('routers').innerHTML=picks.map((k,i)=>{
    const {provider,model}=toPair(k);
    const list=providers.filter(p=>all.some(m=>m.provider===p.id));
    const options=list.map(p=>option(p.id,p.name+(p.ready?'':' · Not configured'),provider,!p.ready)).join('')||option('','No provider','');
    const models=all.filter(m=>m.provider===provider).map(m=>option(m.id,m.id,model)).join('')||option('','Unavailable','');
    return '<div class="route">'+select('Provider'+(compare?' '+(i+1):''),'p'+i,options,logo(provider),busy||!pool.length)+
      select('Model','m'+i,models,icon('box',17,'prefix'),busy||!pool.length)+
      (compare?'':select('Routing','route',[['manual','Manual'],['price','Lowest cost'],['speed','Fastest']].map(([id,label])=>option(id,label,routing)).join(''),icon('route',17,'prefix'),busy||!pool.length))+'</div>';
 }).join('');
 picks.forEach((k,i)=>{
   $('p'+i).onchange=e=>{const group=pool.filter(m=>m.provider===e.target.value);picks[i]=(group.find(m=>!picks.includes(m.key))||group[0]).key;routing='manual';drawRoutes()};
   $('m'+i).onchange=e=>{picks[i]=keyFor($('p'+i).value,e.target.value);routing='manual';drawRoutes()};
 });
 if($('route'))$('route').onchange=e=>{routing=e.target.value;picks=[];drawRoutes()};
 const local=picks.some(k=>k.startsWith('local|'));
 const tips={summary:'Extractive summaries use your source words.',tts:'Plays through the browser’s installed voice. Use a cloud voice for an audio download.',stt:'Speak after clicking Transcribe. Your browser may use an online speech service.',draw:'Scene Studio draws mountains, cities, oceans or space. Try sunrise, rain, birds or a balloon.',film:'Scene Studio renders a 5-second animation of mountains, cities, oceans or space. Keep this tab visible.',vision:'Palette analyser measures colour and brightness. Connect a vision model for questions.'};
 let hint=!pool.length?'No connected model for this task.':local?tips[task]||'':'';
 if(routing==='speed')hint='Fastest uses measured latency from this browser. Unmeasured models follow tested models.';
 if(routing==='price')hint='Lowest cost ranks known input and output token rates equally. Unknown prices come last.';
 if(!local&&['draw','film'].includes(task))hint='Cloud generation may require paid credits. Check your provider before running.';
 if(['illustrate','animate'].includes(task)&&pool.length)hint='The selected text model designs a vector scene. Your browser renders it as '+(task==='animate'?'a 5-second animation.':'a PNG image.');
 $('providerHint').innerHTML=hint?esc(hint)+' <button class="link" id="configure">Providers ↗</button>':'';
 if($('configure'))$('configure').onclick=()=>show('providers');
 $('attachment').hidden=!mediaTypes[task]||(local&&task==='stt'&&!compare);
 $('upload').accept=(mediaTypes[task]||'text')+'/*';
 $('fileText').textContent=activeFile?.name||'Choose or drop '+({stt:'an audio file',vision:'an image',clip:'a video'}[task]||'a file')+' · up to 16 MB';
 $('run').disabled=busy||!pool.length;
 $('runLabel').textContent=busy?'Running…':compare?'Compare 3':tasks[task][4];
 if(next.includes(fallback)||!pool.some(m=>m.key===fallback))fallback='';
 $('fallback').querySelector('span').textContent=fallback?'Fallback · '+toPair(fallback).model:'Fallback off';
 $('fallback').disabled=busy;
}

function updateCount(){
 const n=count($('prompt').value);
 $('wordCount').textContent=n+' word'+(n===1?'':'s');
}
function setText(text){$('prompt').value=text;updateCount()}
function clearFile(){
 if(objectURL)URL.revokeObjectURL(objectURL);
 objectURL='';activeFile=null;$('preview').replaceChildren();$('upload').value='';
}
function choose(t,keep=false){
 if(busy)return;
 const prev=mode;mode=Object.keys(modes).find(k=>modes[k][3].includes(t));
 if(!keep&&mode!==prev)setText('');
 if(mediaTypes[t]!==mediaTypes[task])clearFile();
 if(t!==task){chat=[];$('thread').replaceChildren()}
 task=t;picks=[];routing='manual';compare=false;fallback='';last=null;error();
 $('modes').innerHTML=Object.entries(modes).map(([id,[color,tint,tone]])=>
   '<button class="mode '+(id===mode?'chosen':'')+'" data-mode="'+id+'" aria-pressed="'+(id===mode)+'" style="--color:'+color+';--tint:'+tint+';--tone:'+tone+'">'+icon(id,23)+id+art(id,color)+(id===mode?icon('check',17,'tick'):'')+'</button>').join('');
 $$('[data-mode]').forEach(b=>b.onclick=()=>{if(mode!==b.dataset.mode)choose(modes[b.dataset.mode][3][0])});
 $('tasks').innerHTML=modes[mode][3].map(id=>'<button data-task="'+id+'" aria-pressed="'+(id===task)+'" class="'+(id===task?'active':'')+'">'+icon(tasks[id][1],16)+tasks[id][0]+'</button>').join('');
 $$('[data-task]').forEach(b=>b.onclick=()=>{if(b.dataset.task!==task)choose(b.dataset.task)});
 $('promptTitle').textContent=task==='summary'?'Input text':task==='tts'?'Script':mediaTypes[task]?'Instructions (optional)':'Your prompt';
 $('prompt').placeholder=tasks[t][2];$('example').hidden=!tasks[t][3];
 $('summarise').hidden=['summary','clip'].includes(task);
 $('length').hidden=task==='translate';$('langBox').hidden=task!=='translate';
 drawRoutes();drawResults();
}
$('new').onclick=()=>{if(busy)return;window.speechSynthesis?.cancel();show('home');clearFile();chat=[];$('thread').replaceChildren();$('target').value=100;setText('');choose('summary')};
$('prompt').oninput=updateCount;
$('example').onclick=()=>{setText(tasks[task][3]);error();$('prompt').focus()};
$('clear').onclick=()=>{setText('');clearFile();drawRoutes();error()};
$('compare').onclick=()=>{
 if(busy)return;
 if(!compare&&available().length<3)return toast('Connect three compatible models first. Text summaries include three built-in choices.');
 compare=!compare;routing='manual';picks=picks.slice(0,1);fallback='';drawRoutes();
};
$('fallback').onclick=()=>{
 const options=available().filter(m=>!picks.includes(m.key)).map(m=>option(m.key,name(m.provider)+' · '+m.id,fallback));
 modal('Fallback model','<p>When a request fails, retry once with your chosen model. The same input, including any uploaded file, will be sent to that provider. Charges may apply.</p><select id="fallbackSelect" aria-label="Fallback model">'+option('','No automatic retry',fallback)+options.join('')+'</select><button class="solid" id="saveFallback">Save fallback</button>');
 $('saveFallback').onclick=()=>{fallback=$('fallbackSelect').value;$('dialog').close();drawRoutes()};
};
const limit=()=>Math.max(25,Math.min(500,Math.round(Number($('target').value)||100)));
$('target').onchange=()=>$('target').value=limit();
$('minus').onclick=()=>$('target').value=Math.max(25,limit()-25);
$('plus').onclick=()=>$('target').value=Math.min(500,limit()+25);
$('attachText').onclick=()=>$('textfile').click();
$('textfile').onchange=async()=>{
 const file=$('textfile').files[0];if(!file)return;
 $('textfile').value='';
 if(file.size>300000)return error('Please import a smaller text file.');
 const s=await file.text();if(s.length>65000)return error('Text files must be at most 65,000 characters.');
 setText(s);error();
};
function setFile(file){
 if(!file||busy)return;
 if(!file.type.startsWith(mediaTypes[task]+'/'))return error('Choose a valid '+mediaTypes[task]+' file.');
 if(file.size>16*1024*1024)return error('Please choose a file under 16 MB.');
 clearFile();activeFile=file;objectURL=URL.createObjectURL(file);
 const tag=task==='vision'?'img':mediaTypes[task],node=document.createElement(tag);
 node.src=objectURL;node.controls=true;node.alt='Selected file';
 $('preview').append(node);drawRoutes();error();
}
$('upload').onchange=e=>setFile(e.target.files[0]);
$('drop').ondragover=e=>e.preventDefault();
$('drop').ondrop=e=>{e.preventDefault();setFile(e.dataTransfer.files[0])};
function empty(title,desc){
 return '<div class="empty">'+icon('layers',30)+'<div><b>'+esc(title)+'</b>'+esc(desc)+'</div></div>';
}
function renderMedia(url){
 if(!/^data:(image|audio|video)\/[a-z0-9.+-]+;base64,[a-z0-9+/]+=*$/i.test(url))return '';
 const tag=url.startsWith('data:image')?'img':url.startsWith('data:audio')?'audio':'video';
 return '<'+tag+' controls src="'+url+'" alt="Generated image">'+(tag==='img'?'':'</'+tag+'>');
}
function drawResults(){
 const results=last?.results||[];
 $('output').className=results.length>1?'multi':'';
 $('outN').textContent=results.length?(results.filter(x=>!x.pending&&!x.error).length+' of '+results.length+' ready'):'';
 if(!results.length){$('output').innerHTML=empty('Your results will appear here','Run a prompt to see the output, speed and estimated cost.');return}
 const fastest=Math.min(...results.filter(r=>!r.error&&!r.pending).map(r=>r.ms));
 $('output').innerHTML=results.map((r,i)=>{
   const action=(id,label,ic)=>'<button class="flat" data-action="'+id+'" data-index="'+i+'">'+icon(ic,14)+label+'</button>';
   const head='<div class="row">'+logo(r.provider)+'<div class="model"><h3>'+esc(name(r.provider))+'</h3><small>'+esc(r.model)+'</small></div></div>';
   let body='';
   if(r.pending)body='<div class="loading"></div><small>'+esc(r.message||'Waiting for response…')+'</small>';
   else if(r.error)body='<div class="warn">'+esc(r.error)+'</div><div class="actions">'+action('retry','Retry','refresh')+action('change','Switch model','route')+'</div>';
   else{
     const cost=r.cost==null?'Cost unavailable':r.cost===0?'$0.00':r.cost<.00001?'&lt; $0.00001':'~$'+r.cost.toFixed(5);
     const time=r.ms<1000?r.ms+' ms':(r.ms/1000).toFixed(2)+' s';
     const result=r.text||r.description||r.speech||'';
     body=(r.fallback?'<div class="warn">'+esc(r.fallback)+'</div>':'')+
       (r.media?renderMedia(r.media):'')+(result?'<div class="resultText" dir="auto">'+esc(result)+'</div>':'')+
       (r.note?'<small class="note">'+esc(r.note)+'</small>':'')+
       '<div class="metrics">'+(r.words?'<span class="stat">'+r.words+(r.target?' / '+r.target:'')+' words</span>':'')+
       '<span>'+icon('clock',14)+time+'</span><span>'+icon('layers',14)+Number(r.units.toFixed(2))+' '+esc(r.unit)+'</span><span title="Estimated USD before any free allowance">'+cost+'</span>'+
       (r.calls>1?'<span>'+r.calls+' calls</span>':'')+(results.length>1&&r.ms===fastest?'<span class="stat">Fastest</span>':'')+'</div>'+
       '<div class="actions">'+(r.speech?action('play','Replay','play')+action('stop','Stop','stop'):'')+
       (result?action('copy','Copy','copy'):'')+action('download',r.speech?'Script':'Download','download')+
       (r.media?.startsWith('data:audio/')?action('transcribe','Transcribe','Audio'):'')+action('summary','Summarise','summary')+
       (r.text?action('tts','Speak','Audio')+action('draw','To image','Image'):'')+(r.media?.startsWith('data:image/')?action('film','To video','Video'):'')+'</div>';
   }
   return '<article class="card">'+head+body+'</article>';
 }).join('');
}
function download(r,txt){
 const a=document.createElement('a'),mime=r.media?.split(';')[0]?.split('/')[1];
 let blob;
 if(r.media){
   const [prefix,raw]=r.media.split(','),s=atob(raw),data=new Uint8Array(s.length);
   for(let i=0;i<s.length;i++)data[i]=s.charCodeAt(i);
   blob=new Blob([data],{type:prefix.split(';')[0].slice(5)});
 }else blob=new Blob([txt],{type:'text/plain'});
 a.href=URL.createObjectURL(blob);
 a.download='PolyGen-'+r.task+'-'+Date.now()+'.'+(mime==='mpeg'?'mp3':mime||'txt');
 document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
function draftAction(t,input){
 if(!input)return error('No source text to reuse.');
 choose(t);setText(input);
 $('prompt').scrollIntoView({block:'center',behavior:'smooth'});
}
$('output').onclick=async e=>{
 const b=e.target.closest('[data-action]');if(!b||busy)return;
 const r=last.results[+b.dataset.index],txt=r.text||r.speech||r.description||last.prompt;
 const id=b.dataset.action;
 if(id==='download')return download(r,txt);
 if(id==='copy'){try{await navigator.clipboard.writeText(txt);toast('Copied.')}catch{toast('Select and copy the output manually.')}return}
 if(id==='play')return Studio.speak(txt);
 if(id==='stop')return window.speechSynthesis?.cancel();
 if(id==='retry'){setText(last.prompt);return perform({keys:[keyFor(r.provider,r.model)]})}
 if(id==='change'){$('p0').scrollIntoView({block:'center'});$('p0').focus();return}
 if(id==='summary'||id==='transcribe'){
   if(r.media&&!r.speech){
     const t=r.media.startsWith('data:image/')?'vision':r.media.startsWith('data:video/')?'clip':'stt';
     const keys=defaultPicks(t).map(k=>available(t).find(m=>m.key===k)).filter(m=>m.provider!=='local');
     if(keys.length){
       const [head,data]=r.media.split(','),mime=head.slice(5).split(';')[0];
       const seconds=b.closest('article')?.querySelector('audio,video')?.duration;
       const f={mime,data,name:'output.'+(mime==='audio/mpeg'?'mp3':mime.split('/')[1]),seconds:Number.isFinite(seconds)?seconds:r.unit==='seconds'?r.units:0};
       return perform({t,keys:[keys[0].key],file:f,prompt:'',summary:id==='summary'});
     }
     if(!r.description)return error('Connect a compatible media model to summarise this output.');
   }
   return summariseText(txt);
 }
 draftAction(id,id==='film'?last.prompt:txt);
};
function summariseText(s){
 if(!s?.trim())return error('Add text to summarise.');
 const keys=defaultPicks('summary');
 if(!keys.length)return error('No text model is available.');
 const selected=picks.filter(k=>keys.includes(k));
 return perform({t:'summary',keys:selected.length?selected:[keys[0]],prompt:s,summary:true});
}
$('summarise').onclick=()=>{
 if(task==='vision'&&activeFile&&toPair(picks[0]).provider==='local'){
    const vision=available('vision').find(m=>m.provider!=='local');
    if(!vision)return error('Connect a vision model to summarise an image.');
    return perform({keys:[vision.key],summary:true});
 }
 if(['stt','vision'].includes(task))return perform({summary:true});
 return summariseText($('prompt').value);
};
async function callModel(request){
 if(request.provider==='local')return Studio.run(request);
 if(['illustrate','animate'].includes(request.task)){
   const started=performance.now(),video=request.task==='animate';
   const brief='Design an original polished flat vector illustration of the following scene. Use a 960 by 540 canvas. Return only valid, compact JSON with this structure: {"description":"a short caption","sky":["#201060","#ff9977"],"layers":[{"move":[0,0],"sway":0,"shapes":[["circle","#ffbb00",480,180,75],["poly","#003355",0,540,430,240,960,540]]}]}. These are example shapes. Compose a new picture with 25 to 60 shapes, 5 to 12 layers ordered back to front. The horizon is near y=360. Use harmonious six-digit hex colours, depth, highlights and small details. Carefully design the main subject at large scale in the middle. Allowed shape arrays only: ["circle",color,cx,cy,r], ["rect",color,x,y,width,height], ["ellipse",color,cx,cy,rx,ry], ["poly",color,x1,y1,x2,y2,x3,y3,...]. Coordinates are numbers only. No formulas, comments, labels, code or markdown. Each layer is one coherent object. '+(video?'Animate by setting move to [totalX,totalY] pixel displacement over 5 seconds and sway to a subtle vertical bob in pixels. Move the hero object and secondary details in distinct directions. Keep the background still.':'Set all movement to zero.')+'\nScene: '+request.prompt;
   const design=await callModel({...request,task:'chat',history:[],prompt:brief});
   const rendered=await Studio.render(design.text,video,true);
   return {...design,description:rendered.description,media:rendered.media,text:'',words:0,task:request.task,ms:Math.round(performance.now()-started),note:'AI-designed vector scene · rendered in this browser'};
 }
 const res=await fetch('/api/run',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(request),signal:AbortSignal.timeout(420000)});
 const r=await res.json();
 if(!res.ok){
   if([401,402].includes(res.status)&&getP(request.provider)){
     getP(request.provider).ready=false;getP(request.provider).note=r.error;updateStatus();
   }
   throw Error(r.error||'The provider did not respond.');
 }
 if(r.cost==null&&r.unit==='tokens'&&['gemini-3.1-flash-lite','gemini-3.1-flash-tts-preview'].includes(r.model)){
   const input=Math.min(r.units,Math.ceil(request.prompt.length/4));
   r.cost=(request.task==='tts'?input+(r.units-input)*20:input*.25+(r.units-input)*1.5)/1e6;
   r.note=[r.note,'Price estimate uses an approximate token split.'].filter(Boolean).join(' ');
 }
 return r;
}
async function attempt(req,backup){
 const start=performance.now();
 let result;
 try{result=await callModel(req)}
 catch(err){
   const reason=err.message||'Connection interrupted.';
   if(!backup||backup===keyFor(req.provider,req.model))throw Error(reason);
   try{
     result=await callModel({...req,...toPair(backup)});
     result.fallback=name(req.provider)+' / '+req.model+' failed. '+reason+' Used '+result.model+'.';
     result.ms=Math.round(performance.now()-start);
   }catch(e){throw Error(reason+' Fallback '+toPair(backup).model+' failed. '+e.message)}
 }
 if(req.task==='stt'&&req.summary){
   const k=defaultPicks('summary')[0];
   const out=await callModel({...toPair(k),task:'summary',target:req.target,prompt:result.text});
   out.note='Transcribed with '+result.model+' then summarised with '+out.model+'.';
   out.ms+=result.ms;out.cost=out.cost==null||result.cost==null?null:out.cost+result.cost;
   result=out;
 }
 const id=keyFor(result.provider,result.model);
 bySpeed[id]=bySpeed[id]==null?result.ms:Math.round(bySpeed[id]*.6+result.ms*.4);
 try{localStorage.setItem('poly-speed',JSON.stringify(bySpeed))}catch{}
 return result;
}
function lock(value){
 busy=value;
 for(const el of $$('#tasks button,#modes button,#compare,#new,#prompt,#example,#clear,#upload,#summarise,#target,#plus,#minus,#language,#attachText'))el.disabled=value;
 drawRoutes();
}
function timed(promise,ms){
 let timer;
 return Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('This request took too long. Try another model or a smaller input.')),ms)})]).finally(()=>clearTimeout(timer));
}
async function perform(opts={}){
 if(busy)return;
 error();
 const t=opts.t||task,keys=opts.keys||picks.slice(),prompt=(opts.prompt??$('prompt').value).trim(),target=limit();
 const dictation=t==='stt'&&keys.every(k=>toPair(k).provider==='local');
 if(mediaTypes[t]&&!dictation&&!activeFile&&!opts.file)return error('Choose a '+mediaTypes[t]+' file first.');
 if(!mediaTypes[t]&&!prompt)return error('Type a prompt or click Try example.');
 if(keys.some(k=>!available(t).some(m=>m.key===k)))return error('Select an available model or refresh providers.');
 if(new Set(keys).size<keys.length)return error('Choose different models for this comparison.');
 if(t==='translate'&&!$('language').value.trim())return error('Enter a target language.');
 const backup=available(t).some(m=>m.key===fallback)&&!keys.includes(fallback)?fallback:'';
 const h=t==='chat'&&keys.length===1?chat.slice():[];
 lock(true);
 try{
    let file=opts.file;
    if(!file&&mediaTypes[t]&&!dictation){
      const data=await Studio.asData(activeFile),duration=$('preview').firstChild?.duration;
      file={name:activeFile.name,mime:activeFile.type.split(';')[0],seconds:Number.isFinite(duration)?duration:0,data:data.split(',')[1]};
    }
    const item={id:Date.now(),mode:Object.keys(modes).find(k=>modes[k][3].includes(t)),task:t,prompt,target,fileName:file?.name,language:$('language').value,keys,history:h,
      results:keys.map(k=>({...toPair(k),pending:true,message:dictation?'Listening… Speak now.':t==='film'?'Rendering video. Keep this tab visible.':'Waiting for response…'}))};
    last=item;drawResults();
    $('output').scrollIntoView({behavior:'smooth',block:'nearest'});
    await Promise.all(keys.map(async(k,i)=>{
      const req={...toPair(k),task:t,prompt,target,language:item.language,file,history:h,summary:!!opts.summary};
      try{item.results[i]=await timed(attempt(req,backup),t==='film'&&req.provider!=='local'?410000:backup||t==='animate'?210000:135000)}
      catch(e){item.results[i]={...toPair(k),task:t,error:e.message||'Unable to complete request.'}}
      drawResults();
    }));
    if(t==='chat'&&keys.length===1&&item.results[0].text){
       chat=[...h,{role:'user',content:prompt},{role:'assistant',content:item.results[0].text}].slice(-10);
       setText('');drawThread();
    }
    if(item.results.some(r=>!r.error))await remember(item);
    $('output').scrollIntoView({behavior:'smooth',block:'nearest'});
 }catch(e){error(e.message||'Could not finish the request.')}
 finally{lock(false)}
}
function drawThread(){
 $('thread').innerHTML=chat.length?'<details class="thread"><summary>'+chat.length/2+' exchanges in this chat</summary>'+chat.map(m=>'<p><b>'+(m.role==='user'?'You':'Assistant')+'</b> '+esc(m.content)+'</p>').join('')+'</details>':'';
}
$('run').onclick=()=>perform();
$('prompt').onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'&&!$('run').disabled){e.preventDefault();perform()}};

function database(){
 return new Promise((resolve,reject)=>{
   const req=indexedDB.open('polygen-workspace',1);
   req.onupgradeneeded=()=>req.result.createObjectStore('sessions',{keyPath:'id'});
   req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
 });
}
async function transact(method,value){
 const db=await database();
 return new Promise((resolve,reject)=>{
   const tr=db.transaction('sessions',method==='getAll'?'readonly':'readwrite');
   const store=tr.objectStore('sessions'),req=value==null?store[method]():store[method](value);
   tr.oncomplete=()=>{resolve(req.result);db.close()};
   tr.onabort=tr.onerror=()=>{reject(tr.error);db.close()};
 });
}
async function remember(item){
 historyItems.unshift(item);
 try{
   await transact('put',item);
   while(historyItems.length>30)await transact('delete',historyItems.pop().id);
 }catch{toast('Browser storage unavailable. This result is in memory only.')}
 drawHistory();
}
function titleOf(item){return item.prompt||item.fileName||tasks[item.task][0]}
function restore(id){
 if(busy)return;
 const item=historyItems.find(i=>i.id===id);if(!item)return;
 show('home');clearFile();choose(item.task);setText(item.prompt);
 $('target').value=item.target;$('language').value=item.language||'Hindi';compare=item.keys.length===3;picks=item.keys.slice();last=item;
 chat=item.task==='chat'&&item.results[0].text?[...item.history,{role:'user',content:item.prompt},{role:'assistant',content:item.results[0].text}]:[];
 drawThread();drawRoutes();drawResults();if(item.fileName)toast('Results restored. Reattach the source file to run again.');
 $('output').scrollIntoView({block:'nearest'});
}
function drawHistory(){
 $('historyN').textContent=historyItems.length;
 $('recent').innerHTML=historyItems.slice(0,6).map(item=>'<button data-session="'+item.id+'">'+icon(item.mode,15)+'<span>'+esc(titleOf(item).slice(0,65))+'</span></button>').join('')||'<small>Your recent sessions will appear here.</small>';
 const term=$('search').value.toLowerCase();
 const filtered=historyItems.filter(item=>[titleOf(item),...item.results.map(r=>[r.model,r.text,r.provider].join(' '))].join(' ').toLowerCase().includes(term));
 $('historyList').innerHTML=filtered.map(item=>'<div class="entry">'+icon(item.mode,21)+'<div class="info"><b class="ellipsis">'+esc(titleOf(item).slice(0,160))+'</b><small class="ellipsis">'+esc(new Date(item.id).toLocaleString())+' · '+tasks[item.task][0]+' · '+esc(item.results.map(r=>r.model).join(', '))+'</small></div><button class="link" data-session="'+item.id+'">Open</button><button class="icon" data-delete="'+item.id+'" aria-label="Remove session">'+icon('trash')+'</button></div>').join('')||empty('No sessions found','Your last 30 completed runs are kept on this device.');
 $$('[data-session]').forEach(b=>b.onclick=()=>restore(+b.dataset.session));
 $$('[data-delete]').forEach(b=>b.onclick=async()=>{
    if(!confirm('Delete this session from this browser?'))return;
    await transact('delete',+b.dataset.delete).catch(()=>{});
    historyItems=historyItems.filter(i=>i.id!==+b.dataset.delete);drawHistory();
 });
}
$('search').oninput=drawHistory;
$('clearHistory').onclick=async()=>{
 if(!historyItems.length||!confirm('Clear all PolyGen history from this browser?'))return;
 try{await transact('clear');historyItems=[];drawHistory()}catch{toast('Browser storage unavailable.')}
};
$('guide').onclick=()=>modal('Five-minute demo','<p>Follow a student through an empty Hyderabad in <b>The Last Human Online</b>.</p><ol><li><b>0:00 · Text</b> Choose Summarise, click Try example, set 75 words and compare three models. Point out timing, cost and length.</li><li><b>1:15 · Audio</b> Click Speak below a result, then Generate speech. For transcription, upload a short recording to Groq.</li><li><b>2:10 · Image</b> Try the sunrise example in Scene Studio. Download the PNG and ask a vision model to describe it.</li><li><b>3:15 · Video</b> Run the city example with Scene Studio. Download the clip and upload it to Summarise video. Set 25 words for the short scene.</li><li><b>4:25 · Routing</b> Reopen a result from History, show model discovery in Providers and set a fallback. Explain that Scene Studio renders procedural artwork, while cloud generation requires provider access.</li></ol><button class="solid" id="startDemo">Load story</button>');
$('guide').addEventListener('click',()=>{$('startDemo').onclick=()=>{
 if(busy)return;
 $('dialog').close();$('new').click();$('example').click();$('target').value=75;$('compare').click();
 const preferred=['groq|qwen/qwen3.8-27b','gemini|gemini-3.1-flash-lite','local|TextRank'];
 const choices=available('summary').map(m=>m.key);
 picks=[...new Set([...preferred.filter(k=>choices.includes(k)),...picks,...choices])].slice(0,3);
 fallback=['local|Word frequency','local|Lead'].find(k=>!picks.includes(k))||'';
 drawRoutes();
}});
choose('summary');drawHistory();refresh();
transact('getAll').then(items=>{historyItems=items.sort((a,b)=>b.id-a.id);drawHistory()}).catch(()=>{});
