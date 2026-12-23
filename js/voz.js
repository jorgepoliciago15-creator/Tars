/* Voz */
const Rec=window.SpeechRecognition||window.webkitSpeechRecognition;
const Voz={activa:false,
  decir(t){if(!this.activa||!window.speechSynthesis)return;speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(t);u.lang='es-ES';
    u.onstart=()=>$('core').classList.add('on');u.onend=u.onerror=()=>$('core').classList.remove('on');
    speechSynthesis.speak(u)}};

