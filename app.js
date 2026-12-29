"use strict";

const STORAGE_KEY = "hod-konyom-favorites";
const PAGE_SIZE = 12;
const categories = [
  { id: "all", label: "Все дебюты" },
  { id: "gambits", label: "Гамбиты" },
  { id: "open", label: "1.e4 e5" },
  { id: "e4other", label: "Против 1.e4" },
  { id: "qgambit", label: "Ферзевый гамбит" },
  { id: "indian", label: "Индийские защиты" },
  { id: "london", label: "Лондон и системы" },
  { id: "flank", label: "Фланговые" },
  { id: "unusual", label: "Редкие и гамбиты" },
];
const categoryNames = Object.fromEntries(
  categories.map((category) => [category.id, category.label]),
);
const pieces = {
  K: "♔",
  Q: "♕",
  R: "♖",
  B: "♗",
  N: "♘",
  P: "♙",
  k: "♚",
  q: "♛",
  r: "♜",
  b: "♝",
  n: "♞",
  p: "♟",
};
const difficultyNames = { 1: "начальная", 2: "средняя", 3: "высокая" };
const pluralRules = new Intl.PluralRules("ru");
const $ = (selector) => document.querySelector(selector);

const state = {
  openings: [],
  category: "all",
  visible: PAGE_SIZE,
  favoritesOnly: false,
  favorites: loadFavorites(),
  active: null,
  ply: 0,
  flipped: false,
  returnFocus: null,
};

function plural(number, forms) {
  const form = pluralRules.select(number);
  return forms[form === "one" ? 0 : form === "few" ? 1 : 2];
}

function loadFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return new Set(Array.isArray(saved) ? saved : []);
  } catch {
    return new Set();
  }
}

function saveFavorites() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...state.favorites]));
  } catch {
    // The catalog still works when browser storage is unavailable.
  }
}

function escapeHtml(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character],
  );
}

function parsePosition(position) {
  return position
    .split(" ")[0]
    .split("/")
    .map((rank) => {
      const squares = [];
      for (const character of rank) {
        if (/^[1-8]$/.test(character)) {
          squares.push(...Array(Number(character)).fill(""));
        } else {
          squares.push(character);
        }
      }
      return squares;
    });
}

function renderBoard(position, options = {}) {
  const grid = parsePosition(position);
  const flipped = Boolean(options.flipped);
  const coordinates = Boolean(options.coordinates);
  const previous = options.previous ? parsePosition(options.previous) : null;
  let markup = "";

  for (let viewRow = 0; viewRow < 8; viewRow += 1) {
    for (let viewColumn = 0; viewColumn < 8; viewColumn += 1) {
      const row = flipped ? 7 - viewRow : viewRow;
      const column = flipped ? 7 - viewColumn : viewColumn;
      const rank = 8 - row;
      const file = String.fromCharCode(97 + column);
      const piece = grid[row][column];
      const shade = (row + column) % 2 === 0 ? "light" : "dark";
      const color = piece && piece === piece.toUpperCase() ? "white" : "black";
      const rankLabel =
        coordinates && viewColumn === 0
          ? `<span class="coord rank">${rank}</span>`
          : "";
      const fileLabel =
        coordinates && viewRow === 7
          ? `<span class="coord file">${file}</span>`
          : "";
      const pieceMarkup = piece
        ? `<span class="piece ${color}">${pieces[piece] || ""}</span>`
        : "";
      const lastMove =
        previous && previous[row][column] !== piece ? " is-last" : "";
      markup += `<span class="square ${shade}${lastMove}" data-square="${file}${rank}">${rankLabel}${fileLabel}${pieceMarkup}</span>`;
    }
  }
  return markup;
}

function formatMoves(moves, limit = moves.length) {
  return (
    moves
      .slice(0, limit)
      .map((move, index) =>
        index % 2 === 0 ? `${Math.floor(index / 2) + 1}.${move}` : move,
      )
      .join(" ") + (moves.length > limit ? " …" : "")
  );
}

function moveCountText(moves) {
  const count = Math.ceil(moves.length / 2);
  const label = `${count} ${plural(count, ["ход", "хода", "ходов"])}`;
  return moves.length % 2 ? `${label} · последний за белыми` : label;
}

function isGambit(opening) {
  return /гамбит|gambit/i.test(
    [opening.ru, opening.en, ...(opening.tags || [])].join(" "),
  );
}

