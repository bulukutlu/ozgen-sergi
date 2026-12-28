"use strict";

const translations = {
  tr: {
    show: "Sergi", menu: "Ana menü", works: "Eserler", work: "Eser", favorites: "Favorilerim",
    explore: "Eserleri keşfet", skip: "Eserlere geç", all: "Tüm eserler", top: "Başa dön",
    featured: "Öne çıkan eserler", prev: "Önceki eser", next: "Sonraki eser",
    grid: "Izgara görünümü", list: "Liste görünümü", printList: "Listeyi yazdır / PDF", close: "Kapat", expand: "Yakından incele",
    add: "Favorilere ekle", remove: "Favorilerden çıkar", share: "Paylaş",
    empty: "Beğendiğiniz eserleri kalp simgesine dokunarak bu cihazda saklayabilirsiniz.",
    copied: "Bağlantı kopyalandı.", manual: "Paylaşmak için bağlantıyı kopyalayın.",
    pending: "Fotoğraf yakında", pendingGroup: "Fotoğrafları yakında eklenecek eserler",
    dimensions: "Ölçüler", price: "Fiyat", year: "Yıl", inquire: "Eser hakkında bilgi alın",
    sharePage: "Sergiyi paylaş", shareWork: "Eseri paylaş", link: "Paylaşım bağlantısı",
    copy: "Kopyala", print: "Afişi yazdır / PDF", downloadQr: "QR kodunu indir (SVG)",
    whatsapp: "WhatsApp’ta paylaş", invitation: "Sergideki {count} eseri yakından inceleyin.",
    info: "Ziyaret bilgileri", visit: "Ziyaret", dates: "Tarihler", opening: "Açılış",
    location: "Adres", directions: "Google Haritalar’da yol tarifi",
    scanPage: "Sergiyi keşfetmek için QR kodunu okutun.",
    publicUrl: "Serginin yayın adresi", apply: "Uygula",
    setup: "Yerel önizlemedesiniz. QR kodu ve paylaşım bağlantısı için serginin herkese açık adresini girin. Canlı sitede bu adres otomatik belirlenir.",
    checkUrl: "Yazdırmadan önce bağlantıyı telefonunuzda deneyin.",
    invalidUrl: "Serginin herkese açık HTTPS adresini girin.",
    qrFailed: "QR kodu oluşturulamadı. Adresi kontrol edin.",
    printFailed: "Görsel yüklenemedi. Sayfayı yenileyip tekrar deneyin."
  },
  en: {
    show: "Exhibition", menu: "Main navigation", works: "Works", work: "Work", favorites: "Favorites",
    explore: "Explore the works", skip: "Skip to works", all: "All works", top: "Back to top",
    featured: "Featured works", prev: "Previous work", next: "Next work",
    grid: "Grid view", list: "List view", printList: "Print list / PDF", close: "Close", expand: "View detail",
    add: "Add to favorites", remove: "Remove from favorites", share: "Share",
    empty: "Tap the heart on a work to save it here on this device.",
    copied: "Link copied.", manual: "Copy this link to share the work.",
    pending: "Photo coming soon", pendingGroup: "Works awaiting photographs",
    dimensions: "Dimensions", price: "Price", year: "Year", inquire: "Ask about this work",
    sharePage: "Share exhibition", shareWork: "Share artwork", link: "Share link",
    copy: "Copy link", print: "Print flyer / PDF", downloadQr: "Download QR code (SVG)",
    whatsapp: "Share on WhatsApp", invitation: "Explore all {count} paintings in the exhibition.",
    info: "Visitor information", visit: "Visit", dates: "Dates", opening: "Opening",
    location: "Location", directions: "Directions in Google Maps",
    scanPage: "Scan the QR code to explore the exhibition.",
    publicUrl: "Public exhibition URL", apply: "Apply",
    setup: "This is a local preview. Enter the public exhibition URL to generate the QR code and sharing link. The live site uses its own address automatically.",
    checkUrl: "Test the link on your phone before printing.",
    invalidUrl: "Enter the public HTTPS address of the exhibition.",
    qrFailed: "Could not generate the QR code. Check the address.",
    printFailed: "The image could not load. Refresh the page and try again."
  }
};
const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);
const make = (tag, className, content) => {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (content) el.textContent = content;
  return el;
};
const storagePrefix = "ozgen-ulukutlu:";
function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(storagePrefix + key)) ?? fallback; }
  catch { return fallback; }
}
function write(key, value) {
  try { localStorage.setItem(storagePrefix + key, JSON.stringify(value)); }
  catch { /* Selection still works in memory when storage is blocked. */ }
}
const byId = id => works.find(item => item.id === id);
const featured = exhibition.featured.map(byId).filter(item => item?.hasPhoto);
const savedIds = read("favorites", []);
const favorites = new Set(Array.isArray(savedIds) ? savedIds.filter(byId) : []);
const gallery = $("#gallery");
const detail = $("#detail");
const zoom = $("#zoom");
const queryLang = new URLSearchParams(location.search).get("lang");
let lang = (queryLang || read("lang", "tr")) === "en" ? "en" : "tr";
let slide = 0;
let listMode = read("list", false) === true;
const sheet = $("#list-sheet");
let sheetReady = false, sheetWanted = false;
let onlyFavorites = false;
let selected = null;
let browsing = works;

