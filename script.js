/* =====================================================================
   CONFIG  >>>  API KEYS YAHAN DAALO (sirf yahi edit karna hai)
   ===================================================================== */
const CONFIG = {
  GEMINI_API_KEY: "AQ.Ab8RN6KzqhCuzR_yEBc2-Hni80tDgHh_3c7qG2gEvbgjC9IxbA",         // free: aistudio.google.com/apikey  (Gemini AI, Claude nahi)
  GOOGLE_CLIENT_ID: "PASTE_YOUR_GOOGLE_CLIENT_ID_HERE", // console.cloud.google.com > Credentials > OAuth client (Web)
  POLLINATIONS_TOKEN: "",                               // optional, bina iske bhi images chalti hain
  // POWER MODES: model, creativity (temp), voice speed (rate) aur pitch yahan badlo
  MODES: {
    turbo:  {model:"gemini-3.5-flash-lite",    temp:0.5, rate:1.25, pitch:1.0, sys:"Answer in 1-3 short lines. Fastest possible."},
    normal: {model:"gemini-3.5-flash", temp:0.7, rate:1.0,  pitch:1.0, sys:"Be concise and helpful."},
    root:   {model:"gemini-3.7-flash", temp:0.3, rate:0.95, pitch:0.7, sys:"Act as an expert Linux and security engineer. Give detailed step-by-step answers with commands in code blocks."},
    ghost:  {model:"gemini-3.5-flash-lite",    temp:1.1, rate:0.85, pitch:0.5, sys:"Reply in a cryptic hacker voice, but stay useful and short."}
  },
  LANG: "en-IN",  // mic language: "hi-IN" Hindi, "en-US" English. Chat mein /lang hi-IN se bhi badal sakte ho
  SYSTEM: "You are NULL, a fast terminal AI assistant. Reply in the same language the user writes (Hindi/Hinglish/English). Plain text; use ``` for code."
};
/* ===================================================================== */

const $=s=>document.querySelector(s), out=$('#out'), inp=$('#in');
let user=null,hist=[],speak=false,cmdHist=[],ci=0,state='idle',vlist=[];
const key=()=>'null_hist:'+(user?user.email:'guest');
const save=()=>{try{localStorage.setItem(key(),JSON.stringify(hist.slice(-300)))}catch(e){}};
const load=()=>{try{hist=JSON.parse(localStorage.getItem(key()))||[]}catch(e){hist=[]}};
const gk=()=>{try{return localStorage.getItem('null_gk')||CONFIG.GEMINI_API_KEY}catch(e){return CONFIG.GEMINI_API_KEY}};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

function p(t,c){const d=document.createElement('div');if(c)d.className=c;d.textContent=t;out.appendChild(d);out.scrollTop=out.scrollHeight;return d}
function add(el){out.appendChild(el);out.scrollTop=out.scrollHeight}
function link(h,t,dl){const a=document.createElement('a');a.href=h;a.textContent=t;a.className='a';if(dl)a.download=dl;else a.target='_blank';add(a)}
function prompt_(){$('#ps').textContent=(user?user.email.split('@')[0]:'guest')+'@null:~$';$('#who').textContent=user?user.email:'guest'}