function filteredOpenings() {
  const query = $("#search").value.trim().toLocaleLowerCase("ru");
  const side = $("#colorFilter").value;

  return state.openings.filter((opening) => {
    const allMoves = formatMoves(opening.moves);
    const searchable = [
      opening.ru,
      opening.en,
      opening.eco,
      opening.desc,
      ...(opening.tags || []),
      opening.moves.join(" "),
      allMoves,
    ]
      .join(" ")
      .toLocaleLowerCase("ru");

    const matchesCategory =
      state.category === "all" ||
      (state.category === "gambits"
        ? isGambit(opening)
        : opening.cat === state.category);

    return (
      matchesCategory &&
      (!query ||
        (query === "alien и martian"
          ? /alien|martian/i.test(searchable)
          : searchable.includes(query))) &&
      (!side || opening.color === side) &&
      (!state.favoritesOnly || state.favorites.has(opening.id))
    );
  });
}

function renderCategories() {
  $("#chips").innerHTML = categories
    .map((category) => {
      const selected = category.id === state.category;
      return `<button type="button" class="chip ${selected ? "active" : ""}" data-category="${category.id}" aria-pressed="${selected}">${escapeHtml(category.label)}</button>`;
    })
    .join("");
}

function renderCounts() {
  const favoriteCount = state.favorites.size;
  const favoriteWord = plural(favoriteCount, [
    "вариант",
    "варианта",
    "вариантов",
  ]);
  $("#favCount").textContent = favoriteCount;
  $("#favoritesNav").setAttribute(
    "aria-label",
    `Избранное: ${favoriteCount} ${favoriteWord}`,
  );
  $("#onlyFavorites").setAttribute("aria-pressed", String(state.favoritesOnly));
}

function renderCard(opening) {
  const favorite = state.favorites.has(opening.id);
  const level = difficultyNames[opening.diff] || "не указана";
  const side = opening.color === "White" ? "За белых" : "За чёрных";
  const finalPosition = opening.positions[opening.positions.length - 1];
  const favoriteLabel = favorite
    ? "Убрать из избранного"
    : "Добавить в избранное";

  return `
    <article class="card">
      <button type="button" class="card-open" data-id="${opening.id}" aria-label="Открыть дебют: ${escapeHtml(opening.ru)}">
        <span class="card-preview">
          <span class="mini-board" aria-hidden="true">${renderBoard(finalPosition, { previous: opening.positions[opening.positions.length - 2] })}</span>
        </span>
        <span class="card-body">
          <span class="card-meta"><span class="eco">${escapeHtml(opening.eco)}</span><span>${side}</span></span>
          <span class="card-title">${escapeHtml(opening.ru)}</span>
          <span class="card-en" lang="en">${escapeHtml(opening.en)}</span>
          <span class="card-moves">${escapeHtml(formatMoves(opening.moves, 6))}</span>
          <span class="card-bottom"><span>${escapeHtml(moveCountText(opening.moves))}</span><span title="Сложность: ${level}">Сложность: ${level}</span></span>
        </span>
      </button>
      <button type="button" class="favorite ${favorite ? "is-fav" : ""}" data-favorite="${opening.id}" aria-pressed="${favorite}" aria-label="${favoriteLabel}: ${escapeHtml(opening.ru)}" title="${favoriteLabel}">${favorite ? "♥" : "♡"}</button>
    </article>`;
}

function renderCatalog() {
  renderCategories();
  renderCounts();
  const results = filteredOpenings();
  const resultWord = plural(results.length, [
    "вариант",
    "варианта",
    "вариантов",
  ]);
  $("#resultCount").textContent = `Найдено: ${results.length} ${resultWord}`;
  $("#cards").innerHTML = results
    .slice(0, state.visible)
    .map(renderCard)
    .join("");
  $("#empty").hidden = results.length > 0;
  $("#loadMore").hidden = results.length <= state.visible;
}

function renderSpotlights() {
  const featured = state.openings
    .filter((opening) => opening.spotlight)
    .sort((a, b) => a.spotlight.order - b.spotlight.order);
  $("#gambitStrip").innerHTML = featured
    .map((opening) => {
      const finalPosition = opening.positions[opening.positions.length - 1];
      const previous = opening.positions[opening.positions.length - 2];
      const side = opening.color === "White" ? "За белых" : "За чёрных";
      return `<button type="button" class="spotlight-card" data-id="${opening.id}" aria-label="Открыть дебют: ${escapeHtml(opening.ru)}">
      <span class="spotlight-board" aria-hidden="true">${renderBoard(finalPosition, { previous })}</span>
      <span class="spotlight-body"><span class="spotlight-meta"><span class="eco">${escapeHtml(opening.eco)}</span> ${side}</span>
      <strong>${escapeHtml(opening.ru)}</strong><span>${escapeHtml(opening.spotlight.text)}</span></span></button>`;
    })
    .join("");
}

function filterGambits() {
  resetFilters();
  state.category = "gambits";
  renderCatalog();
  scrollToCatalog();
}

