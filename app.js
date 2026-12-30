const $ = (id) => document.getElementById(id);
const messages = $("messages");
const views = ["homeView","notesView","settingsView"];
function addMessage(text, who="nova") {
  const item=document.createElement("div"); item.className=`bubble ${who}`;
  if(who==="nova"){const b=document.createElement("b");b.textContent="NOVA";item.appendChild(b)}
  const p=document.createElement("p");p.textContent=text;item.appendChild(p);messages.appendChild(item);messages.scrollTop=messages.scrollHeight;
}
function speak(text){
  if(!$("voiceToggle").checked || !("speechSynthesis" in window)) return;
  speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(text);u.lang="fr-FR";
  const selected=$("voiceSelect").value; const voice=speechSynthesis.getVoices().find(v=>v.name===selected);if(voice)u.voice=voice;
  speechSynthesis.speak(u);
}
function localReply(input){
  const t=input.toLowerCase();
  if(t.includes("bonjour")||t.includes("salut")) return "Bonjour ! Ravi de te retrouver. Que souhaites-tu faire ?";
  if(t.includes("heure")) return `Il est ${new Date().toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})}.`;
  if(t.includes("date")) return `Nous sommes le ${new Date().toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}.`;
  if(t.includes("note")) {switchView("notesView");return "Je t'ai ouvert ton espace Notes. Tu peux y enregistrer une information."}
  return "J'ai bien reçu ton message. Je fonctionne actuellement en mode démo : le moteur d'intelligence artificielle sera connecté dans une prochaine étape.";
}
$("chatForm").addEventListener("submit",e=>{e.preventDefault();const v=$("messageInput").value.trim();if(!v)return;addMessage(v,"user");$("messageInput").value="";const answer=localReply(v);setTimeout(()=>{addMessage(answer);speak(answer)},250)});
function switchView(id){views.forEach(v=>$(v).classList.toggle("active",v===id));document.querySelectorAll(".nav-btn").forEach(b=>b.classList.toggle("active",b.dataset.view===id))}
document.querySelectorAll(".nav-btn").forEach(b=>b.addEventListener("click",()=>switchView(b.dataset.view)));
function updateClock(){$("clock").textContent=new Date().toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})}updateClock();setInterval(updateClock,15000);
const STORAGE="nova-mobile-notes-v1";let notes=JSON.parse(localStorage.getItem(STORAGE)||"[]");
function renderNotes(){const root=$("notesList");root.replaceChildren();if(!notes.length){const p=document.createElement("p");p.className="subline";p.textContent="Aucune note pour le moment.";root.appendChild(p);return}notes.forEach((note,i)=>{const card=document.createElement("article");card.className="note-card";const p=document.createElement("div");p.textContent=note;const actions=document.createElement("div");actions.className="note-actions";const del=document.createElement("button");del.textContent="Supprimer";del.addEventListener("click",()=>{notes.splice(i,1);saveNotes()});actions.appendChild(del);card.append(p,actions);root.appendChild(card)})}
function saveNotes(){localStorage.setItem(STORAGE,JSON.stringify(notes));renderNotes()}
$("noteForm").addEventListener("submit",e=>{e.preventDefault();const v=$("noteInput").value.trim();if(!v)return;notes.unshift(v);$("noteInput").value="";saveNotes()});renderNotes();
function loadVoices(){const select=$("voiceSelect");const current=select.value;select.replaceChildren(new Option("Voix par défaut",""));(speechSynthesis.getVoices()||[]).filter(v=>v.lang.toLowerCase().startsWith("fr")).forEach(v=>select.add(new Option(`${v.name} (${v.lang})`,v.name)));select.value=current}
if("speechSynthesis" in window){loadVoices();speechSynthesis.onvoiceschanged=loadVoices}
$("micBtn").addEventListener("click",()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){addMessage("La dictée vocale n'est pas prise en charge par ce navigateur. Essaie Chrome sur Android ou Safari sur iPhone.");return}const rec=new SR();rec.lang="fr-FR";rec.interimResults=false;rec.onresult=e=>{$("messageInput").value=e.results[0][0].transcript;$("messageInput").focus()};rec.onerror=()=>addMessage("Je n'ai pas réussi à capter la voix. Vérifie l'autorisation du microphone.");rec.start()});
$("installHelp").addEventListener("click",()=>$("installInstructions").classList.toggle("hidden"));
if("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("./sw.js").catch(()=>{});
