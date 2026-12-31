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
const $=id=>document.getElementById(id),audio=$("song");let active=-1,started=false;
function stars(){const box=$("stars");for(let i=0;i<58;i++){const s=document.createElement("i");s.className="star";s.style.left=Math.random()*100+"%";s.style.top=Math.random()*82+"%";s.style.opacity=.15+Math.random()*.55;s.style.animationDelay=Math.random()*4+"s";box.appendChild(s)}}
function showLyric(i){if(i===active)return;active=i;const h=$("lyric");h.style.animation="none";void h.offsetWidth;if(i<0){$("pretitle").textContent="UNA CANCIÓN, UN MOMENTO…";h.innerHTML="Hay canciones<br>que dicen lo que<br><em>uno siente.</em>";$("dedication").textContent="Para ti, Jaz.";$("edit").dataset.scene="intro"}else{h.innerHTML=lyrics[i].text;$("pretitle").textContent="PARA JAZ · ♡";$("dedication").textContent="";$("edit").dataset.scene=lyrics[i].scene;}h.style.animation="lyricIn .65s both"}
function sync(){const t=audio.currentTime||0;$("meter").style.width=Math.min(100,t/60*100)+"%";$("time").textContent="00:"+String(Math.min(59,Math.floor(t))).padStart(2,"0");const i=lyrics.findIndex(x=>t>=x.at&&t<x.end);if(i!==active)showLyric(i)}
async function start(){if(started)return;try{audio.currentTime=0;await audio.play();started=true;$("intro").classList.add("opening");$("edit").classList.add("playing");$("sound-label").textContent="REPRODUCIENDO";$("play").innerHTML="Ⅱ Pausar";showLyric(0);window.setTimeout(()=>$("intro").hidden=true,760)}catch(e){$("sound-label").textContent="TOCA PARA ACTIVAR EL AUDIO"}}
$("begin").addEventListener("click",start);$("play").addEventListener("click",async()=>{if(!started){await start();return}if(audio.paused){await audio.play();$("play").innerHTML="Ⅱ Pausar";$("edit").classList.add("playing")}else{audio.pause();$("play").innerHTML="▶ Continuar";$("edit").classList.remove("playing")}});
audio.addEventListener("timeupdate",sync);audio.addEventListener("ended",()=>{$("meter").style.width="100%";$("time").textContent="01:00";$("final").hidden=false;$("edit").classList.remove("playing");$("edit").dataset.scene="final"});
$("replay").addEventListener("click",()=>{audio.pause();audio.currentTime=0;active=-1;$("final").hidden=true;$("intro").hidden=false;$("meter").style.width="0";$("time").textContent="00:00";$("play").innerHTML="▶ Comenzar";$("sound-label").textContent="ESCUCHA CON SONIDO";$("edit").classList.remove("playing");showLyric(-1);started=false});
stars();showLyric(-1);