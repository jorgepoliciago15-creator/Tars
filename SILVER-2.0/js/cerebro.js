(() => {
  const ideas = [
    "Haz una pequeña sesión de fotografía y selecciona tus tres favoritas.",
    "Diseña un emblema nuevo para SILVER.",
    "Aprende un atajo de teclado y úsalo hoy.",
    "Da un paseo y descubre una calle que no conozcas.",
    "Programa un pequeño efecto visual para la interfaz.",
    "Ordena algunas fotos de tu galería.",
    "Busca una noticia científica y resúmela en tres frases."
  ];
  let lastIdea = "";
  function localReply(text) {
    const clean = text.toLocaleLowerCase("es-ES").normalize("NFD").replace(/[\\u0300-\\u036f]/g, "");
    if (/\\b(hola|buenas|buenos dias|buenas tardes)\\b/.test(clean)) return "Hola. Estoy en línea. ¿En qué puedo ayudarte?";
    if (/\\b(hora|que hora)\\b/.test(clean)) return "Son las " + new Date().toLocaleTimeString("es-ES", {hour:"2-digit", minute:"2-digit"}) + ".";
    if (/\\b(fecha|que dia)\\b/.test(clean)) return "Hoy es " + new Date().toLocaleDateString("es-ES", {weekday:"long", day:"numeric", month:"long", year:"numeric"}) + ".";
    if (/\\b(idea|aburrido|aburrida)\\b/.test(clean)) {
      let next; do { next = ideas[Math.floor(Math.random()*ideas.length)]; } while (next === lastIdea);
      lastIdea = next; return next;
    }
    if (/\\b(estado|estas conectado)\\b/.test(clean)) return navigator.onLine ? "La interfaz está operativa y hay conexión a Internet." : "La interfaz está operativa, pero no hay conexión.";
    if (/\\b(quien eres|como te llamas)\\b/.test(clean)) return "Soy SILVER, un asistente personal. Mi conexión de IA todavía debe configurarse.";
    if (/\\b(busca|buscar)\\s+(.+)/.test(clean)) {
      const query = text.replace(/^\\s*busca(?:r|me)?\\s*/i, "");
      window.open("https://duckduckgo.com/?q=" + encodeURIComponent(query), "_blank", "noopener");
      return "He abierto una búsqueda en el navegador.";
    }
    return "Todavía no tengo conexión con el motor de IA. Puedo consultar la hora, la fecha, generar una idea o abrir una búsqueda.";
  }
  async function reply(text, history) {
    const endpoint = (window.SILVER_CONFIG && window.SILVER_CONFIG.apiUrl || "").trim();
    if (!endpoint) return { text: localReply(text), mode: "local" };
    try {
      const response = await fetch(endpoint.replace(/\\/$/, "") + "/api/chat", {
        method: "POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({message:text, history:(history || []).slice(-12)})
      });
      if (!response.ok) throw new Error("HTTP " + response.status);
      const data = await response.json();
      if (!data.reply) throw new Error("Respuesta vacía");
      return {text:data.reply, mode:"ia"};
    } catch (error) {
      console.error("SILVER API:", error);
      return {text:"No he podido conectar con el servidor de IA. Comprueba la URL y que el servidor esté activo.", mode:"error"};
    }
  }
  window.SilverBrain = { reply, localReply };
})();
