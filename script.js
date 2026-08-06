/* =============================================================
   CR Jr Database — script.js
   Todo o conteúdo é carregado a partir de data/player.json.
   Para atualizar o site, edita apenas esse ficheiro — nunca
   escrevas dados diretamente no HTML.
   ============================================================= */

"use strict";

const DATA_URL = "data/player.json";

const FLAGS = {
  "Portugal": "assets/flags/flag-pt.svg",
  "Estados Unidos": "assets/flags/flag-us.svg",
};

/* ---------------------------------------------------------------
   UTILITÁRIOS
--------------------------------------------------------------- */
function formatDatePT(isoDate) {
  const d = new Date(isoDate + "T00:00:00");
  return d.toLocaleDateString("pt-PT", { day: "2-digit", month: "long", year: "numeric" });
}

function calcAge(isoBirth) {
  const birth = new Date(isoBirth + "T00:00:00");
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--;
  return age;
}

function euros(valorEmMilhoes) {
  return valorEmMilhoes.toLocaleString("pt-PT", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " M€";
}

function flagTag(country) {
  const src = FLAGS[country];
  return src ? `<img src="${src}" alt="Bandeira: ${country}" width="20" height="14">` : "";
}

/* ---------------------------------------------------------------
   CARREGAMENTO DE DADOS
--------------------------------------------------------------- */
async function loadPlayerData() {
  const response = await fetch(DATA_URL);
  if (!response.ok) throw new Error(`Falha ao carregar ${DATA_URL}: HTTP ${response.status}`);
  return response.json();
}

/* ---------------------------------------------------------------
   HERO
--------------------------------------------------------------- */
function renderHero(data) {
  const p = data.profile;
  document.getElementById("heroPhoto").src = p.photo;
  document.getElementById("heroShirt").textContent = p.shirtNumber;
  document.getElementById("heroName").innerHTML = p.displayName.replace(/\s(\S+)$/, " <span>$1</span>");
  document.getElementById("heroPosition").textContent = p.mainPosition;
  document.getElementById("factClube").textContent = p.currentClub;
  document.getElementById("factSelecao").textContent = p.nationalTeam;
  document.getElementById("factIdade").textContent = calcAge(p.birthDate) + " anos";
  document.getElementById("factNacionalidade").innerHTML = p.nationalities.map(flagTag).join(" ") + " " + p.nationalities.join(" / ");
  document.getElementById("factValor").textContent = euros(p.marketValue);
  document.getElementById("factUpdate").textContent = formatDatePT(data.meta.lastUpdate);
  document.getElementById("footerUpdate").textContent = "Última atualização: " + formatDatePT(data.meta.lastUpdate);
  document.getElementById("footerYear").textContent = new Date().getFullYear();
}

/* ---------------------------------------------------------------
   PERFIL
--------------------------------------------------------------- */
function defRow(term, desc) {
  return `<div><dt>${term}</dt><dd>${desc}</dd></div>`;
}

function renderProfile(data) {
  const p = data.profile;

  document.getElementById("personalData").innerHTML = [
    defRow("Nome completo", p.fullName),
    defRow("Data de nascimento", formatDatePT(p.birthDate)),
    defRow("Local de nascimento", p.birthPlace),
    defRow("Nacionalidades", p.nationalities.map((n) => flagTag(n) + " " + n).join(" &nbsp; ")),
    defRow("Altura", p.height),
    defRow("Peso", p.weight),
    defRow("Pé preferencial", p.preferredFoot),
  ].join("");

  document.getElementById("sportingData").innerHTML = [
    defRow("Posição principal", p.mainPosition),
    defRow("Posições secundárias", p.secondaryPositions.join(", ")),
    defRow("Clube atual", p.currentClub),
    defRow("No clube desde", p.clubSince),
    defRow("Seleção", p.nationalTeam),
  ].join("");

  document.getElementById("familyNote").textContent = p.familyNote;
  document.getElementById("familyData").innerHTML = p.family
    .map((f) => defRow(f.relation, f.name))
    .join("");
}

/* ---------------------------------------------------------------
   CARREIRA
--------------------------------------------------------------- */
function renderTimeline(data) {
  document.getElementById("timeline").innerHTML = data.transfers.map((item) => `
    <li class="timeline__item">
      <span class="timeline__period">${item.period}</span>
      <h3 class="timeline__title">${item.club}</h3>
      <p class="timeline__desc">${item.desc}</p>
    </li>
  `).join("");
}

/* ---------------------------------------------------------------
   ESTATÍSTICAS
--------------------------------------------------------------- */
const STATS_COLUMNS = [
  { key: "season", label: "Época" },
  { key: "team", label: "Equipa" },
  { key: "played", label: "Jogos" },
  { key: "started", label: "Titular" },
  { key: "substitute", label: "Suplente utiliz." },
  { key: "minutes", label: "Minutos" },
  { key: "goals", label: "Golos" },
  { key: "assists", label: "Assistências" },
  { key: "yellow", label: "Amarelos" },
  { key: "red", label: "Vermelhos" },
];

function buildStatsTable(rows, includeTotals = true) {
  const thead = `<thead><tr>${STATS_COLUMNS.map((c) => `<th>${c.label}</th>`).join("")}</tr></thead>`;
  const tbody = `<tbody>${rows.map((r) => `<tr>${STATS_COLUMNS.map((c) => `<td>${r[c.key]}</td>`).join("")}</tr>`).join("")}</tbody>`;

  let tfoot = "";
  if (includeTotals) {
    const sum = (key) => rows.reduce((acc, r) => acc + (typeof r[key] === "number" ? r[key] : 0), 0);
    const totals = {
      season: "Total", team: "—",
      played: sum("played"), started: sum("started"), substitute: sum("substitute"),
      minutes: sum("minutes"), goals: sum("goals"), assists: "-",
      yellow: sum("yellow"), red: sum("red"),
    };
    tfoot = `<tfoot><tr>${STATS_COLUMNS.map((c) => `<td>${totals[c.key]}</td>`).join("")}</tr></tfoot>`;
  }
  return thead + tbody + tfoot;
}

function renderStatsTables(data) {
  document.getElementById("statsClubes").innerHTML = buildStatsTable(data.statsClubs);
  document.getElementById("statsSelecoes").innerHTML = buildStatsTable(data.statsNational);

  const combined = {};
  [...data.statsClubs, ...data.statsNational].forEach((r) => {
    if (!combined[r.season]) {
      combined[r.season] = { season: r.season, team: "Clube + Seleção", played: 0, started: 0, substitute: 0, minutes: 0, goals: 0, assists: "-", yellow: 0, red: 0 };
    }
    combined[r.season].played += r.played;
    combined[r.season].started += r.started;
    combined[r.season].substitute += r.substitute;
    combined[r.season].minutes += r.minutes;
    combined[r.season].goals += r.goals;
    combined[r.season].yellow += r.yellow;
    combined[r.season].red += r.red;
  });
  document.getElementById("statsTotais").innerHTML = buildStatsTable(Object.values(combined));
}

function setupStatsTabs() {
  const tabs = document.querySelectorAll("#statsTabs .tab");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.remove("is-active"));
      tab.classList.add("is-active");
      document.querySelectorAll(".stats-table").forEach((table) => table.classList.add("is-hidden"));
      document.getElementById(tab.dataset.target).classList.remove("is-hidden");
    });
  });
}

