window.SilverVoice = (() => {
  let enabled = false;
  const supported = "speechSynthesis" in window;
  function speak(text) {
    if (!enabled || !supported) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "es-ES";
    utterance.rate = 1;
    window.speechSynthesis.speak(utterance);
  }
  function toggle() {
    enabled = !enabled;
    if (!enabled && supported) window.speechSynthesis.cancel();
    return enabled;
  }
  function listen(onText, onError) {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) { onError("Este navegador no admite reconocimiento de voz. Puedes usar el dictado del teclado."); return null; }
    const recognition = new Recognition();
    recognition.lang = "es-ES";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = event => onText(event.results[0][0].transcript);
    recognition.onerror = event => onError(event.error === "no-speech" ? "No he oído nada. Inténtalo otra vez." : "No se ha podido usar el micrófono: " + event.error);
    recognition.start();
    return recognition;
  }
  return { speak, toggle, listen, get supported(){ return supported; } };
})();
