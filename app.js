"use strict";

const STORAGE_KEY = "hod-konyom-favorites";
const LANG_KEY = "hod-konyom-lang";
const DEFAULT_LANG = "ru";
const PAGE_SIZE = 12;

const categories = [
  { id: "all" },
  { id: "gambits" },
  { id: "open" },
  { id: "e4other" },
  { id: "qgambit" },
  { id: "indian" },
  { id: "london" },
  { id: "flank" },
  { id: "unusual" },
];

const UI = {
  ru: {
    htmlLang: "ru",
    docTitle: "Ход конём — атлас шахматных дебютов",
    metaDescription:
      "Шахматные дебюты и варианты с ходами, ECO-кодами, пояснениями и интерактивной доской.",
    ogTitle: "Ход конём — атлас шахматных дебютов",
    ogDescription:
      "Изучайте шахматные дебюты по ходам, находите варианты и сохраняйте избранное.",
    brand: "Ход конём",
    brandSub: "Шахматный атлас",
    brandAria: "Ход конём — на главную",
    navCatalog: "Каталог",
    navGambits: "Гамбиты",
    navFavorites: "Избранное",
    navAria: "Основная навигация",
    langAria: "Язык интерфейса",
    heroKicker: "Шахматная библиотека",
    heroTitleA: "Атлас шахматных",
    heroTitleB: "дебютов",
    heroLead:
      "Шахматные дебюты с ходами, ECO-кодами и пояснениями. Ищите варианты, изучайте позиции и сохраняйте избранное.",
    heroOpen: "Открыть каталог",
    heroGambits: "Гамбиты",
    quickAria: "Популярные разделы",
    quickLondon: "Лондонская система",
    quickCaro: "Каро-Канн",
    quickQueen: "Ферзевый гамбит",
    quickSicilian: "Сицилианская",
    quickAlien: "Alien и Martian",
    gambitsTitle: "Гамбиты",
    gambitsLead: "Жертва материала ради инициативы и атаки.",
    showAllGambits: "Все гамбиты",
    catalogTitle: "Каталог дебютов",
    catalogLead: "Выберите позицию, чтобы разобрать её по ходам.",
    searchLabel: "Поиск по каталогу",
    searchPlaceholder: "Название, ход или код ECO",
    sideLabel: "Сторона",
    anySide: "Любая сторона",
    whiteSide: "За белых",
    blackSide: "За чёрных",
    favFilter: "♡ Избранное",
    chipsAria: "Разделы каталога",
    resetButton: "Сбросить фильтры",
    emptyTitle: "Ничего не найдено",
    emptyText: "Попробуйте другое название или сбросьте фильтры.",
    emptyButton: "Показать все дебюты",
    loadMore: "Показать ещё",
    footerBrand: "Ход конём",
    footerSub: "Шахматные дебюты и варианты",
    loadError: "Не удалось загрузить каталог",
    loadErrorText:
      "Проверьте, что файл openings.json находится рядом с index.html и сайт открыт через сервер.",
    catAll: "Все дебюты",
    catGambits: "Гамбиты",
    catOpen: "1.e4 e5",
    catE4Other: "Против 1.e4",
    catQGambit: "Ферзевый гамбит",
    catIndian: "Индийские защиты",
    catLondon: "Лондон и системы",
    catFlank: "Фланговые",
    catUnusual: "Редкие и гамбиты",
    catFallback: "Дебют",
    diff1: "начальная",
    diff2: "средняя",
    diff3: "высокая",
    diffUnknown: "не указана",
    difficulty: "Сложность: {v}",
    variants: ["вариант", "варианта", "вариантов"],
    movesWord: ["ход", "хода", "ходов"],
    found: "Найдено: {n} {w}",
    favoritesAria: "Избранное: {n} {w}",
    openAria: "Открыть дебют: {name}",
    favAdd: "Добавить в избранное",
    favRemove: "Убрать из избранного",
    favButton: "♡ В избранное",
    favSaved: "♥ В избранном",
    movesHeading: "Ходы",
    ideasHeading: "Основные идеи",
    noteDefault: "Примечание",
    noteLink: "Подробнее ↗",
    boardSideAria: "Доска и управление ходами",
    positionLabel: "Позиция на доске",
    startPosition: "Начальная позиция",
    gameStart: "Начало партии",
    afterMove: "После {m}",
    moveCounter: "{n}-й ход · {side}",
    sideWhite: "белые",
    sideBlack: "чёрные",
    sideWhiteGen: "белых",
    sideBlackGen: "чёрных",
    lastMoveWhite: " · последний за белыми",
    moveAria: "Ход {n} {side}: {san}",
    boardAria: "Шахматная доска. {after}. {orientation}.",
    flipBoard: "Повернуть доску",
    whiteBottom: "Белые внизу",
    blackBottom: "Чёрные внизу",
    moveNavAria: "Переход по ходам",
    firstAria: "В начало",
    prevAria: "Предыдущий ход",
    nextAria: "Следующий ход",
    lastAria: "В конец",
    boardHint:
      "Нажмите на ход ниже или используйте стрелки клавиатуры.",
    closeAria: "Закрыть окно",
    moveListAria: "Ходы дебюта",
  },
  en: {
    htmlLang: "en",
    docTitle: "ChessTrave — an atlas of chess openings",
    metaDescription:
      "ChessTrave: chess openings and lines with moves, ECO codes, explanations and an interactive board.",
    ogTitle: "ChessTrave — an atlas of chess openings",
    ogDescription:
      "A bilingual (RU/EN) chess openings atlas: study lines move by move, search by name or ECO and keep your favourites.",
    brand: "ChessTrave",
    brandSub: "Chess openings atlas",
    brandAria: "ChessTrave — back to top",
    navCatalog: "Catalog",
    navGambits: "Gambits",
    navFavorites: "Favorites",
    navAria: "Main navigation",
    langAria: "Interface language",
    heroKicker: "A chess library",
    heroTitleA: "An atlas of chess",
    heroTitleB: "openings",
    heroLead:
      "Chess openings with moves, ECO codes and plain-language explanations. Search lines, study positions and keep your favourites.",
    heroOpen: "Browse the catalog",
    heroGambits: "Gambits",
    quickAria: "Popular sections",
    quickLondon: "London System",
    quickCaro: "Caro-Kann",
    quickQueen: "Queen's Gambit",
    quickSicilian: "Sicilian",
    quickAlien: "Alien and Martian",
    gambitsTitle: "Gambits",
    gambitsLead: "Material given up for initiative and attack.",
    showAllGambits: "All gambits",
    catalogTitle: "Opening catalog",
    catalogLead: "Pick a position to break it down move by move.",
    searchLabel: "Search the catalog",
    searchPlaceholder: "Name, move or ECO code",
    sideLabel: "Side",
    anySide: "Either side",
    whiteSide: "For White",
    blackSide: "For Black",
    favFilter: "♡ Favorites",
    chipsAria: "Catalog sections",
    resetButton: "Reset filters",
    emptyTitle: "Nothing found",
    emptyText: "Try another name or reset the filters.",
    emptyButton: "Show all openings",
    loadMore: "Show more",
    footerBrand: "ChessTrave",
    footerSub: "Chess openings and lines",
    loadError: "Could not load the catalog",
    loadErrorText:
      "Make sure openings.json sits next to index.html and that the site is served over HTTP.",
    catAll: "All openings",
    catGambits: "Gambits",
    catOpen: "1.e4 e5",
    catE4Other: "Against 1.e4",
    catQGambit: "Queen's Gambit",
    catIndian: "Indian Defenses",
    catLondon: "London & Systems",
    catFlank: "Flank Openings",
    catUnusual: "Rare & Gambits",
    catFallback: "Opening",
    diff1: "beginner",
    diff2: "intermediate",
    diff3: "advanced",
    diffUnknown: "not set",
    difficulty: "Difficulty: {v}",
    variants: ["variant", "variants", "variants"],
    movesWord: ["move", "moves", "moves"],
    found: "Found: {n} {w}",
    favoritesAria: "Favorites: {n} {w}",
    openAria: "Open opening: {name}",
    favAdd: "Add to favorites",
    favRemove: "Remove from favorites",
    favButton: "♡ Add to favorites",
    favSaved: "♥ In favorites",
    movesHeading: "Moves",
    ideasHeading: "Key ideas",
    noteDefault: "Note",
    noteLink: "Read more ↗",
    boardSideAria: "Board and move controls",
    positionLabel: "Position on the board",
    startPosition: "Starting position",
    gameStart: "Start of the game",
    afterMove: "After {m}",
    moveCounter: "Move {n} · {side}",
    sideWhite: "White",
    sideBlack: "Black",
    sideWhiteGen: "White",
    sideBlackGen: "Black",
    lastMoveWhite: " · last move by White",
    moveAria: "Move {n} {side}: {san}",
    boardAria: "Chess board. {after}. {orientation}.",
    flipBoard: "Flip board",
    whiteBottom: "White at the bottom",
    blackBottom: "Black at the bottom",
    moveNavAria: "Move navigation",
    firstAria: "To the start",
    prevAria: "Previous move",
    nextAria: "Next move",
    lastAria: "To the end",
    boardHint: "Click a move below or use the arrow keys.",
    closeAria: "Close dialog",
    moveListAria: "Opening moves",
  },
};