function toggleFavorite(id) {
  if (state.favorites.has(id)) {
    state.favorites.delete(id);
  } else {
    state.favorites.add(id);
  }
  saveFavorites();
  renderCatalog();
  if (state.active && state.active.id === id) {
    renderModalFavorite();
  }
}

function renderModalFavorite() {
  const favorite = state.favorites.has(state.active.id);
  const button = $("#modalFavorite");
  button.classList.toggle("is-fav", favorite);
  button.setAttribute("aria-pressed", String(favorite));
  button.textContent = favorite ? "♥ В избранном" : "♡ В избранное";
}

function renderNote(note) {
  const container = $("#openingNote");
  container.replaceChildren();
  container.hidden = !note;
  if (!note) {
    return;
  }

  const title = document.createElement("strong");
  title.textContent = note.title || "Примечание";
  const text = document.createElement("p");
  text.textContent = note.text || "";
  container.append(title, text);

  try {
    const url = new URL(note.link);
    if (url.protocol === "https:") {
      const link = document.createElement("a");
      link.href = url.href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Подробнее ↗";
      container.append(link);
    }
  } catch {
    // A note without a valid external link remains readable.
  }
}

function openModal(id, trigger) {
  const opening = state.openings.find((item) => item.id === id);
  if (!opening) {
    return;
  }
  state.active = opening;
  state.ply = opening.moves.length;
  state.returnFocus = trigger || document.activeElement;
  $("#modalEco").textContent = opening.eco;
  $("#modalCat").textContent = categoryNames[opening.cat] || "Дебют";
  $("#modalTitle").textContent = opening.ru;
  $("#modalEn").textContent = opening.en;
  $("#modalDesc").textContent = opening.desc;
  $("#modalIdeas").innerHTML = opening.ideas
    .map((idea) => `<li>${escapeHtml(idea)}</li>`)
    .join("");
  renderNote(opening.note);
  renderModalFavorite();
  renderPosition();
  $("#modal").hidden = false;
  document.body.classList.add("modal-open");
  $(".modal-panel").scrollTop = 0;
  $(".modal-close").focus();
}

function closeModal() {
  const activeId = state.active?.id;
  $("#modal").hidden = true;
  document.body.classList.remove("modal-open");
  state.active = null;
  const replacement = document.querySelector(
    `.card-open[data-id="${activeId}"]`,
  );
  const target = state.returnFocus?.isConnected
    ? state.returnFocus
    : replacement || $("#search");
  target.focus();
}

function renderPosition() {
  const opening = state.active;
  if (!opening) {
    return;
  }
  const board = $("#board");
  board.innerHTML = renderBoard(opening.positions[state.ply], {
    flipped: state.flipped,
    coordinates: true,
    previous: state.ply > 0 ? opening.positions[state.ply - 1] : null,
  });
  $("#flipBoard").setAttribute("aria-pressed", String(state.flipped));
  $("#boardOrientation").textContent = state.flipped
    ? "Чёрные внизу"
    : "Белые внизу";

  if (state.ply === 0) {
    $("#moveLabel").textContent = "Начальная позиция";
    $("#moveCounter").textContent = "Начало партии";
  } else {
    const number = Math.ceil(state.ply / 2);
    const side = state.ply % 2 ? "белые" : "чёрные";
    const notation = `${number}${state.ply % 2 ? "." : "..."}${opening.moves[state.ply - 1]}`;
    $("#moveLabel").textContent = `После ${notation}`;
    $("#moveCounter").textContent = `${number}-й ход · ${side}`;
  }
  board.setAttribute(
    "aria-label",
    `Шахматная доска. ${$("#moveLabel").textContent}. ${$("#boardOrientation").textContent}.`,
  );

  $("#firstMove").disabled = state.ply === 0;
  $("#prevMove").disabled = state.ply === 0;
  $("#nextMove").disabled = state.ply === opening.moves.length;
  $("#lastMove").disabled = state.ply === opening.moves.length;
  $("#moveList").innerHTML = opening.moves
    .map((move, index) => {
      const current = state.ply === index + 1;
      const number = Math.floor(index / 2) + 1;
      const side = index % 2 ? "чёрных" : "белых";
      const notation = `${number}${index % 2 ? "..." : "."}${move}`;
      return `<button type="button" data-ply="${index + 1}" class="${current ? "current" : ""}" aria-label="Ход ${number} ${side}: ${escapeHtml(move)}" aria-pressed="${current}">${escapeHtml(notation)}</button>`;
    })
    .join("");
}

function resetFilters() {
  state.category = "all";
  state.favoritesOnly = false;
  state.visible = PAGE_SIZE;
  $("#search").value = "";
  $("#colorFilter").value = "";
  renderCatalog();
}

