// The public exhibition information. Empty fields stay off the page.
const exhibition = {
  artist: "Özgen Ulukutlu",
  title: "Hambeles Ağacı",
  kind: { tr: "Kişisel Resim Sergisi", en: "Solo Painting Exhibition" },
  dates: { tr: "24 Şubat – 26 Mart 2027", en: "24 February – 26 March 2027" },
  opening: { tr: "24 Şubat 2027, 15.00", en: "24 February 2027, 15:00" },
  venue: { tr: "İstanbul Kültür Üniversitesi", en: "İstanbul Kültür University" },
  campus: { tr: "Bakırköy Yerleşkesi · Ataköy Binası", en: "Bakırköy Campus · Ataköy Building" },
  gallery: { tr: "İKÜSAG Sergi Salonu", en: "İKÜSAG Art Gallery" },
  address: "Ataköy 7-8-9-10. Kısım Mah., E-5 Karayolu No. 14/A, 34158 Bakırköy, İstanbul",
  mapPoint: "40.991224,28.832048",
  email: "",
  featured: ["06", "18", "03", "08", "12"]
};

const canvas = { tr: "TUVAL ÜZERİNE YAĞLI BOYA", en: "Oil on canvas" };
const hardboard = { tr: "DURALİT ÜZERİNE YAĞLI BOYA", en: "Oil on hardboard" };

// Catalogue number, permanent link / photo ID, artist's title, size, price in TL,
// optional photo availability and medium. IDs 01–25 match the original photos.
// For a new photograph, add both WebP files under the reserved ID and set true.
// Keep IDs stable so older QR codes, shared links and favorites still work.
const works = [
  [ 1, "26", "Soyut Kompozisyon", "85 × 175 cm", 48000, false],
  [ 2, "27", "Soyut Kompozisyon", "85 × 175 cm", 48000, false],
  [ 3, "03", "Şehir Soyutlama", "85 × 125 cm", 45000],
  [ 4, "28", "Şehir Soyutlama", "105 × 105 cm", 45000, false],
  [ 5, "02", "Güneş Soyutlama", "120 × 140 cm", 40000],
  [ 6, "01", "Hambeles Ağacı", "Ø 80 cm", 38000],
  [ 7, "04", "Soyut Kompozisyon", "70 × 140 cm", 38000],
  [ 8, "09", "Soyut Kompozisyon", "80 × 110 cm", 35000],
  [ 9, "08", "Çoban Yıldızı", "90 × 90 cm", 32000],
  [10, "29", "Güneş Soyutlama", "90 × 90 cm", 32000, false],
  [11, "05", "Soyut Kompozisyon", "90 × 90 cm", 28000],
  [12, "06", "Soyut Kompozisyon", "90 × 90 cm", 28000],
  [13, "07", "Soyut Kompozisyon", "90 × 90 cm", 28000],
  [14, "30", "Soyut Kompozisyon", "80 × 80 cm", 25000, false],
  [15, "31", "Afrika Güneşi", "100 × 100 cm", 25000, false, hardboard],
  [16, "32", "Güneş Soyutlama", "70 × 100 cm", 25000, false],
  [17, "13", "Dönence", "60 × 90 cm", 22000],
  [18, "12", "Soyut Kompozisyon", "60 × 90 cm", 22000],
  [19, "10", "Soyut Kompozisyon", "50 × 80 cm", 18000],
  [20, "11", "Soyut Kompozisyon", "50 × 80 cm", 18000],
  [21, "14", "Güneş Soyutlama", "50 × 80 cm", 18000],
  [22, "15", "Güneş Soyutlama", "50 × 80 cm", 18000],
  [23, "17", "Şehir Soyutlama", "60 × 60 cm", 16000],
  [24, "18", "Çiçek Soyutlama", "60 × 60 cm", 16000],
  [25, "16", "Pencere Soyutlama", "50 × 70 cm", 15000],
  [26, "33", "Pencere Soyutlama", "50 × 70 cm", 15000, false],
  [27, "19", "Soyut Kompozisyon", "50 × 70 cm", 15000],
  [28, "20", "Soyut Kompozisyon", "50 × 70 cm", 15000],
  [29, "21", "Soyut Kompozisyon", "50 × 70 cm", 15000],
  [30, "22", "Soyut Kompozisyon", "50 × 70 cm", 15000],
  [31, "34", "Soyut Kompozisyon", "50 × 70 cm", 15000, false],
  [32, "24", "Çiçek Soyutlama", "50 × 70 cm", 15000],
  [33, "25", "Soyut Kompozisyon", "50 × 40 cm", 10000],
  [34, "23", "Şehir Soyutlama", "30 × 40 cm", 10000]
].map(([no, id, title, dimensions, tl, hasPhoto = true, medium = canvas]) => ({
  no: String(no).padStart(2, "0"), id, title, dimensions, hasPhoto, medium,
  price: { tr: tl.toLocaleString("tr-TR") + " TL", en: "TRY " + tl.toLocaleString("en-US") }
}));
