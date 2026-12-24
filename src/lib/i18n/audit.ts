import type { AuditCheck, AuditMetric, ReportPayload, Recommendation } from "@/lib/types";
import type { Language } from "@/lib/preferences";
import type { MessageKey } from "./messages";
import { categoryLabel, message } from "./shared";

/** Malay presentation text for stable engine IDs; source evidence stays unchanged. */
const CHECK_TEXT: Record<string, readonly [label: string, fix: string, why: string, impact: string]> = {
  ttfb: ["Masa respons pelayan", "Tambah baik cache pelayan, gunakan CDN berhampiran pengunjung dan kurangkan kerja backend pada laluan kritikal.", "Bait pertama yang perlahan melambatkan setiap langkah paparan berikutnya.", "Paparan awal lebih pantas dan rasa respons yang lebih baik."],
  "html-weight": ["Saiz muatan HTML", "Buang penandaan sebaris yang tidak digunakan dan tunda kandungan tidak kritikal ke permintaan lain.", "Dokumen HTML besar melambatkan penghuraian dan menambah masa pemindahan.", "Kos pemindahan lebih rendah dan kandungan dipaparkan lebih awal."],
  compression: ["Pemampatan respons", "Dayakan pemampatan Brotli atau gzip untuk HTML dan aset teks pada pelayan atau CDN.", "Pemampatan mengurangkan bait yang dipindahkan melalui rangkaian dengan ketara.", "Muatan lebih kecil, khususnya pada sambungan mudah alih."],
  "cache-control": ["Dasar cache pelayar", "Tetapkan dasar Cache-Control yang jelas untuk HTML dan aset beralamat hash kekal.", "Peraturan cache yang jelas membolehkan pelayar mengelakkan permintaan rangkaian yang tidak perlu.", "Lawatan berulang lebih pantas dan beban pelayan asal berkurang."],
  "render-blocking": ["Skrip pengepala penghalang paparan", "Tambah defer atau async pada skrip tidak kritikal atau pindahkan sebelum tag penutup body.", "Skrip penghalang penghurai menghentikan paparan HTML sehingga ia dimuat turun dan dilaksanakan.", "Paparan awal lebih pantas dan sekatan bebenang utama berkurang."],
  "third-party": ["Jejak skrip pihak ketiga", "Audit tag pihak ketiga dan muatkan hanya vendor penting, sebaik-baiknya secara async.", "Setiap hos pihak ketiga menambah ketidakpastian DNS, sambungan dan pelaksanaan.", "Masa muat lebih konsisten dan pendedahan privasi berkurang."],
  "resource-hints": ["Petunjuk keutamaan sumber", "Prasambung ke origin kritikal dan pramuat imej utama atau fon utama.", "Petunjuk membantu pelayar memulakan permintaan penting lebih awal.", "Peningkatan kecil tetapi konsisten pada masa laluan kritikal."],
  "lazy-images": ["Pemuatan imej di luar skrin", 'Tambah loading="lazy" pada imej bukan utama dan kekalkan imej utama dimuat segera.', "Menangguhkan imej di luar skrin menjimatkan jalur lebar untuk kandungan kelihatan.", "Pemindahan awal berkurang dan kandungan kelihatan dipaparkan lebih pantas."],
  title: ["Tag tajuk", "Tulis tajuk unik dan deskriptif antara 30 hingga 60 aksara.", "Tajuk ialah label utama dalam hasil carian dan tab pelayar.", "Perkaitan dan kadar klik daripada carian bertambah baik."],
  "meta-description": ["Perihalan meta", "Tambah perihalan meta unik sekitar 120–160 aksara yang meringkaskan halaman.", "Perihalan sering menjadi petikan hasil carian.", "Senarai carian lebih bermaklumat."],
  canonical: ["URL kanonikal", "Tambah pautan kanonikal yang merujuk halaman sendiri pada setiap halaman boleh indeks.", "Kanonikal menyatukan URL pendua dan melindungi isyarat kedudukan.", "Pengindeksan URL pilihan lebih kemas."],
  h1: ["Satu pengepala utama", "Gunakan satu H1 yang menyatakan topik utama halaman.", "Satu H1 memberi enjin gelintar dan teknologi bantuan subjek halaman yang jelas.", "Struktur dokumen dan perkaitan topik lebih jelas."],
  "heading-order": ["Hierarki pengepala", "Mulakan dengan H1 dan turun melalui H2/H3 tanpa melangkau aras.", "Susunan pengepala konsisten membantu imbasan dan pemahaman semantik.", "Kebolehcapaian dan pemahaman kandungan lebih baik."],
  indexability: ["Arahan kebolehindeksan", "Buang noindex daripada halaman yang sepatutnya muncul dalam hasil carian.", "Arahan noindex menghalang halaman daripada diindeks.", "Memulihkan keterlihatan carian organik."],
  language: ["Bahasa dokumen", 'Isytiharkan bahasa dokumen, contohnya <html lang="ms">.', "Metadata bahasa menentukan sebutan pembaca skrin dan sasaran wilayah.", "Teknologi bantuan dan penyetempatan lebih tepat."],
  "social-preview": ["Metadata pratonton sosial", "Tambah tag og:title, og:description, og:image dan twitter:card.", "Tag ini mengawal paparan pautan apabila dikongsi.", "Pratonton sosial lebih menarik dan dipercayai."],
  "structured-data": ["Data berstruktur", "Tambah JSON-LD schema.org yang sesuai, seperti Organization atau Article.", "Data berstruktur membantu enjin gelintar mentafsir entiti pada halaman.", "Layak untuk paparan carian dipertingkat."],
  "internal-links": ["Graf pautan dalaman", "Pautkan secara kontekstual ke halaman berkaitan menggunakan teks pautan deskriptif.", "Pautan dalaman mengagihkan kebolehtemuan dan membantu pengunjung bernavigasi.", "Kebolehrangkak dan penglibatan lebih mendalam bertambah baik."],
  "robots-txt": ["Ketersediaan robots.txt", "Terbitkan robots.txt yang sah pada akar laman dan rujuk peta laman anda di dalamnya.", "Arahan rangkakan memberi panduan jelas kepada enjin gelintar.", "Rangkakan lebih konsisten."],
  sitemap: ["Ketersediaan peta laman XML", "Terbitkan peta laman XML terkini dan hantarnya dalam Search Console.", "Peta laman membantu enjin gelintar menemukan halaman penting.", "Halaman baharu dan dikemas kini ditemukan lebih cepat."],
  "alt-text": ["Teks alternatif imej", 'Tambah alt deskriptif untuk imej bermaklumat dan alt="" untuk imej hiasan.', "Pembaca skrin dan enjin gelintar bergantung pada teks alt untuk memahami imej.", "Akses lebih luas dan konteks imej lebih kukuh."],
  "form-labels": ["Label kawalan borang", "Kaitkan setiap input dengan <label> yang kelihatan atau aria-label.", "Kawalan tanpa label tidak dapat diumumkan dengan tepat oleh teknologi bantuan.", "Borang boleh digunakan oleh pengunjung papan kekunci dan pembaca skrin."],
  "action-names": ["Nama tindakan interaktif", "Berikan teks kelihatan, aria-label atau alt deskriptif untuk kawalan ikon sahaja.", "Kawalan tanpa nama mengelirukan pengguna pembaca skrin.", "Navigasi lebih jelas untuk semua."],
  landmarks: ["Mercu tanda semantik", "Gunakan elemen header, nav, main dan footer untuk menentukan kawasan halaman.", "Mercu tanda membolehkan teknologi bantuan melompat terus ke kawasan halaman.", "Navigasi papan kekunci dan pembaca skrin lebih pantas."],
  "skip-link": ["Pautan langkau ke kandungan", "Tambah pautan langkau yang kelihatan kepada papan kekunci dan menyasarkan kawasan kandungan utama.", "Pautan langkau membolehkan pengguna papan kekunci melangkau navigasi berulang.", "Kos interaksi lebih rendah untuk pengguna papan kekunci."],
  "anchor-text": ["Teks pautan deskriptif", "Gantikan teks pautan generik dengan nama destinasi atau tindakan.", "Senarai pautan dibaca di luar konteks dalam teknologi bantuan.", "Kandungan lebih mudah dinavigasi oleh semua pengguna."],
  "contrast-manual": ["Kontras warna (semakan manual)", "", "", ""],
  https: ["Penyampaian HTTPS", "Sajikan semua halaman melalui HTTPS dan lencongkan trafik HTTP ke origin selamat.", "Trafik tidak disulitkan boleh dibaca atau diubah semasa penghantaran.", "Data pengguna dilindungi dan isyarat kepercayaan pelayar dikekalkan."],
  hsts: ["HTTP Strict Transport Security", "Hantar Strict-Transport-Security dengan max-age panjang setelah HTTPS stabil.", "HSTS menghalang serangan turun taraf protokol pada lawatan berulang.", "Jaminan pengangkutan lebih kukuh."],
  csp: ["Dasar Keselamatan Kandungan", "Tentukan CSP yang mengehadkan sumber skrip, gaya dan sambungan; mulakan dalam mod laporan sahaja.", "CSP mengehadkan kerosakan yang boleh dilakukan oleh skrip suntikan.", "Pendedahan skrip merentas laman berkurang."],
  "frame-protection": ["Perlindungan clickjacking", "Tetapkan X-Frame-Options: SAMEORIGIN atau arahan CSP frame-ancestors.", "Perlindungan pembingkaian menghalang serangan penyamaran antara muka.", "Tingkah laku pembenaman lebih selamat."],
  "content-type-options": ["Perlindungan penghiduan MIME", "Hantar X-Content-Type-Options: nosniff pada semua respons.", "Penghiduan MIME boleh menyebabkan pelaksanaan kandungan yang tidak dijangka.", "Risiko kekeliruan jenis kandungan berkurang."],
  "privacy-headers": ["Pengepala privasi dan keupayaan", "Tetapkan Referrer-Policy yang ketat dan Permissions-Policy yang mengehadkan keupayaan pelayar tidak digunakan.", "Pengepala ini mengurangkan perkongsian data sampingan dan pendedahan ciri.", "Postur privasi lebih baik dengan usaha kejuruteraan minimum."],
  "mixed-content": ["Kandungan bercampur", "Muatkan setiap subsumber melalui HTTPS menggunakan URL mutlak HTTPS.", "Pelayar menyekat atau memberi amaran tentang aset tidak selamat pada halaman selamat.", "Kurang aset disekat dan pengalaman selamat yang konsisten."],
  "server-disclosure": ["Pendedahan versi pelayan", "Buang nombor versi daripada pengepala Server dan X-Powered-By.", "Pendedahan versi memudahkan pengimbasan kelemahan bersasar.", "Pengurangan kecil pendedahan maklumat."],
  "trust-signals": ["Isyarat kepercayaan kelihatan", "Pautkan dasar privasi, terma dan saluran hubungan yang jelas daripada pengaki halaman.", "Isyarat ketelusan membantu pengunjung dan pasukan perolehan menilai vendor.", "Kredibiliti lebih tinggi dan postur pematuhan lebih jelas."],
  "word-count": ["Kandungan halaman yang bermakna", "Perkayakan halaman dengan maklumat khusus dan berguna tentang tawaran serta audiensnya.", "Halaman nipis memberi sedikit konteks untuk dinilai oleh pengunjung dan perangkak.", "Pemahaman dan liputan topik lebih baik."],
  "text-ratio": ["Nisbah teks kepada penandaan", "Kurangkan penandaan berulang dan pastikan kandungan utama wujud dalam HTML dipaparkan pelayan.", "Nisbah teks sangat rendah boleh menunjukkan templat berat atau kandungan hanya pada klien.", "Pengindeksan lebih kukuh dan kandungan bermakna lebih pantas."],
  readability: ["Kemudahan membaca", "Pendekkan ayat, gunakan bahasa mudah dan pecahkan perenggan padat kepada bahagian mudah diimbas.", "Teks yang sukar meningkatkan beban kognitif dan kemungkinan pengunjung beredar.", "Mesej lebih jelas merentas tahap pembacaan."],
  "headline-clarity": ["Kejelasan mesej utama", "Tulis tajuk utama berorientasikan manfaat yang khusus, sekitar 20–90 aksara.", "Pengunjung membuat keputusan untuk meneruskan berdasarkan tajuk utama.", "Pemahaman lebih kukuh pada bahagian atas halaman."],
  "cta-quality": ["Kekhusus seruan bertindak", "Gunakan teks CTA tindakan berserta hasil, seperti ‘Tempah panggilan strategi’.", "CTA khusus menetapkan jangkaan dan mengurangkan keraguan.", "Laluan penukaran lebih terarah."],
  "design-manual": ["Kualiti reka bentuk visual (semakan manual)", "", "", ""],
  viewport: ["Viewport responsif", 'Gunakan <meta name="viewport" content="width=device-width, initial-scale=1">.', "Tanpanya, pelayar mudah alih memaparkan susun atur desktop yang dizum keluar.", "Paparan betul pada telefon dan tablet."],
  zoom: ["Kebolehcapaian zum", "Buang user-scalable=no dan nilai maximum-scale yang menyekat.", "Zum penting untuk pengguna kurang penglihatan pada peranti mudah alih.", "Tingkah laku zum selaras dengan WCAG."],
  "fixed-width": ["Risiko susun atur lebar tetap", "Gantikan lebar piksel tetap dengan max-width, peratusan atau container query responsif.", "Lebar tetap melimpah pada viewport sempit.", "Kurang isu skrol mendatar pada skrin kecil."],
  "image-dimensions": ["Dimensi imej / risiko CLS", "Tambah width dan height atau aspect-ratio pada setiap imej untuk menempah ruang susun atur.", "Dimensi tiada menyebabkan kandungan melompat ketika imej dimuatkan.", "Anjakan susun atur lebih rendah dan pengalaman mudah alih lebih stabil."],
  "responsive-styles": ["Isyarat gaya responsif", "Gunakan CSS responsif dengan jenis huruf fleksibel, grid mudah suai dan peraturan titik putus.", "CSS luaran menentukan cara halaman menyesuaikan diri dengan saiz viewport.", "Susun atur lebih konsisten merentas lebar peranti."],
  "touch-targets-manual": ["Saiz sasaran sentuh (semakan manual)", "", "", ""],
};