/* ---------- ORB: ghumta hua ball (start screen + header) ---------- */
const COL={idle:'51,255,102',listen:'0,229,255',think:'255,176,0',speak:'255,90,220'};
const SPEED={idle:.02,listen:.02,think:.06,speak:.03};
const PTS=[...Array(300)].map((_,i)=>{const y=1-2*(i+.5)/300,r=Math.sqrt(1-y*y),a=i*2.39996;return[Math.cos(a)*r,y,Math.sin(a)*r]});
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let ang=0,tm=0;
function drawOrb(cv){
  const s=cv.clientWidth;if(!s)return;const d=devicePixelRatio||1;
  if(cv.width!==Math.round(s*d)){cv.width=cv.height=Math.round(s*d)}
  const x=cv.getContext('2d'),c=COL[state];x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,s,s);
  const pulse=state==='speak'?.06*Math.sin(tm*9):state==='listen'?.04*Math.sin(tm*6):.015*Math.sin(tm*2);
  const R=s*.29*(1+pulse),cx=s/2,g=x.createRadialGradient(cx,cx,R*.2,cx,cx,R*1.6);
  g.addColorStop(0,`rgba(${c},.2)`);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,s,s);
  const ca=Math.cos(ang),sa=Math.sin(ang),ct=Math.cos(.45),st=Math.sin(.45);
  for(const q of PTS){
    const x1=q[0]*ca+q[2]*sa,z1=-q[0]*sa+q[2]*ca,y1=q[1]*ct-z1*st,z2=q[1]*st+z1*ct,k=(z2+1)/2;
    x.fillStyle=`rgba(${c},${.15+.85*k})`;x.beginPath();x.arc(cx+x1*R,cx+y1*R,Math.max(.5,s/190*(.5+k*1.3)),0,6.283);x.fill();
  }
  x.lineWidth=Math.max(1,s/180);
  [[1.28,.32,ang*.8],[1.45,.4,-ang*.55]].forEach(([a,b,r],i)=>{x.strokeStyle=`rgba(${c},${i?.25:.5})`;x.beginPath();x.ellipse(cx,cx,R*a,R*a*b,r+i,0,6.283);x.stroke()});
  x.save();x.translate(cx,cx);x.rotate(ang*.3);for(let i=0;i<72;i++){const a=i/72*6.283,l=i%6?.03:.07;x.strokeStyle=`rgba(${c},${i%6?.25:.75})`;x.beginPath();x.moveTo(Math.cos(a)*R*1.6,Math.sin(a)*R*1.6);x.lineTo(Math.cos(a)*R*(1.6+l),Math.sin(a)*R*(1.6+l));x.stroke()}x.restore();
  x.strokeStyle=`rgba(${c},.18)`;x.beginPath();x.arc(cx,cx,R*1.55,0,6.283);x.stroke();
  for(let i=0;i<3;i++){const a=ang*(1.5+i*.35)+i*2.1;x.fillStyle=`rgba(${c},1)`;x.beginPath();x.arc(cx+Math.cos(a)*R*1.55,cx+Math.sin(a)*R*1.55,Math.max(1.5,s/80),0,6.283);x.fill()}
}
(function loop(){ang+=SPEED[state]*(calm?.25:1);tm+=.016;drawOrb($('#big'));drawOrb($('#mini'));requestAnimationFrame(loop)})();

/* ---------- Voice output ---------- */
function loadV(){vlist=speechSynthesis.getVoices();$('#vsel').innerHTML='';vlist.forEach((v,i)=>$('#vsel').add(new Option(v.name+' ('+v.lang+')',i)));const h=vlist.findIndex(v=>v.lang.startsWith(CONFIG.LANG.slice(0,2)));if(h>=0)$('#vsel').value=h}
if(window.speechSynthesis){loadV();speechSynthesis.onvoiceschanged=loadV}
function say(t){
  if(!speak||!window.speechSynthesis)return;speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(t.replace(/```[\s\S]*?```/g,' code block. ').replace(/[*#`]/g,'')),m=CONFIG.MODES[$('#mode').value],v=vlist[$('#vsel').value];
  if(v)u.voice=v;u.rate=m.rate;u.pitch=m.pitch;u.onstart=()=>state='speak';u.onend=u.onerror=()=>{if(state==='speak')state='idle'};speechSynthesis.speak(u);
}
Object.keys(CONFIG.MODES).forEach(k=>$('#mode').add(new Option('mode: '+k,k)));$('#mode').value='normal';
$('#mode').onchange=()=>p('[*] mode '+$('#mode').value+' -> '+CONFIG.MODES[$('#mode').value].model,'d');
$('#vsel').onchange=()=>{speak=true;$('#spk').classList.add('on');say('Voice selected.')};
$('#spk').onclick=()=>{speak=!speak;$('#spk').classList.toggle('on',speak);if(!speak){speechSynthesis.cancel();state='idle'}};

/* ---------- Chat (Groq, streaming) ---------- */
function render(box,t){
  box.textContent='';
  t.split('```').forEach((s,i)=>{
    if(i%2){const w=document.createElement('div');w.className='code';const pre=document.createElement('pre'),code=s.replace(/^[^\n]*\n/,'');pre.textContent=code;
      const b=document.createElement('button');b.textContent='COPY';b.onclick=()=>{navigator.clipboard.writeText(code);b.textContent='COPIED'};w.append(b,pre);box.append(w)}
    else if(s){const sp=document.createElement('span');sp.textContent=s;box.append(sp)}
  });
}
async function ask(text){
  if(!gk()||gk().startsWith('PASTE')){p('[!] key nahi hai. Terminal mein likho:  /key apni_Gemini_key','e');return}
  const md=CONFIG.MODES[$('#mode').value];hist.push({role:'user',content:text});
  const box=p('[ soch raha hai... ]','d');state='think';
  let h=hist.slice(-20);while(h.length&&h[0].role!=='user')h.shift();
  const body=JSON.stringify({systemInstruction:{parts:[{text:CONFIG.SYSTEM+' '+md.sys}]},contents:h.map(m=>({role:m.role==='user'?'user':'model',parts:[{text:m.content}]})),generationConfig:{temperature:md.temp}});
  const call=async model=>{const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),30000);
    try{const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+model+':generateContent',{method:'POST',signal:ac.signal,headers:{'Content-Type':'application/json','x-goog-api-key':gk()},body});
      const j=await r.json().catch(()=>({}));return {r,j}}finally{clearTimeout(tm)}};
  try{
    let {r,j}=await call(md.model);
    if(r.status===404){({r,j}=await call('gemini-2.5-flash'))}
    if(!r.ok)throw new Error((j.error&&j.error.message)||('HTTP '+r.status));
    const c=j.candidates&&j.candidates[0],full=((c&&c.content&&c.content.parts)||[]).map(q=>q.text||'').join('').trim();
    if(!full)throw new Error('khali jawab aaya'+(j.promptFeedback?' ('+(j.promptFeedback.blockReason||'blocked')+')':''));
    box.className='';render(box,full);hist.push({role:'assistant',content:full});save();state='idle';say(full);
    if(document.hidden&&window.Notification&&Notification.permission==='granted')new Notification('NULL//SHELL',{body:full.slice(0,120)});
  }catch(e){hist.pop();state='idle';box.className='e';box.textContent='[!] '+(e.name==='AbortError'?'30 second mein jawab nahi aaya - internet ya key check karo':e.message)}
}