const quickFilters = [
  { key: "quickLondon", ru: "Лондон", en: "London" },
  { key: "quickCaro", ru: "Каро-Канн", en: "Caro-Kann" },
  { key: "quickQueen", ru: "Ферзевый гамбит", en: "Queen's Gambit" },
  { key: "quickSicilian", ru: "Сицилианская", en: "Sicilian" },
  { key: "quickAlien", ru: "Alien и Martian", en: "Alien and Martian" },
];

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

const pluralRules = {
  ru: new Intl.PluralRules("ru"),
  en: new Intl.PluralRules("en"),
};
const $ = (selector) => document.querySelector(selector);

const state = {
  openings: [],
  lang: DEFAULT_LANG,
  category: "all",
  visible: PAGE_SIZE,
  favoritesOnly: false,
  favorites: loadFavorites(),
  active: null,
  ply: 0,
  flipped: false,
  returnFocus: null,
};

function ui(key) {
  const copy = UI[state.lang] || UI.ru;
  return key in copy ? copy[key] : UI.ru[key] || key;
}

function fmt(template, params = {}) {
  return String(template).replace(
    /\{(\w+)\}/g,
    (match, name) => (name in params ? params[name] : match),
  );
}

function plural(number, forms) {
  const rule = pluralRules[state.lang].select(number);
  return forms[rule === "one" ? 0 : rule === "few" ? 1 : 2];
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

function loadLanguage() {
  const fromUrl = new URLSearchParams(window.location.search).get("lang");
  if (fromUrl && UI[fromUrl]) {
    return fromUrl;
  }
  try {
    const saved = localStorage.getItem(LANG_KEY);
    return saved && UI[saved] ? saved : DEFAULT_LANG;
  } catch {
    return DEFAULT_LANG;
  }
}

function saveLanguage() {
  try {
    localStorage.setItem(LANG_KEY, state.lang);
  } catch {
    // Falling back to the default language is fine without storage.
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

/* Поля с переводом: en-тексты приходят из openings.en.json. */
function hasTranslation(opening) {
  return state.lang === "en" && Boolean(opening.tr);
}

function titleOf(opening) {
  return state.lang === "en" ? opening.en || opening.ru : opening.ru;
}

function secondaryTitleOf(opening) {
  return state.lang === "en" ? opening.ru : opening.en;
}

function secondaryLang(opening) {
  void opening;
  return state.lang === "en" ? "ru" : "en";
}

function descOf(opening) {
  return hasTranslation(opening) ? opening.tr.desc || opening.desc : opening.desc;
}

function ideasOf(opening) {
  const ideas = hasTranslation(opening) ? opening.tr.ideas : null;
  return Array.isArray(ideas) && ideas.length ? ideas : opening.ideas;
}

function spotlightTextOf(opening) {
  return hasTranslation(opening)
    ? opening.tr.spotlight || opening.spotlight.text
    : opening.spotlight.text;
}

function noteOf(opening) {
  if (!opening.note) {
    return null;
  }
  if (hasTranslation(opening) && opening.tr.noteTitle) {
    return {
      ...opening.note,
      title: opening.tr.noteTitle,
      text: opening.tr.noteText || opening.note.text,
    };
  }
  return opening.note;
}

const categoryKeys = {
  all: "catAll",
  gambits: "catGambits",
  open: "catOpen",
  e4other: "catE4Other",
  qgambit: "catQGambit",
  indian: "catIndian",
  london: "catLondon",
  flank: "catFlank",
  unusual: "catUnusual",
};

function categoryName(cat) {
  return ui(categoryKeys[cat] || "catFallback");
}

function difficultyName(diff) {
  return diff ? ui(`diff${diff}`) : ui("diffUnknown");
}

function sideName(color) {
  return color === "White" ? ui("whiteSide") : ui("blackSide");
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
  const label = `${count} ${plural(count, ui("movesWord"))}`;
  return moves.length % 2 ? `${label}${ui("lastMoveWhite")}` : label;
}

function isGambit(opening) {
  return /гамбит|gambit/i.test(
    [opening.ru, opening.en, ...(opening.tags || [])].join(" "),
  );
}

function filteredOpenings() {
  const query = $("#search").value.trim().toLowerCase();
  const side = $("#colorFilter").value;

  return state.openings.filter((opening) => {
    const allMoves = formatMoves(opening.moves);
    const searchable = [
      opening.ru,
      opening.en,
      opening.eco,
      opening.desc,
      opening.tr ? opening.tr.desc : "",
      opening.tr ? (opening.tr.ideas || []).join(" ") : "",
      ...(opening.tags || []),
      opening.moves.join(" "),
      allMoves,
    ]
      .join(" ")
      .toLowerCase();

    const matchesCategory =
      state.category === "all" ||
      (state.category === "gambits"
        ? isGambit(opening)
        : opening.cat === state.category);

    const isAlienBundle = /^alien (?:и|and) martian$/i.test(query);

    return (
      matchesCategory &&
      (!query ||
        (isAlienBundle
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
      return `<button type="button" class="chip ${selected ? "active" : ""}" data-category="${category.id}" aria-pressed="${selected}">${escapeHtml(
        categoryName(category.id),
      )}</button>`;
    })
    .join("");
}

function renderCounts() {
  const favoriteCount = state.favorites.size;
  const favoriteWord = plural(favoriteCount, ui("variants"));
  $("#favCount").textContent = favoriteCount;
  $("#favoritesNav").setAttribute(
    "aria-label",
    fmt(ui("favoritesAria"), { n: favoriteCount, w: favoriteWord }),
  );
  $("#onlyFavorites").setAttribute("aria-pressed", String(state.favoritesOnly));
}

function renderCard(opening) {
  const favorite = state.favorites.has(opening.id);
  const level = difficultyName(opening.diff);
  const side = sideName(opening.color);
  const name = titleOf(opening);
  const alt = secondaryTitleOf(opening);
  const finalPosition = opening.positions[opening.positions.length - 1];
  const favoriteLabel = favorite ? ui("favRemove") : ui("favAdd");
  const difficultyLabel = fmt(ui("difficulty"), { v: level });

  return `
    <article class="card">
      <button type="button" class="card-open" data-id="${opening.id}" aria-label="${escapeHtml(
        fmt(ui("openAria"), { name }),
      )}">
        <span class="card-preview">
          <span class="mini-board" aria-hidden="true">${renderBoard(finalPosition, { previous: opening.positions[opening.positions.length - 2] })}</span>
        </span>
        <span class="card-body">
          <span class="card-meta"><span class="eco">${escapeHtml(opening.eco)}</span><span>${side}</span></span>
          <span class="card-title">${escapeHtml(name)}</span>
          <span class="card-en" lang="${secondaryLang(opening)}">${escapeHtml(alt)}</span>
          <span class="card-moves">${escapeHtml(formatMoves(opening.moves, 6))}</span>
          <span class="card-bottom"><span>${escapeHtml(
            moveCountText(opening.moves),
          )}</span><span title="${escapeHtml(
            difficultyLabel,
          )}">${escapeHtml(difficultyLabel)}</span></span>
        </span>
      </button>
      <button type="button" class="favorite ${favorite ? "is-fav" : ""}" data-favorite="${opening.id}" aria-pressed="${favorite}" aria-label="${escapeHtml(
        favoriteLabel,
      )}: ${escapeHtml(name)}" title="${escapeHtml(
        favoriteLabel,
      )}">${favorite ? "♥" : "♡"}</button>
    </article>`;
}

function renderCatalog() {
  renderCategories();
  renderCounts();
  const results = filteredOpenings();
  const resultWord = plural(results.length, ui("variants"));
  $("#resultCount").textContent = fmt(ui("found"), {
    n: results.length,
    w: resultWord,
  });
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
      const side = sideName(opening.color);
      const name = titleOf(opening);
      return `<button type="button" class="spotlight-card" data-id="${opening.id}" aria-label="${escapeHtml(
        fmt(ui("openAria"), { name }),
      )}">
      <span class="spotlight-board" aria-hidden="true">${renderBoard(finalPosition, { previous })}</span>
      <span class="spotlight-body"><span class="spotlight-meta"><span class="eco">${escapeHtml(
        opening.eco,
      )}</span> ${side}</span>
      <strong>${escapeHtml(name)}</strong><span>${escapeHtml(
        spotlightTextOf(opening),
      )}</span></span></button>`;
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
  button.textContent = favorite ? ui("favSaved") : ui("favButton");
}

function renderNote(note) {
  const container = $("#openingNote");
  container.replaceChildren();
  container.hidden = !note;
  if (!note) {
    return;
  }

  const title = document.createElement("strong");
  title.textContent = note.title || ui("noteDefault");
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
      link.textContent = ui("noteLink");
      container.append(link);
    }
  } catch {
    // A note without a valid external link remains readable.
  }
}

function renderModalContent(opening) {
  $("#modalEco").textContent = opening.eco;
  $("#modalCat").textContent = categoryName(opening.cat);
  $("#modalTitle").textContent = titleOf(opening);
  $("#modalEn").setAttribute("lang", secondaryLang(opening));
  $("#modalEn").textContent = secondaryTitleOf(opening);
  $("#modalDesc").textContent = descOf(opening);
  $("#modalIdeas").innerHTML = ideasOf(opening)
    .map((idea) => `<li>${escapeHtml(idea)}</li>`)
    .join("");
  renderNote(noteOf(opening));
  renderModalFavorite();
}

function openModal(id, trigger) {
  const opening = state.openings.find((item) => item.id === id);
  if (!opening) {
    return;
  }
  state.active = opening;
  state.ply = opening.moves.length;
  state.returnFocus = trigger || document.activeElement;
  renderModalContent(opening);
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
    ? ui("blackBottom")
    : ui("whiteBottom");

  if (state.ply === 0) {
    $("#moveLabel").textContent = ui("startPosition");
    $("#moveCounter").textContent = ui("gameStart");
  } else {
    const number = Math.ceil(state.ply / 2);
    const side = state.ply % 2 ? ui("sideWhite") : ui("sideBlack");
    const notation = `${number}${state.ply % 2 ? "." : "..."}${opening.moves[state.ply - 1]}`;
    $("#moveLabel").textContent = fmt(ui("afterMove"), { m: notation });
    $("#moveCounter").textContent = fmt(ui("moveCounter"), {
      n: number,
      side,
    });
  }
  board.setAttribute(
    "aria-label",
    fmt(ui("boardAria"), {
      after: $("#moveLabel").textContent,
      orientation: $("#boardOrientation").textContent,
    }),
  );

  $("#firstMove").disabled = state.ply === 0;
  $("#prevMove").disabled = state.ply === 0;
  $("#nextMove").disabled = state.ply === opening.moves.length;
  $("#lastMove").disabled = state.ply === opening.moves.length;
  $("#moveList").innerHTML = opening.moves
    .map((move, index) => {
      const current = state.ply === index + 1;
      const number = Math.floor(index / 2) + 1;
      const side = index % 2 ? ui("sideBlackGen") : ui("sideWhiteGen");
      const notation = `${number}${index % 2 ? "..." : "."}${move}`;
      return `<button type="button" data-ply="${index + 1}" class="${current ? "current" : ""}" aria-label="${escapeHtml(
        fmt(ui("moveAria"), { n: number, side, san: move }),
      )}" aria-pressed="${current}">${escapeHtml(notation)}</button>`;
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

function applyLanguage(lang) {
  state.lang = UI[lang] ? lang : DEFAULT_LANG;
  saveLanguage();
  const params = new URLSearchParams(window.location.search);
  if (params.get("lang") !== state.lang) {
    params.set("lang", state.lang);
    const query = params.toString();
    window.history.replaceState(
      {},
      "",
      `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`,
    );
  }
  const copy = UI[state.lang];

  document.documentElement.lang = copy.htmlLang;
  document.title = copy.docTitle;
  const metaMap = [
    ["meta[name='description']", "content", "metaDescription"],
    ["meta[property='og:title']", "content", "ogTitle"],
    ["meta[property='og:description']", "content", "ogDescription"],
  ];
  for (const [selector, attribute, key] of metaMap) {
    const element = document.querySelector(selector);
    if (element) {
      element.setAttribute(attribute, copy[key]);
    }
  }

  for (const element of document.querySelectorAll("[data-i18n]")) {
    element.textContent = ui(element.dataset.i18n);
  }
  for (const element of document.querySelectorAll("[data-i18n-placeholder]")) {
    element.setAttribute("placeholder", ui(element.dataset.i18nPlaceholder));
  }
  for (const element of document.querySelectorAll("[data-i18n-aria]")) {
    element.setAttribute("aria-label", ui(element.dataset.i18nAria));
  }
  for (const element of document.querySelectorAll(".lang-switch button")) {
    element.setAttribute(
      "aria-pressed",
      String(element.dataset.lang === state.lang),
    );
  }

  renderCatalog();
  renderSpotlights();
  if (state.active) {
    renderModalContent(state.active);
    renderPosition();
  }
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
$(".lang-switch").addEventListener("click", (event) => {
  const button = event.target.closest("[data-lang]");
  if (button) {
    applyLanguage(button.dataset.lang);
  }
});
quickFilters.forEach((filter) => {
  const button = document.querySelector(`[data-i18n="${filter.key}"]`);
  if (button) {
    button.addEventListener("click", () =>
      showQuickSearch(filter[state.lang] || filter.ru),
    );
  }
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

applyLanguage(loadLanguage());

Promise.all([
  fetch("openings.json").then((response) => {
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return response.json();
  }),
  fetch("openings.en.json")
    .then((response) => (response.ok ? response.json() : {}))
    .catch(() => ({})),
])
  .then(([openings, translations]) => {
    for (const opening of openings) {
      opening.tr = translations[String(opening.id)] || null;
    }
    state.openings = openings;
    applyLanguage(state.lang);
  })
  .catch(() => {
    $("#resultCount").textContent = ui("loadError");
    $("#cards").innerHTML = `<p class="load-error">${escapeHtml(
      ui("loadErrorText"),
    )}</p>`;
    $("#loadMore").hidden = true;
  });
