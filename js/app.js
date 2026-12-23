
const $=id=>document.getElementById(id);
const guardar=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const leer=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const pon=(ul,filas)=>{$(ul).replaceChildren(...filas.map(f=>{const li=document.createElement('li');f.forEach(t=>{const s=document.createElement('span');s.textContent=t;li.append(s)});return li}))};

/* Reloj y saludo */
function reloj(){const d=new Date(),h=d.getHours();
  $('hora').textContent=d.toLocaleTimeString('es-ES');
  $('fecha').textContent=d.toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'});
  $('momento').textContent=h<6?'Buenas noches':h<14?'Buenos días':h<21?'Buenas tardes':'Buenas noches';}
$('nombre').textContent=leer('silver-nombre')||'Jorge';
$('nombre').oninput=e=>guardar('silver-nombre',e.target.textContent.trim());
reloj();setInterval(reloj,1000);

/* Chat */
function mensaje(texto,yo,url){const d=document.createElement('div');d.className='msg'+(yo?' yo':'');d.textContent=texto;
  if(url){const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener';a.textContent=' Abrir resultados';d.append(a)}
  $('log').append(d);$('log').scrollTop=1e9}
async function enviar(t){mensaje(t,true);$('core').classList.add('on');const r=await responder(t);
  setTimeout(()=>{$('core').classList.remove('on');mensaje(r.texto,false,r.url);Voz.decir(r.texto)},500)}
$('form').onsubmit=e=>{e.preventDefault();const t=$('texto').value.trim();if(t){$('texto').value='';enviar(t)}};
$('voz').onclick=e=>{Voz.activa=!Voz.activa;e.target.setAttribute('aria-pressed',Voz.activa);
  if(!window.speechSynthesis)mensaje('Este navegador no permite respuestas por voz.');else if(Voz.activa)Voz.decir('Voz activada');else speechSynthesis.cancel()};
$('mic').onclick=()=>{const fallo=()=>mensaje('No puedo usar el micrófono aquí. Puedes escribirme o usar el dictado del teclado.');
  if(!Rec)return fallo();
  try{const r=new Rec();r.lang='es-ES';r.onresult=e=>enviar(e.results[0][0].transcript);r.onerror=e=>e.error==='no-speech'?mensaje('No te he oído. Inténtalo otra vez.'):fallo();r.onend=()=>$('mic').textContent='Hablar';r.start();$('mic').textContent='Escuchando…'}catch(e){fallo()}};

/* Estado y módulos */
function estado(){pon('estado',[['Conexión',navigator.onLine?'En línea':'Sin conexión'],['Voz de respuesta',window.speechSynthesis?'Disponible':'No disponible'],['Reconocimiento de voz',Rec?'Depende del permiso':'No disponible'],['Pantalla',innerWidth+' × '+innerHeight],['IA conversacional','Simulada']])}
estado();['online','offline','resize'].forEach(ev=>addEventListener(ev,estado));
pon('mods',[['Gmail','Pendiente'],['Calendario','Pendiente'],['Recordatorios','Pendiente'],['Apps externas','Pendiente'],['Búsqueda web','Enlace básico'],['Instalación como app','Preparada']]);

/* Navegación */
document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>document.querySelectorAll('[data-v]').forEach(x=>{x.setAttribute('aria-pressed',x===b);$(x.dataset.v).hidden=x!==b}));
mensaje('SILVER en línea. Escribe «ayuda» para empezar.');

$('btnIdea').onclick=()=>$('idea').textContent=idea();
let aviso;addEventListener('beforeinstallprompt',e=>{e.preventDefault();aviso=e;$('instalar').hidden=false});
$('instalar').onclick=async()=>{aviso.prompt();await aviso.userChoice;$('instalar').hidden=true};
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js');
