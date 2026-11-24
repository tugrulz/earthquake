/* UI strings. Turkish is the default; English via the TR/EN toggle. */
window.I18N = {
  tr: {
    skip: "İçeriğe geç",
    title: "Deprem ve Nüfus",
    subtitle: "Türkiye'nin 81 ilinde gözlenmiş depremsellik ve nüfus",
    disclaimer: "Bu, <b>eğitim amaçlı bir görselleştirmedir; resmî bir risk değerlendirmesi değildir.</b> Haritadaki tehlike göstergesi geçmişte kaydedilmiş deprem merkez üslerine dayanır ve AFAD'ın Türkiye Deprem Tehlike Haritası'nın yerine geçmez. Resmî bilgi için <a href=\"https://deprem.afad.gov.tr\" target=\"_blank\" rel=\"noopener\">deprem.afad.gov.tr</a> adresini ziyaret edin.",
    tabMap: "Harita", tabBi: "Tehlike × Nüfus", tabTable: "Sıralama", tabMethod: "Yöntem",
    metric: "Gösterge",
    m_hazard: "Sismik yoğunluk sınıfı", m_count: "M≥5 deprem sayısı", m_pop: "Nüfus (2025)", m_exposure: "Maruz nüfus endeksi",
    f_hazard: "Sınıf 1–5: <code>M≥5 merkez üssü sayısı ÷ (il + 50 km) alanı × 10.000 km²</code> değerinin beşte birlik dilimleri (göreli).",
    f_count: "1900–2026 arasında il sınırları içinde ya da sınıra 50 km'den yakın merkez üslü M≥5 depremler (USGS).",
    f_pop: "TÜİK Adrese Dayalı Nüfus Kayıt Sistemi, 31 Aralık 2025.",
    f_exposure: "<code>Maruz nüfus endeksi = Nüfus (2025) × Sismik yoğunluk sınıfı (1–5)</code> — birimsiz bir karşılaştırma ölçüsüdür, etkilenecek kişi sayısı değildir.",
    f_bi: "Her il, sismik yoğunluk ve nüfus için üçte birlik dilimlere (düşük / orta / yüksek) göre 3×3 renk ızgarasına yerleştirilir.",
    lg_hazard: "Sismik yoğunluk sınıfı (1 = en düşük, 5 = en yüksek)",
    lg_count: "M≥5 deprem sayısı (il + 50 km)",
    lg_pop: "Nüfus, 2025",
    lg_exposure: "Maruz nüfus endeksi",
    lg_bi: "Tehlike × Nüfus",
    bi_x: "Nüfus →", bi_y: "Sismisite →",
    bi_note: "Koyu mor: yüksek nüfus ve yüksek gözlenmiş depremsellik. Pembe: yüksek depremsellik, görece az nüfus. Turkuaz: yüksek nüfus, görece az depremsellik.",
    quakeLayer: "M≥6 depremler (USGS, 1900–2026)",
    yearHint: (y, n) => `${y} yılına kadar ${n} deprem gösteriliyor. Son 10 yıldakiler vurgulanır; kalın çerçeveli olanlar adı bilinen büyük depremlerdir.`,
    qlg: "Büyüklük",
    search: "İl ara", searchPh: "İl ara…",
    tableHint: "Sütun başlığına tıklayarak sıralayın; bir ile tıklayarak haritada açın.",
    th: { rank: "#", name: "İl", pop: "Nüfus 2025", n5: "M≥5 (50 km)", dens: "Yoğunluk", cls: "Sınıf", exp: "Maruz endeks", max: "En büyük M", bi: "Tehlike × Nüfus" },
    detailEmpty: "<h2>Bir il seçin</h2><p>Ayrıntıları görmek için haritada ya da sıralama tablosunda bir ile tıklayın.</p>",
    plate: "Plaka kodu",
    d_pop: "Nüfus (2025)", d_change: "2024'e göre değişim", d_area: "Yüzölçümü", d_dens: "Nüfus yoğunluğu",
    d_seis: "Gözlenmiş depremsellik (1900–2026)",
    d_n5: "M≥5 (il + 50 km)", d_n5in: "M≥5 (yalnız il sınırı içinde)", d_n6: "M≥6 (il + 50 km)", d_n7: "M≥7 (il + 50 km)",
    d_max: "En büyük kayıtlı", d_sd: "Yoğunluk (/10.000 km²)", d_cls: "Sismik yoğunluk sınıfı", d_exp: "Maruz nüfus endeksi", d_bi: "Tehlike × Nüfus",
    d_quakes: "Yakındaki M≥6 depremler", d_noq: "Bu ilin 50 km yakınında kayıtlı M≥6 deprem yok.",
    d_more: (n) => `+ ${n} deprem daha`,
    d_afad: "Bu ile ait resmî deprem tehlike değerleri için <a href=\"https://tdth.afad.gov.tr\" target=\"_blank\" rel=\"noopener\">AFAD Türkiye Deprem Tehlike Haritası</a>'na bakın.",
    lvl: ["düşük", "orta", "yüksek"],
    biName: (h, p) => `Depremsellik ${h}, nüfus ${p}`,
    perKm2: "kişi/km²",
    km2: "km²",
    depth: "derinlik",
    nodata: "—",
    tooltipQuake: (q) => `M${q.mag} · ${q.date}`,
    play: "Oynat", pause: "Duraklat",
    zoomIn: "Yakınlaştır", zoomOut: "Uzaklaştır", zoomReset: "Görünümü sıfırla", theme: "Açık / koyu tema",
    footer: "<p>Veri: <a href=\"https://www.tuik.gov.tr\" target=\"_blank\" rel=\"noopener\">TÜİK</a> ADNKS 2025 · <a href=\"https://earthquake.usgs.gov/earthquakes/search/\" target=\"_blank\" rel=\"noopener\">USGS ComCat</a> · il sınırları <a href=\"https://www.geoboundaries.org\" target=\"_blank\" rel=\"noopener\">geoBoundaries</a> (© OpenStreetMap katkıda bulunanlar, CC BY-SA). Ayrıntılar için Yöntem sekmesine bakın.</p><p>Resmî deprem bilgisi: <a href=\"https://deprem.afad.gov.tr\" target=\"_blank\" rel=\"noopener\">AFAD Deprem Dairesi</a>.</p>",
    method: (m, f) => `
<h2>Yöntem ve veri kaynakları</h2>
<p>Bu sayfa, Türkiye'nin 81 ilinde <em>geçmişte gözlenmiş</em> depremselliği ve nüfusu yan yana koyar. Amaç, deprem tehlikesinin ve nüfusun nerede çakıştığına dair genel bir fikir vermektir. Bina stoku, zemin koşulları ya da hazırlık düzeyi gibi riski belirleyen diğer etkenleri <b>içermez</b>.</p>

<h3>Neden AFAD tehlike haritası değil?</h3>
<p>Türkiye'deki resmî başvuru kaynağı, AFAD'ın 2018 tarihli <a href="https://tdth.afad.gov.tr" target="_blank" rel="noopener">Türkiye Deprem Tehlike Haritası</a>dır (en büyük yer ivmesi, PGA). Bu çalışmada haritanın değerlerini açık ve tekrar indirilebilir bir veri kümesi olarak elde edemedik. Değer uydurmak yerine, açık bir kaynak olan USGS deprem kataloğundan türetilmiş bir <b>gözlenmiş depremsellik göstergesi</b> kullandık. Bu gösterge bir tehlike modeli değildir.</p>

<h3>Sismik yoğunluk göstergesi</h3>
<p class="eq">Yoğunluk = (merkez üssü il içinde ya da il sınırına ${m.buffer_km} km'den yakın olan M≥5 deprem sayısı) ÷ (il + ${m.buffer_km} km tampon alanı) × 10.000 km²</p>
<ul>
<li>Deprem verisi: USGS ComCat, FDSN olay servisi; 1 Ocak 1900 – ${m.usgs_period[1]} arası, M≥5,0, enlem 34,5–43°K, boylam 25–45,5°D kutusu (${f(m.n_events_m5)} olay). Erken dönem kayıtları büyük ölçüde ISC-GEM kataloğundandır.</li>
<li>${m.buffer_km} km'lik tampon, deniz altındaki (ör. Marmara Denizi) ve il sınırına yakın depremleri de saymak, küçük illerdeki rastlantısal dalgalanmayı azaltmak için kullanılır. Bir deprem birden fazla ilin tamponuna düşebilir.</li>
<li>Alanlar, Türkiye merkezli Lambert eşit alanlı izdüşümde hesaplanmıştır.</li>
<li>Sınıflar (1–5), 81 ilin yoğunluk değerlerinin beşte birlik dilimleridir (sınırlar: ${m.hazard_breaks.map(f).join(" · ")}). Yani sınıflar <b>görelidir</b>: "5" mutlak olarak yüksek değil, diğer illere göre yüksek demektir.</li>
</ul>

<h3>Maruz nüfus endeksi</h3>
<p class="eq">Maruz nüfus endeksi = Nüfus (2025) × Sismik yoğunluk sınıfı (1–5)</p>
<p>Birimsiz bir sıralama ölçüsüdür; bir depremde etkilenecek kişi sayısını tahmin etmez.</p>

<h3>Tehlike × Nüfus haritası</h3>
<p>İller, sismik yoğunluk (sınırlar ${m.bi_hazard_breaks.map(f).join(" ve ")}) ve nüfus (sınırlar ${m.bi_pop_breaks.map(f).join(" ve ")}) için ayrı ayrı üçte birlik dilimlere ayrılır ve 3×3 renk ızgarasında gösterilir.</p>

<h3>Haritadaki depremler</h3>
<p>Daireler, merkez üssü bir ilin içinde ya da ${m.buffer_km} km yakınında olan M≥6 depremlerdir (${f(m.n_events_m6)} olay); alanı büyüklükle artar. Yıl kaydırıcısı seçilen yıla kadar olan depremleri gösterir.</p>

<h3>Veri kümeleri</h3>
<table>
<thead><tr><th>Veri</th><th>Kaynak</th><th>Yıl</th><th>Lisans</th></tr></thead>
<tbody>
<tr><td>İl nüfusları</td><td>TÜİK, Adrese Dayalı Nüfus Kayıt Sistemi Sonuçları 2025 (bülten 9 Şubat 2026). Değerler Vikipedi'deki "Nüfusuna göre Türkiye'nin illeri" tablosundan (sürüm 38669283) okunmuş ve TÜİK'in açıkladığı toplam (86.092.168) ile doğrulanmıştır.</td><td>31.12.2025</td><td>Resmî istatistik, kaynak gösterilerek</td></tr>
<tr><td>Depremler</td><td>USGS ANSS Comprehensive Catalog (ComCat), FDSN event API</td><td>1900–2026</td><td>ABD kamu malı</td></tr>
<tr><td>İl sınırları</td><td>geoBoundaries gbOpen TUR ADM1 (kaynak: OpenStreetMap), sadeleştirilmiş</td><td>2021 (derleme 2023)</td><td>CC BY-SA 2.0 (geoBoundaries) / ODbL (© OpenStreetMap katkıda bulunanlar)</td></tr>
</tbody>
</table>
<p>İl adları plaka kodlarıyla eşleştirilmiş, Türkçe karakterler (İ/ı, ğ, ş, â…) korunarak denetlenmiştir; 81 ilin tümünde veri vardır. Veriyi yeniden üreten betikler depodaki <code>tools/</code> klasöründedir.</p>

<h3>Sınırlılıklar</h3>
<ul>
<li><b>Merkez üssü sarsıntı değildir.</b> Büyük bir deprem, merkez üssünden çok uzaktaki illeri de etkiler. Örneğin 6 Şubat 2023 depremlerinin merkez üsleri Kahramanmaraş'tadır, ancak Hatay, Adıyaman, Malatya ve diğer illerde ağır yıkım olmuştur.</li>
<li><b>Yaklaşık 125 yıl kısa bir süredir.</b> Büyük fayların tekrarlanma aralıkları yüzyıllarla ölçülür; bu dönemde büyük deprem kaydedilmemiş bir bölge güvenli demek değildir. Özellikle İstanbul için Marmara Denizi'ndeki Kuzey Anadolu Fayı kolları önemli bir tehlike kaynağı olarak kabul edilir.</li>
<li>Katalog, 20. yüzyılın başlarında eksiktir ve farklı büyüklük türleri (Mw, Ms…) bir aradadır.</li>
<li>Bina dayanımı, zemin büyütmesi ve hazırlık gibi riskin temel bileşenleri dikkate alınmamıştır.</li>
</ul>
<p>Resmî tehlike değerleri, bina tasarımı (TBDY 2018) ve güncel deprem bilgisi için <a href="https://deprem.afad.gov.tr" target="_blank" rel="noopener">deprem.afad.gov.tr</a> ve <a href="https://tdth.afad.gov.tr" target="_blank" rel="noopener">tdth.afad.gov.tr</a> adreslerine başvurun.</p>
<p class="hint">Veri derleme tarihi: ${m.generated}.</p>`
  },

  en: {
    skip: "Skip to content",
    title: "Earthquakes and Population",
    subtitle: "Observed seismicity and population across Türkiye's 81 provinces",
    disclaimer: "This is <b>an educational visualisation, not an official risk assessment.</b> The hazard indicator is based on where earthquakes were recorded in the past and does not replace AFAD's Türkiye Earthquake Hazard Map. For official information, visit <a href=\"https://deprem.afad.gov.tr\" target=\"_blank\" rel=\"noopener\">deprem.afad.gov.tr</a>.",
    tabMap: "Map", tabBi: "Hazard × Population", tabTable: "Ranking", tabMethod: "Method",
    metric: "Metric",
    m_hazard: "Seismicity class", m_count: "M≥5 earthquake count", m_pop: "Population (2025)", m_exposure: "Exposed population index",
    f_hazard: "Classes 1–5 are quintiles (relative) of <code>number of M≥5 epicentres ÷ area of (province + 50 km) × 10,000 km²</code>.",
    f_count: "M≥5 earthquakes, 1900–2026, with the epicentre inside the province or within 50 km of its border (USGS).",
    f_pop: "TÜİK Address-Based Population Registration System, 31 December 2025.",
    f_exposure: "<code>Exposed population index = Population (2025) × Seismicity class (1–5)</code> — a unitless comparison measure, not a count of people who would be affected.",
    f_bi: "Each province is placed on a 3×3 colour grid by terciles (low / medium / high) of seismicity density and population.",
    lg_hazard: "Seismicity class (1 = lowest, 5 = highest)",
    lg_count: "M≥5 earthquakes (province + 50 km)",
    lg_pop: "Population, 2025",
    lg_exposure: "Exposed population index",
    lg_bi: "Hazard × Population",
    bi_x: "Population →", bi_y: "Seismicity →",
    bi_note: "Dark purple: high population and high observed seismicity. Pink: high seismicity, relatively few people. Teal: many people, relatively low seismicity.",
    quakeLayer: "M≥6 earthquakes (USGS, 1900–2026)",
    yearHint: (y, n) => `Showing ${n} earthquakes up to ${y}. The last 10 years are highlighted; thick outlines mark well-known named events.`,
    qlg: "Magnitude",
    search: "Search province", searchPh: "Search province…",
    tableHint: "Click a column header to sort; click a province to open it on the map.",
    th: { rank: "#", name: "Province", pop: "Pop. 2025", n5: "M≥5 (50 km)", dens: "Density", cls: "Class", exp: "Exposure idx", max: "Largest M", bi: "Hazard × Pop." },
    detailEmpty: "<h2>Select a province</h2><p>Click a province on the map or in the ranking table to see details.</p>",
    plate: "Plate code",
    d_pop: "Population (2025)", d_change: "Change since 2024", d_area: "Area", d_dens: "Population density",
    d_seis: "Observed seismicity (1900–2026)",
    d_n5: "M≥5 (province + 50 km)", d_n5in: "M≥5 (inside province only)", d_n6: "M≥6 (province + 50 km)", d_n7: "M≥7 (province + 50 km)",
    d_max: "Largest recorded", d_sd: "Density (/10,000 km²)", d_cls: "Seismicity class", d_exp: "Exposed population index", d_bi: "Hazard × Population",
    d_quakes: "Nearby M≥6 earthquakes", d_noq: "No M≥6 earthquake recorded within 50 km of this province.",
    d_more: (n) => `+ ${n} more`,
    d_afad: "For official hazard values for this province, see <a href=\"https://tdth.afad.gov.tr\" target=\"_blank\" rel=\"noopener\">AFAD's Türkiye Earthquake Hazard Map</a>.",
    lvl: ["low", "medium", "high"],
    biName: (h, p) => `Seismicity ${h}, population ${p}`,
    perKm2: "people/km²",
    km2: "km²",
    depth: "depth",
    nodata: "—",
    tooltipQuake: (q) => `M${q.mag} · ${q.date}`,
    play: "Play", pause: "Pause",
    zoomIn: "Zoom in", zoomOut: "Zoom out", zoomReset: "Reset view", theme: "Light / dark theme",
    footer: "<p>Data: <a href=\"https://www.tuik.gov.tr\" target=\"_blank\" rel=\"noopener\">TÜİK</a> ADNKS 2025 · <a href=\"https://earthquake.usgs.gov/earthquakes/search/\" target=\"_blank\" rel=\"noopener\">USGS ComCat</a> · province boundaries <a href=\"https://www.geoboundaries.org\" target=\"_blank\" rel=\"noopener\">geoBoundaries</a> (© OpenStreetMap contributors, CC BY-SA). See the Method tab for details.</p><p>Official earthquake information: <a href=\"https://deprem.afad.gov.tr\" target=\"_blank\" rel=\"noopener\">AFAD Earthquake Department</a>.</p>",
    method: (m, f) => `
<h2>Method and data sources</h2>
<p>This page puts <em>historically observed</em> seismicity and population side by side for Türkiye's 81 provinces. It aims to give a broad sense of where earthquake activity and people coincide. It does <b>not</b> include the other factors that drive risk, such as building stock, ground conditions or preparedness.</p>

<h3>Why not the AFAD hazard map?</h3>
<p>The official reference in Türkiye is AFAD's 2018 <a href="https://tdth.afad.gov.tr" target="_blank" rel="noopener">Türkiye Earthquake Hazard Map</a> (peak ground acceleration, PGA). For this project we could not obtain its values as an open, reproducibly downloadable dataset. Rather than invent values, we use an <b>observed-seismicity indicator</b> derived from the open USGS earthquake catalogue. It is not a hazard model.</p>

<h3>Seismicity density indicator</h3>
<p class="eq">Density = (number of M≥5 earthquakes with the epicentre inside the province or within ${m.buffer_km} km of its border) ÷ (area of province + ${m.buffer_km} km buffer) × 10,000 km²</p>
<ul>
<li>Earthquakes: USGS ComCat via the FDSN event service; 1 Jan 1900 – ${m.usgs_period[1]}, M≥5.0, box 34.5–43°N, 25–45.5°E (${f(m.n_events_m5)} events). Early records come largely from the ISC-GEM catalogue.</li>
<li>The ${m.buffer_km} km buffer counts offshore events (e.g. in the Sea of Marmara) and events just across a border, and damps chance fluctuations in small provinces. One event can fall in several provinces' buffers.</li>
<li>Areas are computed in a Lambert azimuthal equal-area projection centred on Türkiye.</li>
<li>Classes 1–5 are quintiles of the 81 provinces' densities (breaks: ${m.hazard_breaks.map(f).join(" · ")}). The classes are therefore <b>relative</b>: "5" means high compared with other provinces, not high in absolute terms.</li>
</ul>

<h3>Exposed population index</h3>
<p class="eq">Exposed population index = Population (2025) × Seismicity class (1–5)</p>
<p>A unitless ranking measure; it does not estimate how many people would be affected by an earthquake.</p>

<h3>Hazard × Population map</h3>
<p>Provinces are split into terciles separately for seismicity density (breaks ${m.bi_hazard_breaks.map(f).join(" and ")}) and population (breaks ${m.bi_pop_breaks.map(f).join(" and ")}), and shown on a 3×3 colour grid.</p>

<h3>Earthquakes on the map</h3>
<p>Circles are M≥6 earthquakes whose epicentre is inside a province or within ${m.buffer_km} km of one (${f(m.n_events_m6)} events); circle area grows with magnitude. The year slider shows events up to the selected year.</p>

<h3>Datasets</h3>
<table>
<thead><tr><th>Data</th><th>Source</th><th>Year</th><th>Licence</th></tr></thead>
<tbody>
<tr><td>Province population</td><td>TÜİK, Address-Based Population Registration System Results 2025 (bulletin of 9 February 2026). Values read from the Turkish Wikipedia table "Nüfusuna göre Türkiye'nin illeri" (revision 38669283) and checked against TÜİK's published national total (86,092,168).</td><td>31 Dec 2025</td><td>Official statistics, with attribution</td></tr>
<tr><td>Earthquakes</td><td>USGS ANSS Comprehensive Catalog (ComCat), FDSN event API</td><td>1900–2026</td><td>US public domain</td></tr>
<tr><td>Province boundaries</td><td>geoBoundaries gbOpen TUR ADM1 (source: OpenStreetMap), simplified</td><td>2021 (built 2023)</td><td>CC BY-SA 2.0 (geoBoundaries) / ODbL (© OpenStreetMap contributors)</td></tr>
</tbody>
</table>
<p>Provinces are joined by plate code, and names were checked with Turkish characters preserved (İ/ı, ğ, ş, â…); all 81 provinces have data. The scripts that rebuild the data are in the repository's <code>tools/</code> folder.</p>

<h3>Limitations</h3>
<ul>
<li><b>An epicentre is not shaking.</b> Large earthquakes affect provinces far from the epicentre. The epicentres of the 6 February 2023 earthquakes were in Kahramanmaraş, yet Hatay, Adıyaman, Malatya and other provinces suffered severe destruction.</li>
<li><b>About 125 years is short.</b> Large faults rupture on cycles of centuries; an area without a recorded large earthquake in this period is not therefore safe. For İstanbul in particular, the North Anatolian Fault segments beneath the Sea of Marmara are recognised as a major hazard source.</li>
<li>The catalogue is incomplete in the early 20th century and mixes magnitude types (Mw, Ms…).</li>
<li>Building resilience, site amplification and preparedness, key components of risk, are not considered.</li>
</ul>
<p>For official hazard values, building design (TBDY 2018) and current earthquake information, consult <a href="https://deprem.afad.gov.tr" target="_blank" rel="noopener">deprem.afad.gov.tr</a> and <a href="https://tdth.afad.gov.tr" target="_blank" rel="noopener">tdth.afad.gov.tr</a>.</p>
<p class="hint">Data compiled: ${m.generated}.</p>`
  }
};
