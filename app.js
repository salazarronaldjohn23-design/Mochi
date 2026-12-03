const micBtn = document.getElementById("micBtn");
const micText = document.getElementById("micText");
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

if (!SR) {
  micText.textContent = "Mic not supported here.";
} else {
  const rec = new SR();
  rec.lang = "en-US";
  micBtn.onclick = () => {
    try { rec.start(); micText.textContent = "Listening..."; } catch (e) {}
  };
  rec.onresult = (e) => {
    micText.textContent = e.results[0][0].transcript;
  };
  rec.onerror = (e) => {
    micText.textContent = "Mic error: " + e.error;
  };
}
