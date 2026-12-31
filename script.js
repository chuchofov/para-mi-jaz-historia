const lyrics=[
 {at:0,end:5.1,text:"No sé qué vaya a pasar<br>con esto que tenemos",scene:"uncertain"},
 {at:5.1,end:12,text:"De mí quieres más, lo sé,<br>pero no me atrevo",scene:"hesitate"},
 {at:12,end:16,text:"Me quiero lanzar<br><em>en tu fuego</em>",scene:"flame"},
 {at:16,end:17.7,text:"Enséñame<br><em>a amar de nuevo</em>",scene:"warmth"},
 {at:17.7,end:21.2,text:"Mejor que antes,<br>que yo te sigo",scene:"follow"},
 {at:21.2,end:26.2,text:"Siento tus latidos,<br><em>se quita el vestido</em>",scene:"heartbeat"},
 {at:26.2,end:30.5,text:"Yo fijamente<br><em>la miro</em>",scene:"gaze"},
 {at:30.5,end:36.1,text:"Y yo voy recorriendo",scene:"journey"},
 {at:36.1,end:42.1,text:"Y yo voy<br><em>por su cuerpo</em>",scene:"contour"},
 {at:42.1,end:49.5,text:"Y yo voy poco a poco<br><em>entendiendo</em>",scene:"understand"},
 {at:49.5,end:51.1,text:"Otra vez no…",scene:"guard"},
 {at:51.1,end:54.2,text:"Baby, no confío,<br><em>baby, no confío</em><br>en esto del amor",scene:"guard"},
 {at:54.2,end:57.1,text:"Porque mucho ante',<br><em>porque mucho ante'</em>",scene:"rain"},
 {at:57.1,end:60.1,text:"la he pasado mal,<br><em>de mal en peor.</em>",scene:"storm"}
];

