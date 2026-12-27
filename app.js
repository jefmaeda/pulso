const stations = {
  calm: [
    { id: "lofi", title: "Lofi para focar", subtitle: "beats suaves · sem vocal", category: "Foco", icon: "☁", type: "rádio ao vivo", video: "jfKfPfyJRdk", tag: "PULSO · CALMA", art: "um respiro<br>entre tarefas" },
    { id: "classical", title: "Clássica para estudar", subtitle: "piano e orquestra · instrumental", category: "Clássica", icon: "♫", type: "seleção instrumental", video: null, search: "classical music for studying instrumental", tag: "PULSO · CLÁSSICA", art: "espaço para<br>pensar melhor" },
    { id: "rain", title: "Chuva & concentração", subtitle: "lofi, chuva e uma janela acesa", category: "Foco", icon: "☂", type: "seleção instrumental", video: "jfKfPfyJRdk", tag: "PULSO · FOCO", art: "deixe o mundo<br>um pouco distante" },
    { id: "meditation", title: "Pausa tranquila", subtitle: "sons suaves · desacelerar", category: "Meditação", icon: "◌", type: "seleção instrumental", video: null, search: "calm meditation instrumental music no vocals", tag: "PULSO · PAUSA", art: "um minuto<br>só seu" }
  ],
  energy: [
    { id: "synthwave", title: "Synthwave para despertar", subtitle: "sintetizadores · sem vocal", category: "Synthwave", icon: "✳", type: "rádio ao vivo", video: "4xDzrJKXOOY", tag: "PULSO · ATIVAR", art: "acenda as luzes<br>por dentro" },
    { id: "electronic", title: "Eletrônica instrumental", subtitle: "batida firme · sem letra", category: "Eletrônica", icon: "ϟ", type: "seleção instrumental", video: "4xDzrJKXOOY", tag: "PULSO · ENERGIA", art: "um pouco mais<br>de movimento" },
    { id: "drum", title: "Ritmo acelerado", subtitle: "drum & bass · instrumental", category: "Drum & bass", icon: "⌁", type: "seleção instrumental", video: null, search: "instrumental drum and bass mix no vocals", tag: "PULSO · RITMO", art: "encontre o<br>próximo impulso" },
    { id: "game", title: "Energia de jogo", subtitle: "trilha épica · foco ativo", category: "Trilhas", icon: "◇", type: "seleção instrumental", video: null, search: "epic instrumental gaming music no vocals", tag: "PULSO · MISSÃO", art: "mais presença<br>no agora" }
  ]
};

const categories = { calm: ["Tudo", "Foco", "Clássica", "Meditação"], energy: ["Tudo", "Synthwave", "Eletrônica", "Drum & bass", "Trilhas"] };
let mode = "calm";
let selectedCategory = "Tudo";
let currentStation = stations.calm[0];
let isPlaying = false;
let player = null;
let apiReady = false;
const $ = (selector) => document.querySelector(selector);

