// Edit the public exhibition information here. Empty fields stay off the page.
// Use a string for both languages or { tr: "...", en: "..." } for translations.
const exhibition = {
  artist: "Özgen Ulukutlu",
  title: { tr: "Kişisel Resim Sergisi", en: "Solo Painting Exhibition" },
  dates: "",
  venue: "",
  email: "",
  featured: ["06", "18", "03", "08", "12"]
};

// Each two-digit ID matches its image in paintings/ and thumbs/.
// The descriptions identify what is visible. They are not painting titles.
const artworks = [
  ["01", "Yeşil ve turkuaz fırça izleriyle kaplı dairenin içinde turuncu dokunuşlar.", "Orange accents among green and turquoise strokes on a circular surface."],
  ["02", "Hardal sarısı zemin üzerinde, renkli bir merkezin çevresinde kiremit ve kahverengi halkalar.", "Rust and brown rings around a multicolored center on an ochre field."],
  ["03", "Turkuaz çizgiler ve iki kızıl daireyle kesişen kırmızı, turuncu ve kahverengi dörtgenler.", "Red, orange and brown rectangles crossed by turquoise lines, with two red circles above."],
  ["04", "Soluk pembe, yeşil ve sarı tonlarında yan yana dizilmiş çiçek biçimleri.", "A row of flower-like forms in muted pink, green and yellow."],
  ["05", "Kırmızı ve mavi yüzeyleri ayıran koyu çizgiler, merkezde altın rengi parçalar.", "Dark lines divide red and blue shapes around flecks of gold in the center."],
  ["06", "Koyu mavi ve turuncu çizgilerin arasında üç altın rengi form.", "Three golden shapes between deep blue and orange lines."],
  ["07", "Turkuaz şeritlerle ayrılan renkli bölmelerin ortasında altın sarısı dörtgenler.", "Golden rectangles surrounded by colorful panels divided by turquoise bands."],
  ["08", "Koyu kırmızı ve petrol mavisi katmanların arasında bakır rengi yüzeyler.", "Copper-colored shapes between layers of dark red and teal."],
  ["09", "Bordo ve mavi zemin üzerinde, aşağı doğru büyüyen üç daire içinde ince çizgiler.", "Three circles of tangled lines grow larger from top to bottom on a burgundy and blue ground."],
  ["10", "Mavi ve kırmızı dikey izlerin önünde ışığı yansıtan altın rengi parçalar.", "Reflective golden fragments against vertical blue and red marks."],
  ["11", "Koyu turkuaz ve bakır tonlarındaki kıvrımların ortasında altın rengi bir alan.", "A golden patch surrounded by curving strokes of deep turquoise and copper."],
  ["12", "Kırmızı zeminde ince mavi ve turuncu çizgilerden oluşan iki daire ve altta yansımaları.", "Two circles of fine blue and orange lines with reflections below, set against red."],
  ["13", "Mavi, sarı ve turuncu katmanlar arasında, siyah çizgilerle örtülü kırmızı bir daire.", "A red circle overlaid with black lines amid blue, yellow and orange layers."],
  ["14", "Kırmızı halkalarla dolu parlak bir merkezden yayılan mavi ve mor ışınlar.", "Blue and violet rays radiate from a luminous center filled with red loops."],
  ["15", "Turuncu dairenin çevresinde dışa uzanan kırmızı, mor ve siyah çizgiler.", "Red, purple and black lines radiate from an orange circle."],
  ["16", "Ahşap çerçevenin içinde dokulu mavi, sarı ve turuncu renk blokları.", "Blocks of textured blue, yellow and orange in a wooden frame."],
  ["17", "Koyu çizgiler arasına dağılmış turkuaz, pembe ve kehribar rengi küçük dörtgenler.", "Small turquoise, pink and amber rectangles scattered between dark lines."],
  ["18", "Dikey yeşil ve mavi izlerin üzerinde pembe, turuncu ve mor kıvrımlar.", "Pink, orange and violet curves above vertical strokes of green and blue."],
  ["19", "Sarı ve kırmızı bölmeleri kesen lacivert çizgiler, merkezde dokulu bir leke.", "Navy lines cross yellow and red shapes around a textured patch in the center."],
  ["20", "Turkuaz, gri ve kırmızı dokuların üzerinde koyu mavi fırça izlerinden bir halka.", "A ring of deep blue brushstrokes over turquoise, gray and red textures."],
  ["21", "Koyu gri zeminde üstü sarı, altı yeşil bir daire.", "A circle divided into a yellow upper half and a green lower half on dark gray."],
  ["22", "Koyu zemin üzerinde, renkli küçük fırça izleriyle çevrili turuncu bir daire.", "An orange circle edged with short, multicolored marks on a dark ground."],
  ["23", "Mor ve mavi çizgilerle bölünmüş yüzeyler arasında turuncu ve sarı dörtgenler.", "Orange and yellow rectangles between areas divided by purple and blue lines."],
  ["24", "Turuncu ve mavi zemin üzerinde, koyu bir kütleye dağılmış sarı, kırmızı ve mavi izler.", "Yellow, red and blue marks scattered across a dark shape on a blue and orange ground."],
  ["25", "Mavi zemin üzerinde turuncu kıvrımlar ve çevreye yayılan ince çizgiler.", "Curling orange strokes and fine radiating lines across a blue ground."]
].map(([id, tr, en]) => ({ id, description: { tr, en } }));

// Key only by permanent artwork number. Add details as they become available.
// "01": { title: { tr: "...", en: "..." }, year: "", medium: { tr: "...", en: "..." }, dimensions: "", price: "" },
const artworkDetails = {
  "01": { title: "", year: "", medium: "", dimensions: "", price: "" },
  "02": { title: "", year: "", medium: "", dimensions: "", price: "" },
  "03": { title: "", year: "", medium: "", dimensions: "", price: "" },
  "04": { title: "", year: "", medium: "", dimensions: "", price: "" },
  "05": { title: "", year: "", medium: "", dimensions: "", price: "" },
  "06": { title: "", year: "", medium: "", dimensions: "", price: "" },
  "07": { title: "", year: "", medium: "", dimensions: "", price: "" },
  "08": { title: "", year: "", medium: "", dimensions: "", price: "" },
  "09": { title: "", year: "", medium: "", dimensions: "", price: "" },
  "10": { title: "", year: "", medium: "", dimensions: "", price: "" },
  "11": { title: "", year: "", medium: "", dimensions: "", price: "" },
  "12": { title: "", year: "", medium: "", dimensions: "", price: "" },
  "13": { title: "", year: "", medium: "", dimensions: "", price: "" },
  "14": { title: "", year: "", medium: "", dimensions: "", price: "" },
  "15": { title: "", year: "", medium: "", dimensions: "", price: "" },
  "16": { title: "", year: "", medium: "", dimensions: "", price: "" },
  "17": { title: "", year: "", medium: "", dimensions: "", price: "" },
  "18": { title: "", year: "", medium: "", dimensions: "", price: "" },
  "19": { title: "", year: "", medium: "", dimensions: "", price: "" },
  "20": { title: "", year: "", medium: "", dimensions: "", price: "" },
  "21": { title: "", year: "", medium: "", dimensions: "", price: "" },
  "22": { title: "", year: "", medium: "", dimensions: "", price: "" },
  "23": { title: "", year: "", medium: "", dimensions: "", price: "" },
  "24": { title: "", year: "", medium: "", dimensions: "", price: "" },
  "25": { title: "", year: "", medium: "", dimensions: "", price: "" }
};