/* ---------------------------------------------------------------
   PALMARÉS
--------------------------------------------------------------- */
function renderHonours(data) {
  document.getElementById("titulosColetivos").innerHTML = data.honours.collective.map((t) => `<li>${t}</li>`).join("");
  document.getElementById("titulosIndividuais").innerHTML = data.honours.individual.map((t) => `<li>${t}</li>`).join("");
}

/* ---------------------------------------------------------------
   VALOR DE MERCADO
--------------------------------------------------------------- */
function renderMarket(data) {
  const market = data.marketValue;
  document.getElementById("marketValue").textContent = euros(market.current);
  document.getElementById("marketDate").textContent = "Atualizado em " + formatDatePT(market.updated);
  document.getElementById("marketNote").innerHTML = `Nota: este valor é uma <strong>estimativa</strong>. ${market.note}`;

  document.getElementById("marketHistory").innerHTML = `
    <thead><tr><th>Data</th><th>Valor</th></tr></thead>
    <tbody>${market.history.map((h) => `<tr><td>${formatDatePT(h.date)}</td><td>${euros(h.value)}</td></tr>`).join("")}</tbody>
  `;

  const svg = document.getElementById("marketChart");
  const values = market.history.map((h) => h.value);
  const max = Math.max(...values) * 1.15;
  const min = 0;
  const w = 600, h = 260, padX = 40, padY = 20;
  const stepX = (w - padX * 2) / (values.length - 1);

  const points = values.map((v, i) => {
    const x = padX + i * stepX;
    const y = h - padY - ((v - min) / (max - min)) * (h - padY * 2);
    return [x, y];
  });

  const pathD = points.map((pt, i) => (i === 0 ? `M${pt[0]},${pt[1]}` : `L${pt[0]},${pt[1]}`)).join(" ");
  const areaD = pathD + ` L${points[points.length - 1][0]},${h - padY} L${points[0][0]},${h - padY} Z`;

  const gridLines = Array.from({ length: 4 }, (_, i) => {
    const y = padY + (i * (h - padY * 2)) / 3;
    return `<line x1="${padX}" y1="${y}" x2="${w - padX}" y2="${y}" stroke="#223262" stroke-width="1" />`;
  }).join("");

  const dots = points.map((pt, i) => `
    <circle cx="${pt[0]}" cy="${pt[1]}" r="4" fill="#3b7bf6" stroke="#080e22" stroke-width="2">
      <title>${formatDatePT(market.history[i].date)} — ${euros(values[i])}</title>
    </circle>
  `).join("");

  svg.innerHTML = `
    <defs>
      <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#3b7bf6" stop-opacity="0.35" />
        <stop offset="100%" stop-color="#3b7bf6" stop-opacity="0" />
      </linearGradient>
    </defs>
    ${gridLines}
    <path d="${areaD}" fill="url(#areaFill)" />
    <path d="${pathD}" fill="none" stroke="#7ea8ff" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />
    ${dots}
  `;
}

