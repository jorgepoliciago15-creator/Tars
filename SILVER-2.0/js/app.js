(() => {
  const $ = id => document.getElementById(id);
  const history = [];
  const savedName = localStorage.getItem("silver-name");
  if (savedName) $("userName").textContent = savedName;
  $("userName").addEventListener("input", () => localStorage.setItem("silver-name", $("userName").textContent.trim()));
  function tick() {
    const now = new Date();
    $("clock").textContent = now.toLocaleTimeString("es-ES");
    $("dateLine").textContent = now.toLocaleDateString("es-ES", {weekday:"long", day:"numeric", month:"long", year:"numeric"});
    const h = now.getHours();
    $("greeting").textContent = h < 6 || h >= 21 ? "BUENAS NOCHES" : h < 14 ? "BUENOS DÍAS" : "BUENAS TARDES";
  }
  tick(); setInterval(tick, 1000);
  function addMessage(text, who) {
    const box = document.createElement("div");
    box.className = "message " + who;
    const label = document.createElement("span"); label.className = "speaker"; label.textContent = who === "user" ? "TÚ" : "SILVER";
    const p = document.createElement("p"); p.textContent = text;
    box.append(label, p); $("messages").append(box); $("messages").scrollTop = $("messages").scrollHeight;
  }
  async function send(text) {
    if (!text.trim()) return;
    addMessage(text, "user");
    history.push({role:"user", content:text});
    $("systemLabel").textContent = "PROCESANDO";
    $("aiState").textContent = (window.SILVER_CONFIG.apiUrl ? "Conectando…" : "Sin configurar");
    const result = await window.SilverBrain.reply(text, history);
    addMessage(result.text, "silver");
    history.push({role:"assistant", content:result.text});
    $("systemLabel").textContent = result.mode === "ia" ? "IA CONECTADA" : "EN ESPERA";
    $("aiState").textContent = result.mode === "ia" ? "Conectada" : result.mode === "error" ? "Error de conexión" : "Modo básico";
    window.SilverVoice.speak(result.text);
  }
  $("chatForm").addEventListener("submit", e => {e.preventDefault(); const text = $("messageInput").value.trim(); $("messageInput").value = ""; send(text);});
  $("voiceBtn").addEventListener("click", () => {
    const active = window.SilverVoice.toggle();
    $("voiceBtn").setAttribute("aria-pressed", String(active));
    $("voiceBtn").textContent = active ? "🔊 Voz activada" : "🔊 Voz desactivada";
    if (active) window.SilverVoice.speak("Respuesta por voz activada.");
  });
  $("micBtn").addEventListener("click", () => {
    $("micBtn").textContent = "Escuchando…";
    window.SilverVoice.listen(text => { $("micBtn").textContent = "🎙 Hablar"; send(text); },
      error => { $("micBtn").textContent = "🎙 Hablar"; addMessage(error, "silver"); });
    setTimeout(() => { if ($("micBtn").textContent === "Escuchando…") $("micBtn").textContent = "🎙 Hablar"; }, 8000);
  });
  $("clearBtn").addEventListener("click", () => {$("messages").replaceChildren(); history.length = 0; addMessage("Conversación limpiada.", "silver");});
  $("timeBtn").addEventListener("click", () => send("¿Qué hora es?"));
  $("ideaBtn").addEventListener("click", () => send("Dame una idea."));
  $("searchBtn").addEventListener("click", () => {const q = prompt("¿Qué quieres buscar?"); if(q && q.trim()) window.open("https://duckduckgo.com/?q="+encodeURIComponent(q.trim()), "_blank", "noopener");});
  $("connectionState").textContent = navigator.onLine ? "En línea" : "Sin conexión";
  $("voiceState").textContent = window.SilverVoice.supported ? "Disponible" : "No disponible";
  $("aiState").textContent = window.SILVER_CONFIG.apiUrl ? "Servidor configurado" : "Sin configurar";
  window.addEventListener("online", () => $("connectionState").textContent = "En línea");
  window.addEventListener("offline", () => $("connectionState").textContent = "Sin conexión");
  document.querySelectorAll("[data-view]").forEach(button => button.addEventListener("click", () => {
    document.querySelectorAll("[data-view]").forEach(b => b.classList.toggle("active", b === button));
    document.querySelectorAll(".view").forEach(v => v.hidden = v.id !== button.dataset.view);
  }));
  let installPrompt;
  window.addEventListener("beforeinstallprompt", event => {event.preventDefault(); installPrompt = event; $("installBtn").hidden = false;});
  $("installBtn").addEventListener("click", async () => {if (!installPrompt) return; installPrompt.prompt(); await installPrompt.userChoice; installPrompt = null; $("installBtn").hidden = true;});
  if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(console.warn);
})();