function scrollToCatalog() {
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  $("#catalog").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
}

function showQuickSearch(query) {
  resetFilters();
  $("#search").value = query;
  renderCatalog();
  scrollToCatalog();
}

function handleModalKeydown(event) {
  if (event.key === "Escape") {
    closeModal();
  } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    const moveHadFocus = document.activeElement.closest("#moveList");
    const direction = event.key === "ArrowLeft" ? -1 : 1;
    state.ply = Math.max(
      0,
      Math.min(state.active.moves.length, state.ply + direction),
    );
    renderPosition();
    if (moveHadFocus && state.ply > 0) {
      document.querySelector(`[data-ply="${state.ply}"]`)?.focus();
    } else if (moveHadFocus) {
      $("#flipBoard").focus();
    }
  } else if (event.key === "Tab") {
    const controls = [
      ...$(".modal-panel").querySelectorAll(
        'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
      ),
    ];
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
}

$("#showGambits").addEventListener("click", filterGambits);
$("#gambitStrip").addEventListener("click", (event) => {
  const button = event.target.closest("[data-id]");
  if (button) openModal(Number(button.dataset.id), button);
});
$("#search").addEventListener("input", () => {
  state.visible = PAGE_SIZE;
  renderCatalog();
});
$("#colorFilter").addEventListener("change", () => {
  state.visible = PAGE_SIZE;
  renderCatalog();
});
$("#chips").addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (button) {
    state.category = button.dataset.category;
    state.visible = PAGE_SIZE;
    renderCatalog();
    document.querySelector(`[data-category="${state.category}"]`)?.focus();
  }
});
$("#cards").addEventListener("click", (event) => {
  const favorite = event.target.closest("[data-favorite]");
  const opening = event.target.closest(".card-open");
  if (favorite) {
    toggleFavorite(Number(favorite.dataset.favorite));
    const replacement = document.querySelector(
      `[data-favorite="${favorite.dataset.favorite}"]`,
    );
    (replacement || $("#onlyFavorites")).focus();
  } else if (opening) {
    openModal(Number(opening.dataset.id), opening);
  }
});
$("#loadMore").addEventListener("click", () => {
  state.visible += PAGE_SIZE;
  renderCatalog();
});
$("#reset").addEventListener("click", resetFilters);
$("#emptyReset").addEventListener("click", resetFilters);
$("#onlyFavorites").addEventListener("click", () => {
  state.favoritesOnly = !state.favoritesOnly;
  state.visible = PAGE_SIZE;
  renderCatalog();
});
$("#favoritesNav").addEventListener("click", () => {
  resetFilters();
  state.favoritesOnly = true;
  renderCatalog();
  scrollToCatalog();
});
document.querySelectorAll("[data-quick]").forEach((button) => {
  button.addEventListener("click", () => showQuickSearch(button.dataset.quick));
});
$("#modal").addEventListener("click", (event) => {
  if (event.target.closest("[data-close]")) {
    closeModal();
    return;
  }
  const move = event.target.closest("[data-ply]");
  if (move) {
    state.ply = Number(move.dataset.ply);
    renderPosition();
    document.querySelector(`[data-ply="${state.ply}"]`)?.focus();
  }
});
$("#flipBoard").addEventListener("click", () => {
  state.flipped = !state.flipped;
  renderPosition();
});
$("#firstMove").addEventListener("click", () => {
  state.ply = 0;
  renderPosition();
});
$("#prevMove").addEventListener("click", () => {
  state.ply = Math.max(0, state.ply - 1);
  renderPosition();
});
$("#nextMove").addEventListener("click", () => {
  state.ply = Math.min(state.active.moves.length, state.ply + 1);
  renderPosition();
});
$("#lastMove").addEventListener("click", () => {
  state.ply = state.active.moves.length;
  renderPosition();
});
$("#modalFavorite").addEventListener("click", () =>
  toggleFavorite(state.active.id),
);
document.addEventListener("keydown", (event) => {
  if (!$("#modal").hidden) {
    handleModalKeydown(event);
    return;
  }
  if (
    event.key === "/" &&
    !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)
  ) {
    event.preventDefault();
    $("#search").focus();
    scrollToCatalog();
  }
});

fetch("openings.json")
  .then((response) => {
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return response.json();
  })
  .then((openings) => {
    state.openings = openings;
    renderCatalog();
    renderSpotlights();
  })
  .catch(() => {
    $("#resultCount").textContent = "Не удалось загрузить каталог";
    $("#cards").innerHTML =
      '<p class="load-error">Проверьте, что файл openings.json находится рядом с index.html и сайт открыт через сервер.</p>';
    $("#loadMore").hidden = true;
  });
