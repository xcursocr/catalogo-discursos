/* =========================================================
   CONFIGURACIÓN
   ========================================================= */
const CONFIG = {
  password: "catalogo2025",          // ← Cambia aquí la contraseña
  sessionKey: "catalogo_discursos_ok",
  speechesPath: "discursos"          // carpeta donde viven los .html
};

/* =========================================================
   REFERENCIAS DOM
   ========================================================= */
const $ = (id) => document.getElementById(id);

const loginScreen   = $("loginScreen");
const catalogScreen = $("catalogScreen");
const speechScreen  = $("speechScreen");

const passwordInput = $("passwordInput");
const loginBtn      = $("loginBtn");
const loginError    = $("loginError");
const logoutBtn     = $("logoutBtn");

const searchInput = $("searchInput");
const catalogList = $("catalogList");
const countLabel  = $("countLabel");

const backBtn      = $("backBtn");
const printBtn     = $("printBtn");
const speechTitle  = $("speechTitle");
const speechContent = $("speechContent");

/* =========================================================
   ESTADO
   ========================================================= */
const state = {
  filter: "",
  currentNumber: null,
  cache: new Map()   // number → html (para no pedir dos veces el mismo archivo)
};

/* =========================================================
   UTILIDADES
   ========================================================= */
function escapeHtml(text){
  return String(text)
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;")
    .replaceAll('"',"&quot;");
}

function isUnavailable(title){
  return /^\(No está disponible\)$/i.test(title.trim());
}

function getSpeeches(){
  return (window.CATALOG || []).map((title, i) => ({
    number: i + 1,
    title,
    unavailable: isUnavailable(title)
  }));
}

/* =========================================================
   LOGIN
   ========================================================= */
function showLogin(){
  loginScreen.style.display = "flex";
  catalogScreen.style.display = "none";
  speechScreen.style.display = "none";
}

function showCatalog(){
  loginScreen.style.display = "none";
  catalogScreen.style.display = "block";
  speechScreen.style.display = "none";
  state.filter = "";
  searchInput.value = "";
  renderCatalog();
  window.scrollTo({ top: 0 });
}

function tryLogin(){
  const value = passwordInput.value.trim();
  if (value === CONFIG.password){
    sessionStorage.setItem(CONFIG.sessionKey, "ok");
    loginError.style.display = "none";
    showCatalog();
  } else {
    loginError.style.display = "block";
    passwordInput.select();
  }
}

loginBtn.addEventListener("click", tryLogin);
passwordInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") tryLogin();
});

logoutBtn.addEventListener("click", () => {
  sessionStorage.removeItem(CONFIG.sessionKey);
  passwordInput.value = "";
  loginError.style.display = "none";
  showLogin();
});

/* =========================================================
   CATÁLOGO
   ========================================================= */
function renderCatalog(){
  const all = getSpeeches();
  const q = state.filter.toLowerCase().trim();

  const items = all.filter(({ number, title }) => {
    if (!q) return true;
    return `#${number} ${title}`.toLowerCase().includes(q);
  });

  countLabel.textContent = `${items.length} discurso(s) encontrado(s)`;

  if (!items.length){
    catalogList.innerHTML =
      '<div class="empty-state">No se encontraron discursos con esa búsqueda.</div>';
    return;
  }

  catalogList.innerHTML = items.map(({ number, title, unavailable }) => `
    <button class="speech-item ${unavailable ? "unavailable" : ""}"
            data-number="${number}" type="button">
      <span class="num">#${number}</span>
      <span class="speech-title">${escapeHtml(title)}</span>
    </button>
  `).join("");

  catalogList.querySelectorAll(".speech-item").forEach((btn) => {
    btn.addEventListener("click", () => openSpeech(btn.dataset.number));
  });
}

searchInput.addEventListener("input", (e) => {
  state.filter = e.target.value;
  renderCatalog();
});

/* =========================================================
   VISOR DE DISCURSO
   ========================================================= */
async function openSpeech(numberStr){
  const number = Number(numberStr);
  const entry = getSpeeches()[number - 1];
  if (!entry) return;

  state.currentNumber = number;
  speechTitle.textContent = `#${number} · ${entry.title}`;

  catalogScreen.style.display = "none";
  speechScreen.style.display = "block";
  window.scrollTo({ top: 0, behavior: "smooth" });

  // Placeholder mientras carga
  speechContent.innerHTML =
    '<div class="loading-msg">Cargando discurso…</div>';

  if (entry.unavailable){
    speechContent.innerHTML = `
      <div class="placeholder-note">
        <strong>Este discurso no está disponible.</strong><br><br>
        El título original indica que el contenido no se encuentra disponible
        en la fuente utilizada para este catálogo.
      </div>`;
    return;
  }

  // Caché
  if (state.cache.has(number)){
    speechContent.innerHTML = state.cache.get(number);
    return;
  }

  // Cargar el fragmento
  try {
    const url = `${CONFIG.speechesPath}/${number}.html`;
    const res = await fetch(url, { cache: "no-cache" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const html = await res.text();
    state.cache.set(number, html);
    speechContent.innerHTML = html;
  } catch (err){
    speechContent.innerHTML = buildMissingMessage(number, err);
  }
}

function buildMissingMessage(number, err){
  const isFileProtocol = location.protocol === "file:";

  if (isFileProtocol){
    return `
      <div class="placeholder-note">
        <strong>No se pudo cargar el discurso #${number}.</strong><br><br>
        Estás abriendo el catálogo directamente como archivo
        (<code>file://</code>). El navegador bloquea la carga de archivos
        locales por seguridad.<br><br>
        <strong>Cómo probarlo localmente:</strong> abre una terminal en la
        carpeta del proyecto y ejecuta:<br>
        <code>python3 -m http.server 8000</code><br>
        y luego visita <code>http://localhost:8000</code>.
      </div>`;
  }

  return `
    <div class="placeholder-note">
      <strong>Este discurso aún no tiene contenido.</strong><br><br>
      No se encontró el archivo <code>${CONFIG.speechesPath}/${number}.html</code>.
      Para añadirlo, copia <code>discursos/_plantilla.html</code>,
      renómbralo a <code>${number}.html</code> y completa el contenido.
      <br><br>
      <small>Detalle técnico: ${escapeHtml(err.message)}</small>
    </div>`;
}

backBtn.addEventListener("click", () => {
  speechScreen.style.display = "none";
  catalogScreen.style.display = "block";
  renderCatalog();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

printBtn.addEventListener("click", () => window.print());

/* =========================================================
   ARRANQUE
   ========================================================= */
(function init(){
  if (sessionStorage.getItem(CONFIG.sessionKey) === "ok"){
    showCatalog();
  } else {
    showLogin();
  }
})();