/* ---------- Photo generation ---------- */
function img(prompt){
  if(!prompt){p('usage: /img <kya banana hai>','d');return}
  p('[*] photo ban rahi hai...','d');
  const u='https://image.pollinations.ai/prompt/'+encodeURIComponent(prompt)+'?width=768&height=768&nologo=true&seed='+Math.floor(Math.random()*1e6)+(CONFIG.POLLINATIONS_TOKEN?'&token='+CONFIG.POLLINATIONS_TOKEN:'');
  const i=new Image();i.alt=prompt;i.onload=()=>{add(i);link(u,'[open/save image]')};i.onerror=()=>p('[!] image fail hui, dobara try karo','e');i.src=u;
}

/* ---------- Video editor (browser mein) ---------- */
function vedit(){
  const f=document.createElement('input');f.type='file';f.accept='video/*';
  f.onchange=()=>{const file=f.files[0];if(!file)return;
    const v=document.createElement('video');v.src=URL.createObjectURL(file);v.controls=true;v.playsInline=true;
    const pn=document.createElement('div');pn.className='panel';
    pn.innerHTML='start(s)<input type=number id=vs value=0 min=0 step=0.1 style="width:70px"> end(s)<input type=number id=ve value=5 min=0 step=0.1 style="width:70px"> speed<select id=vsp><option>0.5</option><option selected>1</option><option>1.5</option><option>2</option></select> filter<select id=vf><option value="none">none</option><option value="grayscale(1)">gray</option><option value="invert(1)">invert</option><option value="sepia(1)">sepia</option><option value="contrast(1.6) saturate(1.8)">vivid</option><option value="hue-rotate(90deg) saturate(2)">matrix</option><option value="blur(3px)">blur</option></select><button id=vx>EXPORT</button>';
    add(v);add(pn);
    v.onloadedmetadata=()=>{pn.querySelector('#ve').value=Math.min(v.duration,30).toFixed(1)};
    pn.querySelector('#vf').onchange=e=>v.style.filter=e.target.value;
    pn.querySelector('#vx').onclick=async()=>{
      const s=+pn.querySelector('#vs').value,e=+pn.querySelector('#ve').value,sp=+pn.querySelector('#vsp').value,fl=pn.querySelector('#vf').value;
      if(e<=s){p('[!] end, start se bada hona chahiye','e');return}
      const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;const x=c.getContext('2d');
      v.currentTime=s;await new Promise(r=>v.onseeked=r);v.playbackRate=sp;
      const st=c.captureStream(30);try{(v.captureStream?v.captureStream():v.mozCaptureStream()).getAudioTracks().forEach(t=>st.addTrack(t))}catch(_){}
      const ch=[],rec=new MediaRecorder(st);rec.ondataavailable=ev=>ch.push(ev.data);
      rec.onstop=()=>{link(URL.createObjectURL(new Blob(ch,{type:'video/webm'})),'[download edit.webm]','edit.webm');p('[+] done','d')};
      p('[*] render ho raha hai (real time)...','d');rec.start();v.play();
      (function loop(){x.filter=fl;x.drawImage(v,0,0,c.width,c.height);if(v.currentTime>=e||v.ended){v.pause();rec.stop();return}requestAnimationFrame(loop)})();
    };
  };f.click();
}

