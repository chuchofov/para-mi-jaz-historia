const lyrics=[
 {at:0,end:5.1,text:"No sé qué vaya a pasar<br>con esto que tenemos"},
 {at:5.1,end:10.3,text:"De mí quieres más, lo sé,<br>pero no me atrevo"},
 {at:10.3,end:13.8,text:"Me quiero lanzar<br><em>en tu fuego</em>"},
 {at:13.8,end:17.7,text:"Enséñame<br><em>a amar de nuevo</em>"},
 {at:17.7,end:21.2,text:"Mejor que antes,<br>que yo te sigo"},
 {at:21.2,end:26.2,text:"Siento tus latidos,<br><em>se quita el vestido</em>"},
 {at:26.2,end:30.5,text:"Yo fijamente<br><em>la miro</em>"},
 {at:30.5,end:36.1,text:"Y yo voy recorriendo"},
 {at:36.1,end:42.1,text:"Y yo voy<br><em>por su cuerpo</em>"},
 {at:42.1,end:49.5,text:"Y yo voy poco a poco<br><em>entendiendo</em>"}
];
const $=id=>document.getElementById(id),audio=$("song");let active=-1,started=false,ended=false;
function stars(){const box=$("stars");for(let i=0;i<95;i++){const s=document.createElement("i");s.className="star";s.style.left=Math.random()*100+"%";s.style.top=Math.random()*82+"%";s.style.opacity=.2+Math.random()*.8;s.style.animationDelay=Math.random()*4+"s";box.appendChild(s)}}
function showLyric(i){if(i===active)return;active=i;const h=$("lyric");h.style.animation="none";void h.offsetWidth;if(i<0){$("pretitle").textContent="UNA CANCIÓN, UN MOMENTO…";h.innerHTML="Hay canciones<br>que dicen lo que<br><em>uno siente.</em>";$("dedication").textContent="Para ti, Jaz."}else{h.innerHTML=lyrics[i].text;$("pretitle").textContent="PARA JAZ · ♡";$("dedication").textContent="";}h.style.animation="lyricIn .7s both"}
function sync(){const t=audio.currentTime||0;const pct=Math.min(100,t/60*100);$("meter").style.width=pct+"%";$("time").textContent="00:"+String(Math.min(59,Math.floor(t))).padStart(2,"0");let i=lyrics.findIndex(x=>t>=x.at&&t<x.end);if(i!==active)showLyric(i);if(t>=50&&active===9){$("pretitle").textContent="Y LO QUE SIGUE…";$("dedication").textContent="♡";}}
async function start(){if(started)return;try{audio.currentTime=0;await audio.play();started=true;$("intro").hidden=true;$("edit").classList.add("playing");$("sound-label").textContent="REPRODUCIENDO";$("play").innerHTML="Ⅱ Pausar";showLyric(0)}catch(e){$("sound-label").textContent="TOCA PARA ACTIVAR EL AUDIO";}}
$("begin").addEventListener("click",start);$("play").addEventListener("click",async()=>{if(!started){await start();return}if(audio.paused){await audio.play();$("play").innerHTML="Ⅱ Pausar";$("edit").classList.add("playing")}else{audio.pause();$("play").innerHTML="▶ Continuar";$("edit").classList.remove("playing")}});
audio.addEventListener("timeupdate",sync);audio.addEventListener("ended",()=>{$("meter").style.width="100%";$("time").textContent="01:00";$("final").hidden=false;$("edit").classList.remove("playing")});
$("replay").addEventListener("click",()=>{audio.pause();audio.currentTime=0;active=-1;ended=false;$("final").hidden=true;$("intro").hidden=false;$("meter").style.width="0";$("time").textContent="00:00";$("play").innerHTML="▶ Comenzar";$("sound-label").textContent="ESCUCHA CON SONIDO";$("edit").classList.remove("playing");showLyric(-1);started=false});
stars();showLyric(-1);