/* ---------------------------------------------------------------
   NOTÍCIAS
--------------------------------------------------------------- */
function renderNews(data) {
  document.getElementById("newsGrid").innerHTML = data.news.map((n) => `
    <article class="news-card">
      <img src="${n.image}" alt="${n.title}" loading="lazy" width="480" height="300">
      <div class="news-card__body">
        <span class="news-card__date">${formatDatePT(n.date)}</span>
        <h3 class="news-card__title">${n.title}</h3>
        <p class="news-card__desc">${n.desc}</p>
        <a class="news-card__link" href="${n.link}">Ler mais →</a>
      </div>
    </article>
  `).join("");
}

/* ---------------------------------------------------------------
   GALERIA
--------------------------------------------------------------- */
function renderGallery(data) {
  document.getElementById("gallery").innerHTML = data.gallery.map((src, i) => `
    <div class="gallery__item">
      <img src="${src}" alt="Fotografia ${i + 1} da galeria" loading="lazy" width="400" height="400">
    </div>
  `).join("");
}

/* ---------------------------------------------------------------
   NAVEGAÇÃO RESPONSIVA
--------------------------------------------------------------- */
function setupNav() {
  const toggle = document.getElementById("navToggle");
  const links = document.getElementById("navLinks");

  toggle.addEventListener("click", () => {
    const isOpen = links.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  links.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      links.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

/* ---------------------------------------------------------------
   BOTÃO VOLTAR AO TOPO
--------------------------------------------------------------- */
function setupToTop() {
  const btn = document.getElementById("toTop");
  window.addEventListener("scroll", () => {
    btn.classList.toggle("is-visible", window.scrollY > 600);
  });
  btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
}

/* ---------------------------------------------------------------
   ANIMAÇÕES AO FAZER SCROLL
--------------------------------------------------------------- */
function setupScrollReveal() {
  const items = document.querySelectorAll(".reveal");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  items.forEach((item) => observer.observe(item));
}

/* ---------------------------------------------------------------
   INICIALIZAÇÃO
--------------------------------------------------------------- */
async function init() {
  setupNav();
  setupToTop();

  try {
    const data = await loadPlayerData();

    renderHero(data);
    renderProfile(data);
    renderTimeline(data);
    renderStatsTables(data);
    setupStatsTabs();
    renderHonours(data);
    renderMarket(data);
    renderNews(data);
    renderGallery(data);

    setupScrollReveal();
  } catch (err) {
    // Mostra um aviso claro em vez de deixar a página com secções vazias.
    console.error("[CR Jr Database] Erro ao carregar os dados do jogador:", err);
    document.getElementById("dataError").classList.remove("is-hidden");
  }
}

document.addEventListener("DOMContentLoaded", init);