/* ---------- Camera & notifications ---------- */
async function cam(){
  try{
    const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});
    const v=document.createElement('video');v.srcObject=s;v.autoplay=true;v.playsInline=true;v.muted=true;add(v);
    const pn=document.createElement('div');pn.className='panel';pn.innerHTML='<button>SNAP</button><button>STOP</button>';add(pn);
    const [sn,stp]=pn.querySelectorAll('button');
    sn.onclick=()=>{const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;c.getContext('2d').drawImage(v,0,0);add(c);p('[+] photo li (long-press se save)','d')};
    stp.onclick=()=>{s.getTracks().forEach(t=>t.stop());v.remove();pn.remove();p('[*] camera off','d')};
    p('[+] camera allowed','d');
  }catch(e){p('[!] camera: '+e.message+' (browser/site settings mein allow karo)','e')}
}
async function notify(msg){
  if(!('Notification' in window)){p('[!] notifications yahan supported nahi','e');return}
  const r=await Notification.requestPermission();
  if(r!=='granted'){p('[!] notification permission: '+r,'e');return}
  p('[+] notifications allowed','d');new Notification('NULL//SHELL',{body:msg||'Notifications kaam kar rahe hain.'});
}

/* ---------- Voice input ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rec=null;
$('#mic').onclick=()=>{
  if(!SR){p('[!] speech recognition supported nahi - Chrome ya Edge use karo','e');return}
  if(rec){rec.stop();return}
  speechSynthesis.cancel();rec=new SR();rec.lang=CONFIG.LANG;rec.interimResults=true;
  $('#mic').classList.add('on');state='listen';
  rec.onresult=e=>{const t=[...e.results].map(r=>r[0].transcript).join('');inp.value=t;if(e.results[e.results.length-1].isFinal){inp.value='';run(t)}};
  rec.onerror=e=>p('[!] mic: '+e.error,'e');
  rec.onend=()=>{rec=null;$('#mic').classList.remove('on');if(state==='listen')state='idle'};rec.start();
};

/* ---------- Google login ---------- */
let gTries=0;
function initGoogle(){
  if(CONFIG.GOOGLE_CLIENT_ID.startsWith('PASTE'))return;
  if(!window.google||!google.accounts){if(gTries++<10)setTimeout(initGoogle,800);return}
  google.accounts.id.initialize({client_id:CONFIG.GOOGLE_CLIENT_ID,callback:r=>{
    const j=JSON.parse(decodeURIComponent(escape(atob(r.credential.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')))));
    user={email:j.email,name:j.name};localStorage.setItem('null_user',JSON.stringify(user));load();prompt_();
    p('[+] logged in: '+user.email+' ('+hist.length+' messages restore hue)','d')}});
  google.accounts.id.renderButton($('#gbtn'),{theme:'filled_black',size:'medium',text:'signin'});
}

/* ---------- Commands ---------- */
const HELP=`commands:
  <text>            AI se baat karo (Hindi/English)
  /img <prompt>     photo banao
  /video            video edit (trim, speed, filter)
  /cam              camera (permission maangta hai)
  /notify [text]    notification allow + test
  /perm             camera + notification dono allow
  /mode <name>      turbo | normal | root | ghost
  /voice [n]        voices list ya number se choose
  /lang <code>      mic language, e.g. hi-IN ya en-US
  /key <gemini_key> apni key save karo (file edit nahi karni)
  /model <name>     model badlo
  /history /export /clear
  /login /logout    Google account
  MIC = bolkar poochho, SOUND = jawab bolkar sunao (on/off)`;
function run(line){
  line=line.trim();if(!line)return;const sec=line.startsWith('/key ');if(!sec){cmdHist.push(line);ci=cmdHist.length}
  p($('#ps').textContent+' '+(sec?'/key ********':line),'u');
  const [c,...r]=line.split(' '),a=r.join(' ');
  switch(c){
    case '/help':p(HELP,'d');break;
    case '/img':img(a);break;
    case '/video':vedit();break;
    case '/cam':cam();break;
    case '/notify':notify(a);break;
    case '/perm':notify().then(cam);break;
    case '/mode':if(CONFIG.MODES[a]){$('#mode').value=a;$('#mode').onchange()}else p('modes: '+Object.keys(CONFIG.MODES).join(' '),'d');break;
    case '/voice':if(a&&vlist[+a]){$('#vsel').value=+a;$('#vsel').onchange()}else p(vlist.map((v,i)=>i+'  '+v.name+' ('+v.lang+')').join('\n')||'no voices found','d');break;
    case '/lang':if(a){CONFIG.LANG=a;p('[+] mic language = '+a,'d')}else p(CONFIG.LANG,'d');break;
    case '/history':hist.length?hist.forEach(m=>p((m.role==='user'?'> ':'< ')+m.content,m.role==='user'?'u':'')):p('(empty)','d');break;
    case '/export':link(URL.createObjectURL(new Blob([JSON.stringify(hist,null,2)],{type:'application/json'})),'[download history.json]','history.json');break;
    case '/clear':hist=[];save();out.innerHTML='';break;
    case '/login':CONFIG.GOOGLE_CLIENT_ID.startsWith('PASTE')?p('[!] CONFIG mein GOOGLE_CLIENT_ID daalo','e'):p('[*] upar Google button se login karo','d');break;
    case '/logout':user=null;localStorage.removeItem('null_user');load();prompt_();p('[*] logged out','d');break;
    case '/key':if(a==='clear'){localStorage.removeItem('null_gk');p('[*] saved key hata di','d')}else if(a){localStorage.setItem('null_gk',a);p('[+] key is device par save ho gayi. Ab kuch pucho.','d')}else p(gk()&&!gk().startsWith('PASTE')?'key set hai (...'+gk().slice(-4)+')':'key nahi hai. likho: /key AIza...','d');break;
    case '/model':if(a){CONFIG.MODES[$('#mode').value].model=a;p('[+] model = '+a,'d')}else p(CONFIG.MODES[$('#mode').value].model,'d');break;
    default:c[0]==='/'?p('unknown command. /help likho','e'):ask(line);
  }
}
inp.addEventListener('keydown',e=>{
  if(e.key==='Enter'){run(inp.value);inp.value=''}
  else if(e.key==='ArrowUp'&&ci>0){inp.value=cmdHist[--ci]||'';e.preventDefault()}
  else if(e.key==='ArrowDown'){inp.value=cmdHist[++ci]||''}
});
$('#chips').onclick=e=>{const c=e.target.dataset.c;if(!c)return;if(c.endsWith(' ')){inp.value=c;inp.focus()}else run(c)};
document.addEventListener('click',e=>{if(!['BUTTON','SELECT','INPUT','A','VIDEO'].includes(e.target.tagName)&&!getSelection().toString())inp.focus()});

/* ---------- START: orb se terminal tak ---------- */
try{user=JSON.parse(localStorage.getItem('null_user'))}catch(e){}
load();prompt_();
$('#start').onclick=async()=>{
  $('#intro').classList.add('go');$('#app').classList.add('on');
  speak=true;$('#spk').classList.add('on');initGoogle();state='think';
  const keyOk=gk()&&!gk().startsWith('PASTE');
  for(const l of ['kernel breached','voice engine armed','vision + video tools loaded','ai core: gemini (fast, no Claude)',keyOk?'api key found':'[!] api key missing - likho:  /key apni_key']){p('[ok] '+l,l[0]==='['?'e':'d');await sleep(240)}
  state='idle';
  p(`\nNULL//SHELL v2.0  [mode: ${$('#mode').value}]\n${user?'welcome back, '+user.email:'not logged in.'}  ${hist.length?hist.length+' messages restored.':''}\n/help = commands, /perm = camera + notification allow.\nall systems hostile. ask anything.`,'a');
  say('System online.');inp.focus();
};