// DESFASE global en segundos: positivo retrasa, negativo adelanta.
let DESFASE = 0;
const LINE_TIMES = Array.isArray(window.JAZ_LINE_TIMES) ? window.JAZ_LINE_TIMES : [];
function buildWordTimes(){
 const result=[];
 lyrics.forEach((line,lineIndex)=>{
   const words=plainWords(line.text);
   const start=Number(LINE_TIMES[lineIndex]);
   const next=Number(LINE_TIMES[lineIndex+1]);
   const end=Number.isFinite(next)?next:60.1;
   const weights=words.map(w=>Math.max(1,w.replace(/[^\p{L}\p{N}]/gu,"").length));
   const total=weights.reduce((a,b)=>a+b,0)||1;
   let elapsed=0;
   words.forEach((word,i)=>{
     result.push({word:word.replace(/[.,!?…;:'"“”‘’]/g,""),at:start+(end-start)*(elapsed/total)});
     elapsed+=weights[i];
   });
 });
 return result;
}
let WORD_TIMES = [];
const STORAGE_KEY = "jaz_word_sync_v1";
const params = new URLSearchParams(location.search);
const syncMode = params.has("sync");
const $=id=>document.getElementById(id),audio=$("song");
let active=-1,started=false,rafId=0,marked=[],wordNodes=[],wordIndex=0;
const effectWords=[
 {key:"fuego",label:"FUEGO",cls:"fire"},
 {key:"latidos",label:"LATIDOS",cls:"beats"},
 {key:"amar",label:"AMAR",cls:"love"},
 {key:"amor",label:"AMOR",cls:"love"},
 {key:"reír",label:"REÍR",cls:"laugh"},
 {key:"reir",label:"REÍR",cls:"laugh"},
 {key:"miedo",label:"MIEDO",cls:"fear"},
 {key:"sufrir",label:"SUFRIR",cls:"hurt"},
 {key:"mal",label:"MAL",cls:"hurt"},
 {key:"nuevo",label:"NUEVO",cls:"dawn"}
];
function plainWords(text){return text.replace(/<[^>]*>/g," ").match(/[^\s]+/g)||[]}
const allWords=lyrics.flatMap((line,lineIndex)=>plainWords(line.text).map((word,localIndex)=>({word:word.replace(/[.,!?…;:'"“”‘’]/g,""),lineIndex,localIndex})));
WORD_TIMES = buildWordTimes();
function stars(){const box=$("stars");for(let i=0;i<58;i++){const s=document.createElement("i");s.className="star";s.style.left=Math.random()*100+"%";s.style.top=Math.random()*82+"%";s.style.opacity=.15+Math.random()*.55;s.style.animationDelay=Math.random()*4+"s";box.appendChild(s)}}
function triggerWordEffect(text){
 const plain=text.replace(/<[^>]*>/g," ").toLowerCase();
 const matches=effectWords.filter(x=>new RegExp("(^|[^a-záéíóúñ])"+x.key+"([^a-záéíóúñ]|$)","i").test(plain));
 const root=$("edit"),fx=$("edit-fx"),word=$("impact-word"),hearts=$("burst-hearts");
 root.classList.remove("has-word","fx-fire","fx-beats","fx-love","fx-laugh","fx-fear","fx-hurt","fx-dawn","screen-hit");
 if(!matches.length){fx.classList.remove("active");word.textContent="";return}
 void root.offsetWidth;
 root.classList.add("has-word",...matches.map(x=>"fx-"+x.cls));
 if(matches.some(x=>x.cls==="beats"))root.classList.add("screen-hit");
 word.textContent=matches[0].label;
 fx.classList.remove("active");void fx.offsetWidth;fx.classList.add("active");
 hearts.innerHTML="";
 if(matches.some(x=>x.cls==="love"))for(let n=0;n<12;n++){
   const heart=document.createElement("span");heart.textContent="♥";
   heart.style.setProperty("--angle",(n*30)+"deg");
   heart.style.setProperty("--delay",(n%4)*.08+"s");hearts.appendChild(heart);
 }
}
function wrapWords(){
 const h=$("lyric");wordNodes=[];
 const walker=document.createTreeWalker(h,NodeFilter.SHOW_TEXT);
 const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
 let local=0;
 for(const node of nodes){
   const parts=node.nodeValue.split(/(\s+)/);const frag=document.createDocumentFragment();
   for(const part of parts){
     if(!part){continue}
     if(/^\s+$/.test(part)){frag.appendChild(document.createTextNode(part));continue}
     const span=document.createElement("span");span.className="lyric-word";span.textContent=part;
     span.dataset.local=String(local++);frag.appendChild(span);wordNodes.push(span);
   }
   node.parentNode.replaceChild(frag,node);
 }
}
function showLyric(i){
 if(i===active)return;active=i;
 const h=$("lyric");h.style.animation="none";void h.offsetWidth;
 if(i<0){$("pretitle").textContent="UNA CANCIÓN, UN MOMENTO…";h.innerHTML="Hay canciones<br>que dicen lo que<br><em>uno siente.</em>";$("dedication").textContent="Para ti, Jaz.";$("edit").dataset.scene="intro";triggerWordEffect("")}
 else{h.innerHTML=lyrics[i].text;$("pretitle").textContent="PARA JAZ · ♡";$("dedication").textContent="";$("edit").dataset.scene=lyrics[i].scene;triggerWordEffect(lyrics[i].text);wrapWords()}
 h.style.animation="lyricIn .65s both";
}
function updateWordHighlight(t){
 if(!wordNodes.length||active<0)return;
 const lineStart=lyrics.slice(0,active).reduce((n,x)=>n+plainWords(x.text).length,0);
 let global=-1;
 for(let i=0;i<WORD_TIMES.length;i++){
   if(Number.isFinite(Number(WORD_TIMES[i]?.at))&&t>=Number(WORD_TIMES[i].at)+DESFASE)global=i;
   else if(Number(WORD_TIMES[i]?.at)>t-DESFASE)break;
 }
 const local=global-lineStart;
 wordNodes.forEach((el,i)=>{el.classList.toggle("word-now",i===local);el.classList.toggle("word-past",i<local);el.classList.toggle("word-future",i>local);});
}
function syncFrame(){
 const t=audio.currentTime||0;
 const edit=$("edit");
 edit.classList.toggle("romance-embrace",!syncMode&&t>=55.4&&t<58.2);
 edit.classList.toggle("romance-kiss",!syncMode&&t>=58.2);
 $("meter").style.width=Math.min(100,t/60*100)+"%";
 $("time").textContent="00:"+String(Math.min(59,Math.floor(t))).padStart(2,"0");
 if(syncMode){return}
 if(WORD_TIMES.length>=allWords.length){
   let global=-1;
   for(let i=0;i<WORD_TIMES.length;i++){
     if(t>=Number(WORD_TIMES[i].at)+DESFASE)global=i;else break;
   }
   const lineIndex=global>=0?allWords[global].lineIndex:-1;
   if(lineIndex!==active)showLyric(lineIndex);
   updateWordHighlight(t);
 }else{
   const i=lyrics.findIndex(x=>t>=x.at&&t<x.end);
   if(i!==active)showLyric(i);
 }
}
function frame(){syncFrame();rafId=requestAnimationFrame(frame)}
function startFrame(){if(!rafId)rafId=requestAnimationFrame(frame)}
function loadWordTimes(){try{const saved=JSON.parse(localStorage.getItem(STORAGE_KEY)||"null");return Array.isArray(saved)?saved:[]}catch{return []}}
function saveWordTimes(){localStorage.setItem(STORAGE_KEY,JSON.stringify(marked))}
function updateSyncUI(){
 if(!syncMode)return;
 const shift=$("desfase-control");if(shift)shift.value=String(DESFASE);
 $("sync-count").textContent=marked.length+" / "+allWords.length;
 $("sync-next").textContent=allWords[wordIndex]?.word||"¡Todas marcadas!";
 const output=$("sync-output");if(output)output.value="const JAZ_WORD_TIMES = "+JSON.stringify(marked,null,2)+";";

 $("sync-start").textContent=started?(audio.paused?"Continuar canción":"Pausar canción"):"Iniciar marcación";
}
function recordTap(){
 if(!syncMode||!started||audio.paused||wordIndex>=allWords.length)return;
 marked.push({word:allWords[wordIndex].word,at:Number(audio.currentTime.toFixed(3))});
 wordIndex++;saveWordTimes();updateSyncUI();
 $("sync-status").textContent="Marcada: "+marked[marked.length-1].word;
}
async function startOrPause(){
 if(!started){
   try{audio.currentTime=0;await audio.play();started=true;$("intro").hidden=true;$("edit").classList.add("playing");$("sound-label").textContent="REPRODUCIENDO";$("play").innerHTML="Ⅱ Pausar";startFrame();updateSyncUI()}
   catch(e){$("sync-status").textContent="No se pudo iniciar el audio. Toca de nuevo."}
   return;
 }
 if(audio.paused){await audio.play();$("play").innerHTML="Ⅱ Pausar";$("edit").classList.add("playing")}
 else{audio.pause();$("play").innerHTML="▶ Continuar";$("edit").classList.remove("playing")}
 updateSyncUI();
}
$("begin").addEventListener("click",startOrPause);
$("play").addEventListener("click",startOrPause);
$("replay").addEventListener("click",()=>{audio.pause();audio.currentTime=0;active=-1;started=false;$("final").hidden=true;$("intro").hidden=false;$("meter").style.width="0";$("time").textContent="00:00";$("play").innerHTML="▶ Comenzar";$("sound-label").textContent="ESCUCHA CON SONIDO";$("edit").classList.remove("playing");showLyric(-1)});
audio.addEventListener("ended",()=>{$("meter").style.width="100%";$("time").textContent="01:00";if(!syncMode)$("final").hidden=false;$("edit").classList.remove("playing");$("sync-status")&&($("sync-status").textContent="Canción terminada. Puedes copiar las marcas.")});
if(syncMode){
 $("sync-panel").hidden=false;$("intro").hidden=true;$("final").hidden=true;
 $("sync-instruction").textContent="Inicia la canción y toca cualquier parte libre de la pantalla justo al escuchar cada palabra. Una marca por palabra.";
 const old=loadWordTimes();if(old.length){marked=old.slice();wordIndex=marked.length}
 $("sync-start").addEventListener("click",startOrPause);
 $("desfase-control").addEventListener("input",e=>{const n=Number(e.target.value);if(Number.isFinite(n)){DESFASE=n;updateSyncUI();}});
 
 $("sync-undo").addEventListener("click",()=>{marked.pop();wordIndex=Math.max(0,wordIndex-1);saveWordTimes();updateSyncUI()});
 $("sync-reset").addEventListener("click",()=>{marked=[];wordIndex=0;saveWordTimes();audio.pause();audio.currentTime=0;started=false;$("play").innerHTML="▶ Comenzar";updateSyncUI()});
 $("sync-copy").addEventListener("click",async()=>{
   const payload="const WORD_TIMES = "+JSON.stringify(marked,null,2)+";";
   try{await navigator.clipboard.writeText(payload);$("sync-status").textContent="¡Copiado! Pega WORD_TIMES en script.js."}
   catch{$("sync-output").focus();$("sync-output").select();$("sync-status").textContent="Seleccioné el bloque; usa copiar para llevarte todos los tiempos."}
 });
 $("edit").addEventListener("pointerdown",e=>{if(e.target.closest(".sync-panel")||e.target.closest("button"))return;recordTap()});
 updateSyncUI();
}else{
 $("sync-panel").hidden=true;
 const saved=loadWordTimes();
 if(saved.length)marked=saved;
}
stars();showLyric(-1);startFrame();
