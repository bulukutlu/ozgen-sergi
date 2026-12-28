"use strict";

// Use the published directory, including a GitHub Pages project prefix.
// Local previews can use an explicitly supplied public URL instead.
function publicDirectory(address) {
  try {
    const url = new URL(address);
    const host = url.hostname.toLowerCase().replace(/\.$/, "");
    if (url.protocol !== "https:" || url.username || url.password ||
        !host.includes(".") || host.endsWith(".local") || host.endsWith(".localhost") ||
        /^[\d.]+$/.test(host) || ["github.com", "www.github.com"].includes(host)) return "";
    url.hash = "";
    url.search = "";
    url.pathname = url.pathname.replace(/\/index\.html?$/i, "/").replace(/\/?$/, "/");
    return url.href;
  } catch {
    return "";
  }
}

const liveDirectory = publicDirectory(location.href);
const sharing = $("#sharing");
const localSetup = $("#local-setup");
const publicInput = $("#public-url");
const linkField = $("#share-url");
const qrImage = $("#qr");
const shareStatus = $("#result");
let shareItem;
let previewDirectory = liveDirectory ? "" : publicDirectory(read("shareDirectory", ""));

function whatsappLink(base, item) {
  // A fragment alone can't identify a painting to a link preview crawler.
  // Each static preview opens the matching #eser link in the gallery.
  const url = new URL(item ? "eser/" + item.id + "/" : lang === "en" ? "en/" : "", base);
  const show = local(exhibition.title);
  const lines = [];
  if (item) {
    if (lang === "en") url.searchParams.set("lang", lang);
    const medium = local(item.medium);
    const technique = medium[0] + medium.slice(1).toLocaleLowerCase(lang);
    lines.push("*" + title(item) + "* · " + number(item),
      "_" + exhibition.artist + " · " + show + "_", "",
      [technique, local(item.dimensions), item.year].filter(Boolean).join(" · "));
  } else {
    lines.push("*" + show + "*", "_" + exhibition.artist + " · " + local(exhibition.kind) + "_", "",
      "*" + local(exhibition.dates) + "*", t("opening") + " · " + local(exhibition.opening), "",
      local(exhibition.venue), local(exhibition.campus), local(exhibition.gallery), "");
    lines.push(t("invitation").replace("{count}", works.length));
  }
  lines.push(url.href);
  return "https://wa.me/?text=" + encodeURIComponent(lines.join("\n"));
}

function setDestination(base) {
  const ready = $("#share-ready");
  shareStatus.textContent = "";
  ready.hidden = true;
  qrImage.hidden = true;
  qrImage.removeAttribute("src");
  linkField.value = "";
  $("#flyer-scan").textContent = "";
  $("#download-qr").removeAttribute("href");
  $("#whatsapp").removeAttribute("href");
  if (!base) return;

  // The link and the WhatsApp message lead to the shared painting. The printed
  // QR code always opens the exhibition, so any flyer can invite people to it.
  const show = new URL(base);
  if (lang === "en") show.searchParams.set("lang", lang);
  const url = new URL(base);
  if (shareItem || lang === "en") url.searchParams.set("lang", lang);
  if (shareItem) url.hash = "eser-" + shareItem.id;

  try {
    // The QR library adds a four-module white margin around the symbol.
    const code = qrcode(0, "Q");
    code.addData(show.href);
    code.make();
    const svg = code.createSvgTag({ cellSize: 12 });
    qrImage.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    $("#download-qr").href = qrImage.src;
    $("#download-qr").download = "ozgen-sergi-qr.svg";
    qrImage.hidden = false;
  } catch {
    shareStatus.textContent = t("qrFailed");
  }
  linkField.value = url.href;
  $("#whatsapp").href = whatsappLink(base, shareItem);
  $("#flyer-scan").textContent = t("scanPage");
  $("#print").hidden = $("#download-qr").hidden = qrImage.hidden;
  $("#send").hidden = typeof navigator.share !== "function";
  ready.hidden = false;
}

function openShare(item = null) {
  shareItem = item;
  const art = item || byId(exhibition.flyer) || featured[slide];
  $("#sharing-title").textContent = t(item ? "shareWork" : "sharePage");
  // A phone has not fetched the full photograph yet, so start from an empty
  // image rather than leave the last flyer's painting in place meanwhile.
  let image = $("#flyer-art");
  if (art.hasPhoto && image.getAttribute("src") !== picture(art)) image = emptyImage(image);
  image.hidden = !art.hasPhoto;
  $("#flyer-work").hidden = art.hasPhoto;
  if (art.hasPhoto) {
    image.src = picture(art);
    image.alt = workLabel(art);
  } else {
    image.removeAttribute("src");
    $("#flyer-work").textContent = title(art);
  }
  const details = item
    ? [item.hasPhoto ? workLabel(item) : number(item), local(item.medium), local(item.dimensions), item.year]
    : [];
  $("#flyer-meta").textContent = details.filter(Boolean).join(" · ");
  localSetup.hidden = !!liveDirectory;
  publicInput.value = previewDirectory;
  $("#url-message").textContent = t(previewDirectory ? "checkUrl" : "setup");
  setDestination(liveDirectory || previewDirectory);
  sharing.showModal();
  sharing.scrollTop = 0;
}

$("#share-page").onclick = () => openShare();
$("#share").onclick = () => openShare(selected);
$("#share-close").onclick = () => sharing.close();
sharing.addEventListener("click", event => {
  if (event.target !== sharing) return;
  const r = sharing.getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right ||
      event.clientY < r.top || event.clientY > r.bottom) sharing.close();
});
window.addEventListener("popstate", () => { if (sharing.open) sharing.close(); });

publicInput.oninput = () => {
  // Never let a previous URL stay printable while a new one is being entered.
  previewDirectory = "";
  write("shareDirectory", "");
  setDestination("");
  $("#url-message").textContent = t("setup");
};
$("#url-form").onsubmit = e => {
  e.preventDefault();
  previewDirectory = publicDirectory(publicInput.value.trim());
  setDestination(previewDirectory);
  if (!previewDirectory) {
    $("#url-message").textContent = t("invalidUrl");
    publicInput.focus();
    return;
  }
  publicInput.value = previewDirectory;
  write("shareDirectory", previewDirectory);
  $("#url-message").textContent = t("checkUrl");
};
linkField.onclick = () => linkField.select();
async function copyUrl() {
  try {
    await navigator.clipboard.writeText(linkField.value);
    shareStatus.textContent = t("copied");
  } catch {
    linkField.focus();
    linkField.select();
    shareStatus.textContent = t("manual");
  }
}
$("#copy").onclick = copyUrl;
$("#send").onclick = async () => {
  try {
    await navigator.share({
      title: shareItem ? workLabel(shareItem) + " — " + exhibition.artist : mainTitle(),
      url: linkField.value
    });
  } catch (err) {
    if (err.name !== "AbortError") await copyUrl();
  }
};
$("#print").onclick = async () => {
  try {
    const image = $("#flyer-art");
    await Promise.all([document.fonts.ready, image.hidden || image.decode(), qrImage.decode()]);
    if (sharing.open && !qrImage.hidden) window.print();
  } catch {
    shareStatus.textContent = t("printFailed");
  }
};