export function checkLabel(language: Language, check: AuditCheck) { return language === "ms" ? CHECK_TEXT[check.id]?.[0] ?? check.label : check.label; }
export function checkField(language: Language, report: ReportPayload, check: AuditCheck, field: "fix" | "why" | "impact"): string {
  const original = check[field] ?? "";
  if (language !== "ms") return original;
  const source = report.checks.find((item) => item.category === check.category && item.id === check.id) ?? check;
  return CHECK_TEXT[source.id]?.[{ fix: 1, why: 2, impact: 3 }[field]] || original;
}

export function checkDetail(language: Language, report: ReportPayload, check: AuditCheck): string {
  if (language !== "ms") return check.detail;
  const n = check.detail.match(/\d+(?:\.\d+)?/g) ?? [];
  const a = n[0] ?? "0", b = n[1] ?? "0";
  const p = report.page, h = report.securityHeaders;
  const yesNo = (value: boolean) => value ? "ditetapkan" : "tiada";
  switch (check.id) {
    case "ttfb": return `Respons HTML awal selesai dalam ${a} ms (ukuran sisi pelayan, bukan LCP makmal).`;
    case "html-weight": return `Dokumen HTML ialah ${a} KB.`;
    case "compression": return check.status === "pass" ? `Pelayan mengiklankan Content-Encoding: ${check.detail.split(": ")[1] ?? "dimampatkan"}.` : "Tiada pengepala content-encoding termampat diperhatikan pada respons HTML.";
    case "cache-control": return h.cacheControl ? `Cache-Control: ${check.detail.replace(/^Cache-Control:\s*/, "")}` : "Tiada pengepala Cache-Control dikembalikan untuk dokumen.";
    case "render-blocking": return `${a} daripada ${b} skrip pengepala tiada async, defer atau type="module".`;
    case "third-party": return `${a} hos skrip luaran berbeza dikesan.`;
    case "resource-hints": return check.status === "pass" ? `${a} petunjuk preconnect/preload/dns-prefetch wujud.` : "Tiada petunjuk preconnect, preload atau dns-prefetch ditemui.";
    case "lazy-images": return `${a} daripada ${b} imej menggunakan loading="lazy".`;
    case "title": return p.title ? `Tajuk mengandungi ${p.title.length} aksara: “${p.title.slice(0, 90)}”.` : "Tiada tag tajuk ditemui.";
    case "meta-description": return p.description ? `Perihalan meta mengandungi ${p.description.length} aksara.` : "Tiada perihalan meta ditemui.";
    case "canonical": return p.canonical ? `Kanonikal menunjuk ke ${p.canonical.slice(0, 120)}.` : "Tiada pautan kanonikal diisytiharkan.";
    case "h1": return `${p.h1.length} elemen H1 ditemui.`;
    case "heading-order": return p.headingCount ? `${p.headingCount} pengepala ditemui; yang pertama ialah H${check.detail.match(/H(\d)/)?.[1] ?? "6"}.` : "Tiada struktur pengepala ditemui dalam dokumen.";
    case "indexability": return check.detail.startsWith("Meta robots:") ? check.detail.replace("Meta robots:", "Meta robots:") : "Tiada arahan meta robots yang menyekat.";
    case "language": return p.language ? `<html lang="${p.language}"> diisytiharkan.` : "Elemen html tiada atribut lang.";
    case "social-preview": return `${p.ogTags} tag Open Graph; kad Twitter: ${check.detail.split("Twitter card ")[1] ?? "tidak ditetapkan"}.`;
    case "structured-data": return `${p.jsonLdBlocks} blok JSON-LD ditemui dalam HTML.`;
    case "internal-links": return `${p.internalLinkCount} pautan dalaman dan ${p.externalLinkCount} pautan lain dikesan dalam HTML.`;
    case "robots-txt": return check.status === "pass" ? "robots.txt mengembalikan respons berjaya." : "robots.txt tidak dapat dicapai semasa imbasan ini.";
    case "sitemap": return check.status === "pass" ? "sitemap.xml mengembalikan respons berjaya." : "sitemap.xml tidak dapat dicapai semasa imbasan ini.";
    case "alt-text": return p.imageCount ? `${p.imagesMissingAlt} daripada ${p.imageCount} imej tiada atribut alt.` : "Tiada imej dalam HTML.";
    case "form-labels": return p.formControls ? `${p.unlabeledControls} daripada ${p.formControls} kawalan borang tiada label boleh dicapai.` : "Tiada kawalan borang dalam HTML.";
    case "action-names": return check.status === "pass" ? "Semua butang dan pautan mempunyai teks atau nama boleh dicapai." : `${a} butang/pautan tiada nama boleh dicapai yang jelas.`;
    case "landmarks": return `${a} elemen mercu tanda semantik dikesan.`;
    case "skip-link": return check.status === "pass" ? "Pautan langkau wujud." : "Tiada pautan langkau ke kandungan dikesan.";
    case "anchor-text": return check.status === "pass" ? "Tiada teks pautan generik seperti ‘click here’ ditemui." : `${a} pautan menggunakan teks pautan generik.`;
    case "contrast-manual": return "Penilaian kontras automatik memerlukan CSS terpapar dan pelayar. Enjin ini tidak meneka nisbah kontras.";
    case "https": return report.finalUrl.startsWith("https://") ? "Halaman akhir disampaikan melalui HTTPS." : "Halaman akhir disampaikan melalui HTTP biasa.";
    case "hsts": return h.hsts ? "Pengepala Strict-Transport-Security wujud." : "Tiada pengepala HSTS dikembalikan.";
    case "csp": return h.csp ? "Pengepala Content-Security-Policy wujud." : "Tiada pengepala Content-Security-Policy dikembalikan.";
    case "frame-protection": return h.xFrameOptions ? "Pengepala X-Frame-Options wujud." : "Tiada X-Frame-Options atau arahan CSP frame-ancestors dikesan.";
    case "content-type-options": return h.xContentTypeOptions ? "X-Content-Type-Options: nosniff wujud." : "X-Content-Type-Options tidak dikembalikan.";
    case "privacy-headers": return `Referrer-Policy: ${yesNo(h.referrerPolicy)}; Permissions-Policy: ${yesNo(h.permissionsPolicy)}.`;
    case "mixed-content": return check.status === "pass" ? "Tiada rujukan subsumber http:// tidak selamat dalam HTML." : `${a} rujukan subsumber http:// tidak selamat ditemui pada halaman HTTPS.`;
    case "server-disclosure": return h.serverDisclosure ? `Pengepala teknologi: ${h.serverDisclosure.slice(0, 80)}.` : "Tiada pengepala versi pelayan/teknologi diiklankan.";
    case "trust-signals": return `Dasar privasi: ${check.detail.includes("Privacy policy: found") ? "ditemui" : "tiada"}; terma: ${check.detail.includes("terms: found") ? "ditemui" : "tiada"}; hubungan: ${check.detail.includes("contact: found") ? "ditemui" : "tiada"} (pautan HTML sahaja).`;
    case "word-count": return `${a} perkataan teks kelihatan diekstrak daripada HTML.`;
    case "text-ratio": return `Teks kelihatan mewakili ${a}% sumber HTML.`;
    case "readability": return `Anggaran kemudahan membaca Flesch: ${a}/100 (heuristik berasaskan teks diekstrak; lebih sesuai untuk teks Inggeris).`;
    case "headline-clarity": return p.h1[0] ? `H1 utama: “${p.h1[0].slice(0, 120)}”.` : "Tiada mesej H1 utama ditemui.";
    case "cta-quality": return check.status === "pass" ? "Tiada frasa CTA generik dikesan dalam teks pautan." : `${a} frasa CTA generik dikesan dalam teks pautan.`;
    case "design-manual": return "Penilaian estetik seperti keseimbangan, hierarki dan konsistensi jenama memerlukan tangkapan skrin dan semakan manusia; enjin ini tidak memberi skor reka bentuk rekaan.";
    case "viewport": return check.detail.startsWith("Viewport:") ? check.detail : "Tiada tag meta viewport ditemui.";
    case "zoom": return check.status === "pass" ? "Zum cubit tidak dinyahdayakan." : "Viewport menyekat atau menyahdayakan zum cubit.";
    case "fixed-width": return check.status === "pass" ? "Tiada bekas lebar tetap piksel besar sebaris dikesan." : "Lebar piksel tetap sebaris melebihi 500px dikesan dalam HTML.";
    case "image-dimensions": return p.imageCount ? `${a} daripada ${b} imej tidak mempunyai atribut width/height.` : "Tiada imej untuk dinilai bagi petunjuk dimensi.";
    case "responsive-styles": return p.stylesheetCount ? `${p.stylesheetCount} pautan gaya ditemui (media query dalam CSS luaran tidak diperiksa).` : "Tiada pautan gaya luaran ditemui dalam HTML.";
    case "touch-targets-manual": return "Saiz kawalan sebenar memerlukan CSS terkira dan viewport terpapar; enjin ini tidak menganggarkannya.";
    default: return check.detail;
  }
}