function updatePlayerStatus(text) { $("#player-status").textContent = text; }
function ytUrl(station) {
  if (station.video) return `https://www.youtube.com/watch?v=${station.video}`;
  const query = encodeURIComponent(station.search || station.title);
  return `https://www.youtube.com/results?search_query=${query}`;
}
function setMode(next) {
  mode = next;
  selectedCategory = "Tudo";
  document.body.dataset.mode = mode;
  document.querySelectorAll("[data-mode-button]").forEach((button) => {
    const active = button.dataset.modeButton === mode;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  $("#section-kicker").textContent = mode === "calm" ? "no seu tempo" : "energia com intenção";
  $("#section-title").textContent = mode === "calm" ? "Escolha uma atmosfera" : "Escolha como despertar";
  render();
  selectStation(stations[mode][0], false);
}
function render() {
  const list = stations[mode].filter((station) => selectedCategory === "Tudo" || station.category === selectedCategory);
  $("#category-row").innerHTML = categories[mode].map((category) => `<button class="category-button ${category === selectedCategory ? "is-selected" : ""}" data-category="${category}" aria-pressed="${category === selectedCategory}">${category}</button>`).join("");
  $("#track-count").textContent = `${list.length} ${list.length === 1 ? "caminho" : "caminhos"}`;
  $("#station-list").innerHTML = list.map((station) => `<article class="station-card ${station.id === currentStation.id ? "is-current" : ""}" data-station="${station.id}" tabindex="0" role="button" aria-label="Selecionar ${station.title}">
    <div class="station-art" aria-hidden="true">${station.icon}</div><div class="station-info"><strong>${station.title}</strong><span>${station.subtitle}</span></div><button class="station-play" tabindex="-1" aria-hidden="true">▶</button></article>`).join("");
  $("#category-row").querySelectorAll("[data-category]").forEach((button) => button.addEventListener("click", () => { selectedCategory = button.dataset.category; render(); }));
  $("#station-list").querySelectorAll("[data-station]").forEach((card) => {
    const pick = () => selectStation(stations[mode].find((station) => station.id === card.dataset.station), true);
    card.addEventListener("click", pick);
    card.addEventListener("keydown", (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); pick(); } });
  });
}
function selectStation(station, play) {
  if (!station) return;
  currentStation = station;
  $("#track-title").textContent = station.title;
  $("#track-subtitle").textContent = station.subtitle;
  $("#track-type").textContent = station.type;
  $("#artwork-tag").textContent = station.tag;
  $("#artwork-title").innerHTML = station.art;
  $("#artwork").classList.toggle("energy-art", mode === "energy");
  $("#popout-button").onclick = () => window.open(ytUrl(station), "_blank", "noopener,noreferrer");
  $("#save-button").classList.toggle("is-saved", getSaved().includes(station.id));
  $("#save-button").textContent = getSaved().includes(station.id) ? "♥" : "♡";
  render();
  if (player && station.video) {
    if (play) { player.loadVideoById(station.video); isPlaying = true; updatePlayButton(); updatePlayerStatus("conectando ao YouTube"); }
    else { player.cueVideoById(station.video); isPlaying = false; updatePlayButton(); updatePlayerStatus("pronto para tocar"); }
  } else if (play) {
    window.open(ytUrl(station), "_blank", "noopener,noreferrer");
    isPlaying = false; updatePlayButton(); updatePlayerStatus("aberto no YouTube");
  } else {
    isPlaying = false; updatePlayButton(); updatePlayerStatus("pronto para tocar");
  }
}
function updatePlayButton() {
  $("#play-symbol").textContent = isPlaying ? "Ⅱ" : "▶";
  $("#play-button").setAttribute("aria-label", isPlaying ? "Pausar estação" : "Tocar estação");
  $("#play-button").title = isPlaying ? "Pausar" : "Tocar";
}
function togglePlay() {
  if (!currentStation.video) {
    window.open(ytUrl(currentStation), "_blank", "noopener,noreferrer");
    updatePlayerStatus("aberto no YouTube");
    return;
  }
  if (!apiReady || !player) {
    window.open(ytUrl(currentStation), "_blank", "noopener,noreferrer");
    updatePlayerStatus("abrindo no YouTube");
    return;
  }
  if (isPlaying) player.pauseVideo();
  else player.loadVideoById(currentStation.video);
}
function getSaved() {
  try { return JSON.parse(localStorage.getItem("pulso-saved") || "[]"); } catch { return []; }
}
document.querySelectorAll("[data-mode-button]").forEach((button) => button.addEventListener("click", () => setMode(button.dataset.modeButton)));
$("#play-button").addEventListener("click", togglePlay);
$("#next-button").addEventListener("click", () => {
  const list = stations[mode]; const next = (list.findIndex((station) => station.id === currentStation.id) + 1) % list.length;
  selectStation(list[next], true);
});
$("#previous-button").addEventListener("click", () => {
  const list = stations[mode]; const current = list.findIndex((station) => station.id === currentStation.id);
  selectStation(list[(current - 1 + list.length) % list.length], true);
});
$("#save-button").addEventListener("click", () => {
  const saved = getSaved(); const exists = saved.includes(currentStation.id);
  localStorage.setItem("pulso-saved", JSON.stringify(exists ? saved.filter((id) => id !== currentStation.id) : [...saved, currentStation.id]));
  $("#save-button").classList.toggle("is-saved", !exists);
  $("#save-button").textContent = exists ? "♡" : "♥";
});
$("#volume-control").addEventListener("input", (event) => {
  const volume = Number(event.target.value);
  $("#volume-value").textContent = `${volume}%`;
  if (player) player.setVolume(volume);
});
$("#help-button").addEventListener("click", () => $("#help-dialog").showModal());
$("#dialog-close").addEventListener("click", () => $("#help-dialog").close());
$("#dialog-ok").addEventListener("click", () => $("#help-dialog").close());
$("#help-dialog").addEventListener("click", (event) => { if (event.target === $("#help-dialog")) $("#help-dialog").close(); });

window.onYouTubeIframeAPIReady = () => {
  apiReady = true;
  player = new YT.Player("embed-wrap", {
    height: "200", width: "300", videoId: currentStation.video,
    playerVars: { playsinline: 1, controls: 1, rel: 0, origin: window.location.origin },
    events: {
      onReady: (event) => { event.target.setVolume(Number($("#volume-control").value)); },
      onStateChange: (event) => {
        if (event.data === YT.PlayerState.PLAYING) { isPlaying = true; updatePlayButton(); updatePlayerStatus("tocando no YouTube"); }
        if (event.data === YT.PlayerState.PAUSED || event.data === YT.PlayerState.ENDED) { isPlaying = false; updatePlayButton(); updatePlayerStatus(event.data === YT.PlayerState.ENDED ? "rádio encerrada" : "pausado"); }
      },
      onError: () => { isPlaying = false; updatePlayButton(); updatePlayerStatus("abra a estação no YouTube"); }
    }
  });
};
const ytScript = document.createElement("script");
ytScript.src = "https://www.youtube.com/iframe_api";
document.head.appendChild(ytScript);
document.addEventListener("keydown", (event) => {
  const tag = event.target?.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || event.target?.isContentEditable) return;
  if (event.key === "1") setMode("calm");
  if (event.key === "2") setMode("energy");
  if (event.code === "Space" && tag !== "BUTTON") { event.preventDefault(); togglePlay(); }
});
render();
selectStation(currentStation, false);
