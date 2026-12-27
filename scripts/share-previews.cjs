// Regenerate static chat previews after changing photos, names or the public URL.
// Requires Node, Playwright and Chrome. Run `node scripts/share-previews.cjs`
// and commit the generated pages with the gallery. GitHub Pages needs no build.
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");
const site = "https://bulukutlu.github.io/ozgen-sergi/";
const docs = path.resolve(__dirname, "../docs");
const home = path.join(docs, "index.html");

function escapeHtml(text) {
  return text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
}

function metadata(route, title, description, image) {
  const fields = {
    type: "website", title, description, url: site + route,
    image: site + image, "image:type": "image/jpeg",
    "image:width": "1200", "image:height": "630", "image:alt": title
  };
  return Object.entries(fields).map(([key, value]) =>
    '  <meta property="og:' + key + '" content="' + escapeHtml(value) + '">'
  ).join("\n");
}

// Crawlers see metadata without JavaScript. People open the regular gallery
// with the requested painting and language, retaining the original back button.
function entry(route, item, title, tags) {
  const dir = path.join(docs, route);
  fs.mkdirSync(dir, { recursive: true });
  const target = item ? "../../?lang=tr#eser-" + item.id : "../?lang=en";
  const redirect = item
    ? 'const lang = new URLSearchParams(location.search).get("lang") === "en" ? "en" : "tr";\n    location.replace("../../?lang=" + lang + "#eser-' + item.id + '");'
    : 'location.replace("../?lang=en");';
  fs.writeFileSync(path.join(dir, "index.html"), `<!doctype html>
<html lang="${item ? "tr" : "en"}">
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(title)}</title>
${tags}
  <script>
    ${redirect}
  </script>
</head>
<body><a href="${target}">${escapeHtml(title)}</a></body>
</html>
`);
}

async function build() {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    await page.goto(pathToFileURL(home).href);
    const { artist, title, cover, catalogue, dates, venue, kind } = await page.evaluate(() => ({
      ...exhibition, cover: featured[0], catalogue: works
    }));
    // Reuse the gallery fonts, signature, original photographs and framing rules.
    await page.evaluate(() => {
      document.body.innerHTML = `<main class="card">
        <section><p class="eyebrow"></p><h1></h1><p id="show-title"></p><p class="caption"></p><p class="venue-name"></p></section>
        <div class="picture"><img alt=""></div>
        <div class="monogram"><img src="signature.svg" alt=""></div>
      </main>`;
    });
    await page.addStyleTag({ content: `
      .card { display:grid; grid-template-columns:570px 630px; height:630px; background:#f3efe6; }
      .card section { padding:58px; display:flex; flex-direction:column; justify-content:center; }
      .card .eyebrow { font-size:18px; letter-spacing:.14em; }
      .card h1 { font-size:111px; line-height:1; margin:24px 0 22px -4px; }
      .card #show-title { font-size:56px; }
      .card .caption { font:650 28px/1.2 Manrope; letter-spacing:-.025em; margin-top:30px; padding-top:20px; border-top:2px solid #cfc9be; }
      .card .venue-name { font-size:24px; margin-top:4px; }
      .card .picture { overflow:hidden; }
      .card .picture img { width:auto; height:auto; }
      .card .picture img[src$="/01.webp"] { clip-path:ellipse(46% 47.85% at 49.28% 50.2%); }
      .card .monogram { display:grid; place-items:center; background:#e9decf; }
      .monogram img { width:395px; }
    ` });
    async function card(file, item, language = "tr") {
      await page.evaluate(async ({ artist, title, item, cover, dates, venue, kind, language }) => {
        const art = item || cover;
        document.documentElement.lang = language;
        document.querySelector(".eyebrow").textContent = kind[language];
        document.querySelector("#show-title").textContent = title;
        const name = document.querySelector("h1");
        name.textContent = artist;
        document.querySelector(".caption").textContent = item ? item.no + "  ·  " + item.title.tr : dates[language];
        document.querySelector(".venue-name").textContent = item ? "" : venue[language];
        document.querySelector(".picture").hidden = !art.hasPhoto;
        document.querySelector(".monogram").hidden = art.hasPhoto;
        if (art.hasPhoto) document.querySelector(".picture img").src = "paintings/" + art.id + ".webp";
        await Promise.all([...document.images].filter(i => i.src).map(i => i.decode()));
        await document.fonts.ready;
      }, { artist, title, cover, item, dates, venue, kind, language });
      const jpeg = await page.screenshot({ type: "jpeg", quality: 92 });
      if (jpeg.length > 590000) throw new Error("Preview too large: " + file);
      fs.writeFileSync(path.join(docs, file), jpeg);
    }
    await card("exhibition.jpg", null);
    const heading = title + " — " + artist;
    const tags = metadata("", heading, dates.tr + " · " + venue.tr, "exhibition.jpg");
    const html = fs.readFileSync(home, "utf8");
    fs.writeFileSync(home, html.replace(/<!-- Exhibition preview -->[\s\S]*?<!-- End exhibition preview -->/,
      "<!-- Exhibition preview -->\n" + tags + "\n  <!-- End exhibition preview -->"));
    entry("en/", null, heading, metadata("en/", heading, dates.en + " · " + venue.en, "en/exhibition.jpg"));
    await card("en/exhibition.jpg", null, "en");
    for (const item of catalogue) {
      const route = "eser/" + item.id + "/";
      const work = item.title.tr + " — " + artist;
      const caption = [title, "№ " + item.no, item.dimensions].join(" · ");
      entry(route, item, work, metadata(route, work, caption, route + "card.jpg"));
      await card(route + "card.jpg", item);
    }
    console.log("Generated exhibition and " + catalogue.length + " artwork previews.");
  } finally {
    await browser.close();
  }
}
build().catch(error => { console.error(error); process.exitCode = 1; });