export function localizedCheck(language: Language, report: ReportPayload, check: AuditCheck): AuditCheck {
  return { ...check, label: checkLabel(language, check), detail: checkDetail(language, report, check), fix: checkField(language, report, check, "fix") || undefined };
}
export function localizedRecommendation(language: Language, report: ReportPayload, item: Recommendation): Recommendation {
  const check = report.checks.find((entry) => entry.category === item.category && entry.id === item.id);
  if (language !== "ms" || !check) return item;
  return { ...item, title: message(language, "fixTitle", { label: checkLabel(language, check) }), fix: checkField(language, report, check, "fix"), why: checkField(language, report, check, "why") || checkDetail(language, report, check), impact: checkField(language, report, check, "impact") };
}
export function quickWins(language: Language, report: ReportPayload) { return report.recommendations.filter((item) => item.effort === "Easy").slice(0, 3).map((item) => localizedRecommendation(language, report, item).fix); }
export function reportSummary(language: Language, report: ReportPayload) {
  if (language !== "ms") return report.summary;
  const keys = ["performance", "seo", "accessibility", "security", "content", "mobile"] as const;
  const ordered = [...keys].sort((a, b) => report.scores[b] - report.scores[a]);
  const strongest = ordered[0], weakest = ordered[ordered.length - 1];
  const first = report.recommendations[0];
  const base = message(language, "summaryTemplate", {
    host: report.host, checks: report.checks.filter((item) => item.status !== "info").length,
    overall: report.scores.overall, strongest: categoryLabel(language, strongest), strongScore: report.scores[strongest],
    weakest: categoryLabel(language, weakest), weakScore: report.scores[weakest],
    failed: report.checks.filter((item) => item.status === "fail").length, warnings: report.checks.filter((item) => item.status === "warn").length,
    next: first ? message(language, "summaryNext", { fix: localizedRecommendation(language, report, first).fix }) : message(language, "summaryNoIssues"),
  });
  if (report.summarySource !== "ai") return base;
  const original = report.summary.split("\n\nAI narrative (")[1];
  return original ? `${base}\n\n${message(language, "aiOriginal")}\n${original}` : base;
}
export function reportWarning(language: Language, text: string) {
  if (language !== "ms") return text;
  const keys: Record<string, MessageKey> = {
    "Sample mode:": "warningFixture", "Google Lighthouse lab metrics": "warningNoLighthouse",
    "Optional PageSpeed Insights request failed": "warningLighthouseFailed", "HTML was truncated": "warningTruncated",
  };
  const key = Object.keys(keys).find((prefix) => text.startsWith(prefix));
  if (key) return message(language, keys[key]);
  const redirect = /^This URL redirected to (.+);/.exec(text);
  return redirect ? message(language, "warningRedirect", { url: redirect[1] }) : text;
}
export function reportLimitation(language: Language, text: string, index: number) { return language === "ms" ? message(language, `limitation${Math.min(index + 1, 4)}` as MessageKey) : text; }
const METRICS: Record<string, [MessageKey, MessageKey]> = {
  "Response time": ["metricResponse", "metricResponseNote"], "HTML size": ["metricSize", "metricSizeNote"],
  "HTTP status": ["metricStatus", "metricStatusNote"], Redirects: ["metricRedirects", "metricRedirectsNote"],
  "Visible words": ["metricWords", "metricWordsNote"], "Text ratio": ["metricRatio", "metricRatioNote"],
  Scripts: ["metricScripts", "metricScriptsNote"], Images: ["metricImages", "metricImagesNote"],
  Links: ["metricLinks", "metricLinksNote"], "Security headers": ["metricHeaders", "metricHeadersNote"],
};
export function metricText(language: Language, metric: AuditMetric) {
  const keys = METRICS[metric.label];
  if (!keys) return { label: metric.label, note: metric.note };
  return { label: message(language, keys[0]), note: message(language, keys[1], { count: Number(metric.note.match(/\d+/)?.[0] ?? 0) }) };
}
export function headerLabel(language: Language, key: string) {
  const keys: Record<string, MessageKey> = { hsts: "headerHsts", csp: "headerCsp", xFrameOptions: "headerFrame", xContentTypeOptions: "headerMime", referrerPolicy: "headerReferrer", permissionsPolicy: "headerPermissions", cacheControl: "headerCache", compression: "headerCompression", serverDisclosure: "headerServer" };
  return keys[key] ? message(language, keys[key]) : key;
}