const t = key => translations[lang][key];
const local = value => typeof value === "object" && value ? value[lang] || value.tr || value.en : value;
const number = item => t("work") + " " + item.no;
const title = item => local(item.title) || number(item);
const workLabel = item => number(item) + " · " + title(item);
const mainTitle = () => exhibition.artist + " — " + local(exhibition.title) + " · " + local(exhibition.kind);
const routeId = () => byId(location.hash.match(/^#eser-(\d+)$/)?.[1]);
const picture = item => "paintings/" + item.id + ".webp";
// Phones get a lighter copy. The full photograph is for large screens,
// the zoom view and the printed flyer.
const phone = matchMedia("(max-width: 760px)");
const lighter = item => "medium/" + item.id + ".webp";
const fitting = item => phone.matches ? lighter(item) : picture(item);

function label(button, text) {
  button.setAttribute("aria-label", text);
  button.title = text;
}
function translate() {
  document.documentElement.lang = lang;
  document.title = mainTitle();
  $$("[data-text]").forEach(el => el.textContent = t(el.dataset.text));
  $$("[data-label]").forEach(el => label(el, t(el.dataset.label)));
  $$("[data-lang]").forEach(btn => btn.setAttribute("aria-pressed", btn.dataset.lang === lang));
  $$(".artist-name").forEach(el => el.textContent = exhibition.artist);
  $$("[data-event]").forEach(el => el.textContent = local(exhibition[el.dataset.event]));
  const [first, ...rest] = exhibition.artist.split(" ");
  $("#artist").replaceChildren(make("span", "", first), " ", make("span", "", rest.join(" ")));
  updateVisit();
  $(".contact").hidden = !exhibition.email;
  $(".contact").textContent = exhibition.email;
  $(".contact").href = "mailto:" + exhibition.email;
  showSlide(slide);
  renderGrid();
}
$$("[data-lang]").forEach(btn => btn.addEventListener("click", () => {
  if (lang === btn.dataset.lang) return;
  lang = btn.dataset.lang;
  write("lang", lang);
  if (location.protocol !== "file:") {
    const url = new URL(location.href);
    url.searchParams.set("lang", lang);
    history.replaceState(history.state, "", url);
  }
  translate();
}));

// Featured crops link to the complete, uncropped photographs.
featured.forEach((item, index) => {
  const button = make("button");
  button.addEventListener("click", () => showSlide(index));
  $(".slides").append(button);
});
function showSlide(index) {
  slide = (index + featured.length) % featured.length;
  const item = featured[slide];
  const cover = $("#cover");
  const src = picture(item);
  if (cover.getAttribute("src") !== src) {
    $("#cover-phone").srcset = lighter(item);
    cover.src = src;
  }
  cover.alt = workLabel(item);
  $("#cover-link").href = "#eser-" + item.id;
  label($("#cover-link"), workLabel(item));
  $$(".slides button").forEach((button, i) => {
    label(button, workLabel(featured[i]));
    button.setAttribute("aria-pressed", slide === i);
  });
}
$("#hero-next").onclick = () => showSlide(slide + 1);
$("#hero-prev").onclick = () => showSlide(slide - 1);

function updateFavorite(btn, item) {
  const active = favorites.has(item.id);
  const action = t(active ? "remove" : "add");
  btn.setAttribute("aria-pressed", active);
  label(btn, action + " · " + workLabel(item));
  if (btn.querySelector("span")) btn.querySelector("span").textContent = action;
}
function updateCount() {
  $(".saved-count").textContent = favorites.size;
  $(".saved-count").hidden = !favorites.size;
  $(".favorites-link").classList.toggle("has-items", favorites.size > 0);
  label($(".favorites-link"), t("favorites") + " (" + favorites.size + ")");
}
function toggleFavorite(item) {
  if (favorites.has(item.id)) favorites.delete(item.id);
  else favorites.add(item.id);
  write("favorites", [...favorites]);
  if (detail.open) updateFavorite($("#detail-save"), item);
  if (onlyFavorites) {
    renderGrid();
  } else {
    updateCount();
    updateFavorite(gallery.querySelector('[data-id="' + item.id + '"] button'), item);
  }
}
function galleryItems(filtered) {
  const items = filtered ? works.filter(item => favorites.has(item.id)) : works;
  // The list follows the printed catalogue. The grid groups unphotographed works below the images.
  return listMode ? items : [...items.filter(item => item.hasPhoto), ...items.filter(item => !item.hasPhoto)];
}
// One work as a grid card or, with list, as a line of the list.
function card(item, list) {
  const card = make("article", "piece");
  card.dataset.id = item.id;
  card.classList.toggle("row", list || !item.hasPhoto);
  const link = make("a");
  link.href = "#eser-" + item.id;
  link.setAttribute("aria-label", workLabel(item));
  const wrap = make("div", "picture");
  if (item.hasPhoto) {
    const img = new Image();
    img.loading = "lazy";
    img.decoding = "async";
    img.src = "thumbs/" + item.id + ".webp";
    img.alt = workLabel(item);
    wrap.append(img);
  } else {
    card.classList.add("pending");
    wrap.textContent = item.no;
  }
  const caption = make("div", "label");
  const text = make("div");
  // A work without a photograph already shows its number in the picture box.
  if (item.hasPhoto) text.append(make("span", "work-number", number(item)));
  text.append(make("span", "work-name", title(item)));
  const info = [item.year, item.dimensions, !item.hasPhoto && list && t("pending")]
    .map(local).filter(Boolean).join(" · ");
  if (info) text.append(make("span", "work-extra", info));
  caption.append(text);
  if (local(item.price)) caption.append(make("span", "price", local(item.price)));
  link.append(wrap);
  const button = make("button", "save favorite");
  button.append($(".favorites-link .icon").cloneNode(true));
  updateFavorite(button, item);
  button.onclick = () => toggleFavorite(item);
  const footer = make("div", "piece-footer");
  footer.append(caption, button);
  card.append(link, footer);
  return card;
}
function renderGrid() {
  const items = galleryItems(onlyFavorites);
  $("#section-name").textContent = t(onlyFavorites ? "favorites" : "works");
  $("#total").textContent = items.length;
  $(".collection").classList.toggle("filtered", onlyFavorites);
  $("#all-works").hidden = !onlyFavorites;
  $("#empty").hidden = items.length > 0;
  updateCount();
  const fragment = document.createDocumentFragment();
  let pendingGroup;
  for (const item of items) {
    if (!item.hasPhoto && !listMode && !pendingGroup) {
      pendingGroup = make("section", "pending-group");
      pendingGroup.append(make("h3", "", t("pendingGroup")));
      fragment.append(pendingGroup);
    }
    (pendingGroup || fragment).append(card(item, listMode));
  }
  gallery.replaceChildren(fragment);
  gallery.classList.toggle("as-list", listMode);
  sheetReady = false;
  $("#print-list").hidden = !items.length;
  $("#grid-view").setAttribute("aria-pressed", !listMode);
  $("#list-view").setAttribute("aria-pressed", listMode);
}
function setView(list) {
  listMode = list;
  write("list", list);
  renderGrid();
}
$("#grid-view").onclick = () => setView(false);
$("#list-view").onclick = () => setView(true);
// The print button prints an A4 price list from either view (print rules in
// style.css). The list is a hidden copy of the works in catalogue order, built
// when it is needed: one page up to 17 lines, otherwise split evenly over two,
// the second starting with a short running heading.
function buildSheet() {
  const items = onlyFavorites ? works.filter(item => favorites.has(item.id)) : works;
  const lines = items.length > 17 ? Math.ceil(items.length / 2) : items.length;
  const pages = items.length > lines ? 2 : 1;
  const rows = items.map(item => card(item, true));
  if (pages > 1) {
    const next = make("p", "list-next", exhibition.artist + " · " + local(exhibition.title));
    next.append(make("span", "list-foot", "2 / 2"));
    rows.splice(lines, 0, next);
  }
  sheet.style.setProperty("--lines", lines);
  sheet.replaceChildren(make("p", "list-foot", "1 / " + pages), ...rows);
  sheet.querySelectorAll("img").forEach(img => { img.loading = "eager"; });
  sheetReady = true;
}
// Ctrl+P prints the list from the list view and the page as it is from the grid.
function listPrint() {
  const on = (sheetWanted || listMode) && !$("dialog[open]");
  if (on && !sheetReady) buildSheet();
  document.documentElement.classList.toggle("print-list", on);
}
window.addEventListener("beforeprint", listPrint);
window.addEventListener("afterprint", () => {
  sheetWanted = false;
  document.documentElement.classList.remove("print-list");
});
$("#print-list").onclick = async () => {
  if (!sheetReady) buildSheet();
  // The thumbnails of the hidden copy have to arrive before the page is printed.
  await Promise.all([document.fonts.ready, ...[...sheet.querySelectorAll("img")].map(img => img.decode().catch(() => {}))]);
  sheetWanted = true;
  listPrint();
  window.print();
};

// An <img> keeps painting its previous picture until the next file has arrived,
// which briefly shows the wrong work. A new element starts out empty.
function emptyImage(old) {
  const img = document.createElement("img");
  img.id = old.id;
  img.alt = "";
  img.draggable = old.draggable;
  old.replaceWith(img);
  return img;
}
// Show the grid thumbnail straight away, then the full photograph once it is ready.
let arriving;
function showPicture(item) {
  const view = $("#art-view");
  if ($("#art").dataset.work === (item.hasPhoto ? item.id : "")) {
    $("#art").alt = item.hasPhoto ? workLabel(item) : "";
    return;
  }
  const art = emptyImage($("#art"));
  art.dataset.work = item.hasPhoto ? item.id : "";
  view.classList.remove("loading", "empty");
  arriving = null;
  if (!item.hasPhoto) return;
  art.alt = workLabel(item);
  const src = fitting(item);
  const full = arriving = new Image();
  full.src = src;
  if (full.complete && full.naturalWidth) {
    art.src = src;
    return;
  }
  view.classList.add("loading", "empty");
  art.onload = () => view.classList.remove("empty");
  art.src = "thumbs/" + item.id + ".webp";
  const settle = shown => {
    if (arriving !== full) return;
    if (shown) art.src = src;
    view.classList.remove("loading", "empty");
  };
  full.decode().then(() => settle(true), () => settle(false));
}

// Keep the same set of works while swiping, even if a heart is removed.
function display(item) {
  if (!detail.open) {
    browsing = galleryItems(onlyFavorites && favorites.has(item.id));
  }
  if (!browsing.includes(item)) browsing = galleryItems(false);
  selected = item;
  $("#art-view").hidden = !item.hasPhoto;
  $("#photo-pending").hidden = item.hasPhoto;
  showPicture(item);
  $("#work-title").textContent = title(item);
  $("#work-medium").textContent = local(item.medium);
  $("#position").textContent = number(item);
  $("#previous").hidden = $("#next").hidden = browsing.length < 2;
  const facts = $("#facts");
  facts.replaceChildren();
  for (const key of ["year", "dimensions", "price"]) {
    const value = local(item[key]);
    if (!value) continue;
    const row = make("div");
    row.append(make("dt", "", t(key)), make("dd", "", value));
    facts.append(row);
  }
  $("#inquire").hidden = !exhibition.email;
  $("#inquire").href = "mailto:" + exhibition.email + "?subject=" + encodeURIComponent(number(item) + " — " + exhibition.artist);
  updateFavorite($("#detail-save"), item);
  document.title = workLabel(item) + " — " + exhibition.artist;
  if (!detail.open) detail.showModal();
  detail.scrollTop = 0;
}
function step(delta) {
  const index = (browsing.indexOf(selected) + delta + browsing.length) % browsing.length;
  const item = browsing[index];
  history.replaceState(history.state, "", "#eser-" + item.id);
  display(item);
}
$("#previous").onclick = () => step(-1);
$("#next").onclick = () => step(1);
$("#detail-save").onclick = () => toggleFavorite(selected);
detail.addEventListener("keydown", e => {
  if (e.key === "ArrowLeft") step(-1);
  if (e.key === "ArrowRight") step(1);
});
function swipe(el, next) {
  let start;
  el.addEventListener("touchstart", e => {
    start = e.touches.length === 1 ? e.touches[0] : null;
  }, { passive: true });
  el.addEventListener("touchend", e => {
    if (!start || e.touches.length) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > 1.6 * Math.abs(dy)) {
      if (e.cancelable) e.preventDefault();
      next(dx < 0 ? 1 : -1);
    }
  }, { passive: false });
}
swipe($("#cover-link"), d => showSlide(slide + d));
swipe($(".detail-visual"), step);

function showZoom() {
  if (!selected.hasPhoto) return;
  if (!zoom.open) zoom.showModal();
  const panel = $("#enlargement");
  const src = picture(selected);
  let img = $("#large");
  if (img.getAttribute("src") !== src) {
    img = emptyImage(img);
    panel.classList.add("loading");
  }
  img.alt = workLabel(selected);
  img.onerror = () => panel.classList.remove("loading");
  img.onload = () => {
    panel.classList.remove("loading");
    const fit = Math.min(panel.clientWidth / img.naturalWidth, panel.clientHeight / img.naturalHeight);
    const w = Math.max(img.naturalWidth, img.naturalWidth * fit * 2);
    img.style.width = w + "px";
    img.style.marginTop = Math.max(0, (panel.clientHeight - w * img.naturalHeight / img.naturalWidth) / 2) + "px";
    panel.scrollLeft = (panel.scrollWidth - panel.clientWidth) / 2;
    panel.scrollTop = (panel.scrollHeight - panel.clientHeight) / 2;
  };
  img.src = src;
}
const panel = $("#enlargement");
panel.onpointerdown = event => {
  if (event.pointerType !== "mouse") return;
  panel.setPointerCapture(event.pointerId);
  const x = panel.scrollLeft + event.clientX;
  const y = panel.scrollTop + event.clientY;
  panel.onpointermove = move => { panel.scrollTo(x - move.clientX, y - move.clientY); };
  panel.onlostpointercapture = () => { panel.onpointermove = null; };
};
$("#art-view").onclick = () => {
  history.pushState({ ...history.state, zoom: true }, "", location.hash);
  showZoom();
};
$("#shrink").onclick = () => history.back();
zoom.oncancel = e => { e.preventDefault(); history.back(); };

// Hash links work on file URLs and under a GitHub Pages repository prefix.
function updateVisit() {
  const visiting = location.hash === "#bilgi";
  $("#bilgi").hidden = !visiting;
  $(".hero").hidden = $("#eserler").hidden = visiting;
  if (!visiting) return;
  document.title = t("info") + " — " + mainTitle();
  const pin = encodeURIComponent(exhibition.mapPoint);
  $("#directions").href = "https://www.google.com/maps/dir/?api=1&destination=" + pin;
  const map = $("#map");
  map.title = local(exhibition.venue) + " · " + local(exhibition.campus);
  const src = "https://www.google.com/maps?q=" + pin + "&z=16&output=embed&hl=" + lang;
  if (map.src !== src) map.src = src;
}
function navigate(hash) {
  const item = byId(hash.match(/^#eser-(\d+)$/)?.[1]);
  if (item) {
    history.pushState({ panel: true, favorites: onlyFavorites }, "", hash);
    display(item);
    return;
  }
  if (location.hash !== hash) history.pushState({}, "", hash);
  route();
  if (hash === "#bilgi") $("#bilgi").focus({ preventScroll: true });
  if (hash === "#sergi" || hash === "#bilgi") window.scrollTo({ top: 0 });
  else $("#eserler").scrollIntoView();
}
function markSection() {
  const visiting = !$("#bilgi").hidden;
  const inWorks = !visiting && $("#eserler").getBoundingClientRect().top <= $(".mast").offsetHeight + 35;
  $(".visit-link").classList.toggle("current", visiting);
  $(".top-link").classList.toggle("current", !inWorks && !visiting);
  $(".works-link").classList.toggle("current", inWorks && !onlyFavorites);
  $(".favorites-link").classList.toggle("current", inWorks && onlyFavorites);
}
function route() {
  const item = routeId();
  if (!history.state?.zoom && zoom.open) zoom.close();
  const filtered = location.hash === "#favoriler" || !!(item && history.state?.favorites);
  if (onlyFavorites !== filtered) {
    onlyFavorites = filtered;
    renderGrid();
  }
  if (item) {
    if (item !== selected || !detail.open) display(item);
    if (history.state?.zoom) showZoom();
  } else {
    if (detail.open) detail.close();
    document.title = mainTitle();
    selected = null;
  }
  updateVisit();
  markSection();
}
function closeDetail() {
  if (history.state?.panel) history.back();
  else {
    const link = gallery.querySelector('[data-id="' + selected.id + '"] a');
    history.replaceState({}, "", "#eserler");
    route();
    link?.focus({ preventScroll: true });
    link?.scrollIntoView({ block: "center", behavior: "instant" });
  }
}
$("#close").onclick = closeDetail;
detail.oncancel = e => { e.preventDefault(); closeDetail(); };
$("#all-works").onclick = () => navigate("#eserler");
document.addEventListener("click", e => {
  const a = e.target.closest("a[href^='#']");
  if (!a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  navigate(a.hash);
  if (a.classList.contains("skip")) $("#eserler").focus({preventScroll: true});
});
window.addEventListener("scroll", markSection, { passive: true });
// Focus rings show only while the keyboard is in use (see style.css).
window.addEventListener("keydown", e => {
  if (!e.metaKey && !e.ctrlKey && !e.altKey) document.documentElement.classList.add("keyboard");
}, true);
window.addEventListener("pointerdown", () => document.documentElement.classList.remove("keyboard"), true);
window.addEventListener("popstate", route);
translate();
route();
if (location.hash === "#favoriler" || location.hash === "#eserler") {
  $("#eserler").scrollIntoView({ behavior: "instant" });
}
