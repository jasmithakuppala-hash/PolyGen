import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {createInterface} from 'node:readline/promises';
import {Writable} from 'node:stream';
import {parseEnv} from 'node:util';
const path=new URL('.env',import.meta.url);
let text=readFileSync(existsSync(path)?path:new URL('.env.example',import.meta.url),'utf8');
const output=new Writable({write(chunk,encoding,done){done()}});
const rl=createInterface({input:process.stdin,output,terminal:true});
console.log('POLYGEN | Private key setup\nPaste each key and press Enter. Input stays hidden. Press Enter to skip a line or keep a saved key.\n');
const fields=['GROQ_API_KEY','GEMINI_API_KEY','OPENROUTER_API_KEY','COHERE_API_KEY','HF_TOKEN','ELEVENLABS_API_KEY','OPENAI_API_KEY','ANTHROPIC_API_KEY','XAI_API_KEY','MISTRAL_API_KEY','DEEPSEEK_API_KEY','RUNWAYML_API_SECRET'];
for(const field of fields){
  process.stdout.write(field+(parseEnv(text)[field]?' [saved]':'')+' > ');
  const value=(await rl.question('')).trim();
  if(!value){console.log('Skipped');continue}
  if(!/^[a-zA-Z0-9._-]{14,512}$/.test(value)){console.log('Invalid format. Paste only the value next time.');continue}
  const pattern=new RegExp('^'+field+'=.*$','m');
  text=pattern.test(text)?text.replace(pattern,field+'='+value):text+'\n'+field+'='+value+'\n';
  writeFileSync(path,text,{mode:0o600});
  console.log('Saved privately');
}
rl.close();
console.log('\nOpen Start-PolyGen.cmd or click Refresh in Providers.');
