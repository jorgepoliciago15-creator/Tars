/* Ideas */
const ideas=['Sal a hacer una sesión de spotting y elige las tres mejores fotos.','Diseña en Photopea un emblema nuevo para SILVER.','Aprende un atajo de teclado y úsalo hoy.','Da un paseo de 20 minutos por una calle que no conozcas.','Programa en CodePen un botón con brillo azul.','Escribe a alguien con quien hace tiempo que no hablas.','Ordena 15 fotos de tu galería.','Busca una noticia científica y explícala en tres frases.'];
let ultima;
function idea(){let i;do{i=ideas[Math.floor(Math.random()*ideas.length)]}while(i===ultima);return ultima=i}


/* Cerebro: sustituir esta función cuando haya IA */
function responderLocal(t){
  const n=t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const b=t.match(/^\s*busca(?:r|me)?\s+(.+)/i);
  if(b)return{texto:'Te dejo la búsqueda preparada.',url:'https://duckduckgo.com/?q='+encodeURIComponent(b[1])};
  const reglas=[
    [/ayuda|que puedes/,'Prueba con: hora, fecha, idea, estado o «busca» seguido de lo que quieras.'],
    [/\bhola\b|buenas|buenos/,'Hola, '+$('nombre').textContent+'. ¿Qué necesitas?'],
    [/\bhora\b/,'Son las '+new Date().toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'})+'.'],
    [/fecha|que dia/,'Hoy es '+$('fecha').textContent+'.'],
    [/idea|aburr/,idea],
    [/estado/,navigator.onLine?'Interfaz operativa y con conexión.':'Interfaz operativa, sin conexión.'],
    [/gmail|correo|calendario|recuerd|recordatorio/,'Ese módulo aún no está conectado, así que no puedo hacerlo todavía.'],
    [/quien eres|como te llamas/,'Soy SILVER. De momento respondo con reglas sencillas, todavía sin IA real.'],
    [/gracias/,'A ti.']];
  const r=reglas.find(([re])=>re.test(n));
  return{texto:r?(typeof r[1]==='function'?r[1]():r[1]):'Eso aún no sé responderlo. Escribe «ayuda» para ver lo que entiendo.'};
}


async function responder(t){
  if(!CONFIG.iaUrl||/^\s*busca/i.test(t))return responderLocal(t);
  try{const r=await fetch(CONFIG.iaUrl,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mensaje:t})});
    if(!r.ok)throw 0;return{texto:(await r.json()).respuesta}}
  catch(e){return{texto:'No he podido contactar con la IA. Inténtalo otra vez.'}}
}
