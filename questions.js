// =========================================================
// 1. 5, 6, 7 ve 8. SINIF — HER KADEMEDE 10 TESTLİK ÖZGÜN SORU MOTORU
// =========================================================
function makeOpts(correct, distractors, seed) {
  const unique = [String(correct)];
  for (const d of distractors) {
    const s = String(d);
    if (!unique.includes(s)) unique.push(s);
    if (unique.length === 4) break;
  }
  let fallback = 1;
  while (unique.length < 4) {
    const cand = String(fallback++);
    if (!unique.includes(cand)) unique.push(cand);
  }
  // Deterministik karıştırma (seed'e göre)
  const arr = unique.map((val, idx) => ({ val, isCorrect: idx === 0 }));
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.abs((seed * 31 + i * 17) % (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return {
    options: arr.map(x => x.val),
    correctIndex: arr.findIndex(x => x.isCorrect)
  };
}

const GRADE_THEMES = {
  '5': [
    { id: '5_sayilar1', name: 'Sayılar ve Nicelikler (1)', desc: 'Çok basamaklı doğal sayılar, bölükler ve dört işlem', color: '#4f46e5' },
    { id: '5_sayilar2', name: 'Sayılar ve Nicelikler (2)', desc: 'Kesirler, ondalık gösterimler ve yüzde ilişkisi', color: '#0ea5e9' },
    { id: '5_cebir', name: 'İşlemlerle Cebirsel Düşünme', desc: 'İşlem önceliği, eşitlik ve sayı örüntüleri', color: '#8b5cf6' },
    { id: '5_geo_sekil', name: 'Geometrik Şekiller', desc: 'Açılar, çokgenler ve temel geometrik kavramlar', color: '#10b981' },
    { id: '5_geo_nicelik', name: 'Geometrik Nicelikler', desc: 'Dikdörtgenin çevresi ve alanı', color: '#f59e0b' },
    { id: '5_veri_olasilik', name: 'İstatistik ve Olasılık', desc: 'Veri yorumlama ve olayların gerçekleşme ihtimali', color: '#ec4899' }
  ],
  '6': [
    { id: '6_sayilar1', name: 'Sayılar ve Nicelikler (1)', desc: 'Çarpanlar, katlar, bölünebilme, asal sayılar', color: '#4f46e5' },
    { id: '6_sayilar2', name: 'Sayılar ve Nicelikler (2)', desc: 'Ondalık gösterim, kesirler, yüzdeler', color: '#0ea5e9' },
    { id: '6_cebir', name: 'İşlemlerle Cebirsel Düşünme', desc: 'Cebirsel ifadeler, değişkenler, örüntüler', color: '#8b5cf6' },
    { id: '6_geo_sekil', name: 'Geometrik Şekiller', desc: 'Doğruda açılar, üçgen ve dörtgen özellikleri', color: '#10b981' },
    { id: '6_geo_nicelik', name: 'Geometrik Nicelikler', desc: 'Üçgen ve paralelkenar alanı, çember çevresi', color: '#f59e0b' },
    { id: '6_istatistik', name: 'İstatistiksel Araştırma', desc: 'Aritmetik ortalama, açıklık, veri analizi', color: '#ec4899' },
    { id: '6_olasilik', name: 'Veriden Olasılığa', desc: 'Deneysel olasılık ve göreli sıklık', color: '#14b8a6' }
  ],
  '7': [
    { id: '7_sayilar', name: 'Tam ve Rasyonel Sayılar', desc: 'Tam sayılar ve rasyonel sayılarla işlemler', color: '#4f46e5' },
    { id: '7_oran', name: 'Oran, Orantı ve Yüzdeler', desc: 'Doğru orantı ve yüzde problemleri', color: '#0ea5e9' },
    { id: '7_cebir', name: 'Cebir ve Denklemler', desc: 'Cebirsel ifadeler ve birinci dereceden denklemler', color: '#8b5cf6' },
    { id: '7_geo', name: 'Geometri ve Ölçme', desc: 'Paralel doğrular-açılar, çokgenler, dairenin alanı', color: '#10b981' },
    { id: '7_veri', name: 'Veri Analizi ve Olasılık', desc: 'Daire grafiği, ortanca ve basit olay olasılığı', color: '#ec4899' }
  ],
  '8': [
    { id: '8_carpan_uslu', name: 'Çarpanlar-Katlar & Üslü İfadeler', desc: 'EBOB-EKOK, üslü kurallar, bilimsel gösterim', color: '#4f46e5' },
    { id: '8_karekok_veri', name: 'Kareköklü İfadeler & Veri', desc: 'Karekök işlemleri ve daire grafiği', color: '#0ea5e9' },
    { id: '8_olasilik_cebir', name: 'Olasılık & Özdeşlikler', desc: 'Basit olasılık, özdeşlikler, çarpanlara ayırma', color: '#8b5cf6' },
    { id: '8_denklem', name: 'Doğrusal Denklemler & Eşitsizlik', desc: 'Eğim, doğrusal ilişki ve eşitsizlikler', color: '#f59e0b' },
    { id: '8_ucgen', name: 'Üçgenler & Benzerlik', desc: 'Üçgen eşitsizliği ve Pisagor bağıntısı', color: '#10b981' },
    { id: '8_donusum_cisim', name: 'Dönüşüm & Geometrik Cisimler', desc: 'Yansıma-öteleme ve dik dairesel silindir', color: '#ec4899' }
  ]
};

const GRADE_LABELS = { '5': '5. Sınıf', '6': '6. Sınıf', '7': '7. Sınıf', '8': '8. Sınıf' };

// Her kademe için t = 0..9 (Test 1..10) indeksine göre özgün, tekrar etmeyen soru üreticileri
function generateQuestionsForGradeTest(grade, testNumber) {
  const t = testNumber - 1; // 0..9
  const prefix = `g${grade}_t${testNumber}`;

  if (grade === '5') {
    const list = [
      // 1. Çok basamaklı sayılar (3 farklı soru tipi dönüşümü)
      (() => {
        const millions = [12, 40, 25, 63, 18, 74, 31, 52, 86, 19][t];
        const thousands = [305, 508, 412, 729, 604, 215, 830, 147, 902, 361][t];
        const ones = [140, 210, 805, 316, 490, 622, 108, 534, 715, 280][t];
        const numStr = `${millions}.${thousands}.${ones}`;
        if (t % 3 === 0) {
          const o = makeOpts(thousands, [millions, ones, thousands + 10], t + 1);
          return { themeId: '5_sayilar1', outcome: 'Çok Basamaklı Sayılar ve Bölükler', text: `${numStr} doğal sayısının binler bölüğündeki sayı aşağıdakilerden hangisidir?`, hint: 'Sağdan sola üçer basamak ayırdığında ortadaki grup binler bölüğüdür.', ...o, explanation: `Sayı ${millions} (milyonlar) | ${thousands} (binler) | ${ones} (birler) olarak ayrılır.`, reminder: 'Bölükler sağdan sola: Birler, Binler, Milyonlar bölüğü.' };
        } else if (t % 3 === 1) {
          const o = makeOpts(millions, [thousands, ones, millions * 10], t + 3);
          return { themeId: '5_sayilar1', outcome: 'Çok Basamaklı Sayılar ve Bölükler', text: `${numStr} sayısının milyonlar bölüğündeki sayı kaçtır?`, hint: 'En soldaki bölük milyonlar bölüğüdür.', ...o, explanation: `Milyonlar bölüğünde ${millions} sayısı vardır.`, reminder: 'En soldan sağa doğru: Milyonlar, Binler, Birler bölüğü.' };
        } else {
          const digit = Math.floor(thousands / 100);
          const val = digit * 100000;
          const o = makeOpts(val.toLocaleString('tr-TR'), [(digit * 10000).toLocaleString('tr-TR'), (digit * 1000).toLocaleString('tr-TR'), (digit * 1000000).toLocaleString('tr-TR')], t + 5);
          return { themeId: '5_sayilar1', outcome: 'Çok Basamaklı Sayılar ve Basamak Değeri', text: `${numStr} sayısında yüz binler basamağındaki ${digit} rakamının basamak değeri kaçtır?`, hint: 'Rakamı bulunduğu basamak adı (100.000) ile çarp.', ...o, explanation: `${digit} × 100.000 = ${val.toLocaleString('tr-TR')} olur.`, reminder: 'Basamak değeri = Rakam × Basamak Değeri.' };
        }
      })(),
      // 2. Doğal sayılarla çarpma/bölme
      (() => {
        const pairs = [[25,12],[15,14],[18,15],[24,15],[35,12],[16,25],[22,15],[14,25],[12,35],[45,12]];
        const [a, b] = pairs[t];
        const ans = a * b;
        const items = ['kalem','defter','kitap','silgi','dosya','boya kalemi','cetvel','çanta','etiket','bilet'];
        const o = makeOpts(ans, [ans - 20, ans + 25, ans - 10], t + 2);
        return { themeId: '5_sayilar1', outcome: 'Doğal Sayılarla Çarpma İşlemi', text: t % 2 === 0 ? `${a} × ${b} işleminin sonucu kaçtır?` : `Her birinde ${a} adet ${items[t]} bulunan ${b} kutuda toplam kaç ${items[t]} vardır?`, hint: `Çarpma yaparken ${b} sayısını onluk ve birliklerine ayırarak düşünebilirsin.`, ...o, explanation: `${a} × ${b} = ${ans} bulunur.`, reminder: 'Zihinden çarpmada sayıyı parçalayarak çarpmak hız kazandırır.' };
      })(),
      // 3. Bileşik ve tam sayılı kesirler
      (() => {
        const denoms = [4,5,3,6,4,5,7,3,8,6];
        const wh = [2,3,2,1,3,2,1,4,2,3];
        const rem = [3,2,1,5,1,4,3,2,5,1];
        const d = denoms[t], w = wh[t], r = rem[t];
        const num = w * d + r;
        if (t % 2 === 0) {
          const ans = `${w} tam ${r}/${d}`;
          const o = makeOpts(ans, [`${w + 1} tam ${r}/${d}`, `${w} tam 1/${d}`, `${r} tam ${w}/${d}`], t + 4);
          return { themeId: '5_sayilar2', outcome: 'Bileşik ve Tam Sayılı Kesirler', text: `${num}/${d} bileşik kesrinin tam sayılı kesir olarak yazılışı hangisidir?`, hint: `${num}’i ${d}’ye böl; bölüm tam kısım, kalan ise pay olur.`, ...o, explanation: `${num} ÷ ${d} = ${w} tam, kalan ${r} olduğu için ${ans}.`, reminder: 'Bileşik kesri tam sayılıya çevirirken payda değişmez.' };
        } else {
          const o = makeOpts(`${num}/${d}`, [`${num - 1}/${d}`, `${num + 2}/${d}`, `${w + r}/${d}`], t + 6);
          return { themeId: '5_sayilar2', outcome: 'Tam Sayılı Kesri Bileşik Kesre Çevirme', text: `${w} tam ${r}/${d} tam sayılı kesrinin bileşik kesir olarak yazılışı hangisidir?`, hint: `Tam kısmı payda ile çarpıp payı ekle: (${w} × ${d}) + ${r}.`, ...o, explanation: `(${w} × ${d}) + ${r} = ${num} olduğundan ${num}/${d}.`, reminder: 'Tam sayılı kesri bileşiğe çevirmek için (Tam × Payda + Pay) / Payda yapılır.' };
        }
      })(),
      // 4. Kesir - Yüzde ilişkisi
      (() => {
        const fracList = [[3,5,60],[1,4,25],[2,5,40],[3,4,75],[7,10,70],[9,20,45],[11,25,44],[4,5,80],[13,20,65],[17,50,34]];
        const [n, d, pct] = fracList[t];
        const o = makeOpts(`%${pct}`, [`%${pct - 10}`, `%${pct + 15}`, `%${n * 10}`], t + 7);
        return { themeId: '5_sayilar2', outcome: 'Kesir – Yüzde İlişkisi', text: `${n}/${d} kesrinin yüzde (%) sembolü ile gösterimi aşağıdakilerden hangisidir?`, hint: `Paydayı 100 yapacak şekilde kesri ${100 / d} ile genişlet.`, ...o, explanation: `${n}/${d} = ${pct}/100 = %${pct} olur.`, reminder: 'Yüzde göstermek için kesrin paydası 100 yapılır.' };
      })(),
      // 5. Ondalık gösterim karşılaştırma
      (() => {
        const sets = [
          ['0,45','0,5','0,405','0,09','0,5'],
          ['1,25','1,3','1,208','1,09','1,3'],
          ['2,4','2,38','2,099','2,305','2,4'],
          ['0,72','0,8','0,709','0,699','0,8'],
          ['3,15','3,2','3,109','3,08','3,2'],
          ['4,55','4,6','4,509','4,49','4,6'],
          ['0,35','0,4','0,308','0,299','0,4'],
          ['5,12','5,2','5,109','5,095','5,2'],
          ['6,48','6,5','6,409','6,39','6,5'],
          ['7,24','7,3','7,209','7,199','7,3']
        ];
        const [a,b,c,d,ans] = sets[t];
        const o = makeOpts(ans, [a, c, d], t + 8);
        return { themeId: '5_sayilar2', outcome: 'Ondalık Gösterimleri Karşılaştırma', text: `${a} • ${b} • ${c} • ${d} ondalık gösterimlerinden en büyüğü hangisidir?`, hint: 'Virgülden sonraki basamakların sonuna 0 ekleyerek basamak sayılarını eşitle.', ...o, explanation: `Basamaklar eşitlendiğinde ${ans} diğerlerinden büyüktür.`, reminder: 'Ondalık sayılarda önce tam kısma, sonra onda birler basamağına bakılır.' };
      })(),
      // 6. İşlem önceliği
      (() => {
        const configs = [[12,4,3],[15,3,4],[20,5,2],[10,6,3],[18,2,7],[25,3,5],[14,4,6],[30,2,8],[16,5,4],[22,3,6]];
        const [a,b,c] = configs[t];
        const ans = a + b * c;
        const o = makeOpts(ans, [(a + b) * c, a + b + c, ans + 5], t + 9);
        return { themeId: '5_cebir', outcome: 'İşlem Önceliği', text: `${a} + ${b} × ${c} işleminin sonucu kaçtır?`, hint: 'Toplama ve çarpma birlikteyse önce çarpma işlemi yapılır.', ...o, explanation: `Önce ${b} × ${c} = ${b * c}, sonra ${a} + ${b * c} = ${ans}.`, reminder: 'İşlem önceliği: Parantez → Üslü → Çarpma/Bölme → Toplama/Çıkarma.' };
      })(),
      // 7. Eşitlikte verilmeyen nicelik
      (() => {
        const added = [18,24,15,27,32,19,26,35,21,29][t];
        const ans = [27,16,35,23,18,31,24,15,29,21][t];
        const total = added + ans;
        const o = makeOpts(ans, [total + added, ans + 10, ans - 4], t + 10);
        return { themeId: '5_cebir', outcome: 'Eşitlikte Verilmeyen Nicelik', text: `□ + ${added} = ${total} eşitliğinde □ yerine yazılması gereken sayı kaçtır?`, hint: `Toplamdan verilen sayıyı (${added}) çıkar.`, ...o, explanation: `□ = ${total} - ${added} = ${ans}.`, reminder: 'Verilmeyen toplananı bulmak için çıkarma işlemi yapılır.' };
      })(),
      // 8. Sayı örüntüleri
      (() => {
        const starts = [5,3,7,2,6,4,8,1,9,10];
        const steps = [4,5,3,6,4,7,5,6,4,3];
        const s = starts[t], d = steps[t];
        const seq = `${s}, ${s+d}, ${s+2*d}, ${s+3*d}, ...`;
        const termIdx = 6;
        const ans = s + (termIdx - 1) * d;
        const o = makeOpts(ans, [ans - d, ans + d, ans + 2], t + 11);
        return { themeId: '5_cebir', outcome: 'Sayı Örüntüleri', text: `${seq} sayı örüntüsünün 6. terimi kaçtır?`, hint: `Her adımda ${d} artıyor; 5. ve 6. terimi sırayla bul.`, ...o, explanation: `5. terim ${s + 4*d}, 6. terim ${ans} olur.`, reminder: 'Ardışık terimler arasındaki fark örüntünün adım kuralını verir.' };
      })(),
      // 9. Açı çeşitleri (SVG)
      (() => {
        const angles = [125, 42, 90, 140, 68, 110, 55, 160, 75, 132];
        const ang = angles[t];
        const ans = ang < 90 ? 'Dar açı' : ang === 90 ? 'Dik açı' : 'Geniş açı';
        const o = makeOpts(ans, ['Dar açı', 'Dik açı', 'Geniş açı', 'Doğru açı'], t + 12);
        return {
          themeId: '5_geo_sekil', outcome: 'Açı Çeşitleri',
          text: `Şekilde ölçüsü ${ang}° olarak verilen açı hangi açı çeşididir?`,
          hint: '90° dik açıdır; 90°’den küçükler dar, büyükler (180°’ye kadar) geniş açıdır.',
          svg: `<svg viewBox="0 0 240 120" class="w-56 h-28"><line x1="115" y1="90" x2="215" y2="90" stroke="#334155" stroke-width="2.5" stroke-linecap="round"/><line x1="115" y1="90" x2="${ang < 90 ? 175 : ang === 90 ? 115 : 50}" y2="28" stroke="#4f46e5" stroke-width="2.5" stroke-linecap="round"/><text x="122" y="56" font-size="13" font-weight="700" fill="#b45309">${ang}°</text></svg>`,
          ...o,
          explanation: `${ang}° olduğu için bu açı ${ans.toLowerCase()}dır.`,
          reminder: 'Dar < 90°, Dik = 90°, 90° < Geniş < 180°, Doğru = 180°.'
        };
      })(),
      // 10. Çokgenlerde iç açılar
      (() => {
        const triples = [[90,80,110],[100,90,70],[85,95,105],[120,60,90],[75,115,80],[90,90,110],[105,85,95],[110,70,100],[65,115,90],[130,50,100]];
        const [a,b,c] = triples[t];
        const ans = 360 - (a + b + c);
        const o = makeOpts(`${ans}°`, [`${ans - 10}°`, `${ans + 15}°`, `${180 - ans}°`], t + 13);
        return { themeId: '5_geo_sekil', outcome: 'Çokgenlerde İç Açılar', text: `Bir dörtgenin iç açılarından üçü ${a}°, ${b}° ve ${c}° ise dördüncü açısı kaç derecedir?`, hint: 'Tüm dörtgenlerin iç açıları toplamı 360° dir.', ...o, explanation: `${a} + ${b} + ${c} = ${a+b+c}°. 360° - ${a+b+c}° = ${ans}°.`, reminder: 'Dörtgenin iç açıları toplamı her zaman 360° dir.' };
      })(),
      // 11. Dikdörtgenin çevresi (SVG)
      (() => {
        const dims = [[12,5],[10,4],[14,6],[9,5],[15,7],[11,6],[13,4],[16,5],[12,8],[18,6]];
        const [w,h] = dims[t];
        const ans = 2 * (w + h);
        const o = makeOpts(`${ans} cm`, [`${w + h} cm`, `${w * h} cm`, `${ans + 4} cm`], t + 14);
        return {
          themeId: '5_geo_nicelik', outcome: 'Dikdörtgenin Çevresi',
          text: `Uzun kenarı ${w} cm, kısa kenarı ${h} cm olan dikdörtgenin çevre uzunluğu kaç cm dir?`,
          hint: `Çevre = 2 × (${w} + ${h}).`,
          svg: `<svg viewBox="0 0 240 120" class="w-56 h-28"><rect x="45" y="25" width="150" height="65" fill="#eef2ff" stroke="#4f46e5" stroke-width="2.5" rx="3"/><text x="102" y="108" font-size="12" font-weight="700" fill="#1e293b">${w} cm</text><text x="202" y="62" font-size="12" font-weight="700" fill="#1e293b">${h} cm</text></svg>`,
          ...o,
          explanation: `Çevre = 2 × (${w} + ${h}) = ${ans} cm.`,
          reminder: 'Dikdörtgenin çevresi = 2 × (Uzun kenar + Kısa kenar).'
        };
      })(),
      // 12. Dikdörtgenin alanı
      (() => {
        const dims = [[8,6],[9,5],[11,4],[7,6],[12,5],[10,7],[9,8],[13,4],[15,3],[11,6]];
        const [w,h] = dims[t];
        const ans = w * h;
        const o = makeOpts(`${ans} cm²`, [`${2*(w+h)} cm²`, `${w+h} cm²`, `${ans + 6} cm²`], t + 15);
        return { themeId: '5_geo_nicelik', outcome: 'Dikdörtgenin Alanı', text: `Kenar uzunlukları ${w} cm ve ${h} cm olan dikdörtgenin alanı kaç cm² dir?`, hint: 'Dikdörtgenin alanı uzun kenar ile kısa kenarın çarpımıdır.', ...o, explanation: `Alan = ${w} × ${h} = ${ans} cm².`, reminder: 'Dikdörtgenin alanı = Uzun kenar × Kısa kenar.' };
      })(),
      // 13. Veri toplama ve yorumlama
      (() => {
        const counts = [[10,8,12,6],[7,9,11,5],[12,6,8,10],[5,14,7,8],[9,9,10,6],[11,7,13,5],[8,12,6,10],[14,5,9,8],[6,11,12,7],[10,10,8,12]];
        const [a,b,c,d] = counts[t];
        const ans = a + b + c + d;
        const o = makeOpts(ans, [ans - 4, ans + 6, a + c], t + 16);
        return { themeId: '5_veri_olasilik', outcome: 'Veri Toplama ve Yorumlama', text: `Bir sınıfta yapılan ankette Elma ${a}, Muz ${b}, Çilek ${c}, Portakal ${d} oy almıştır. Ankete toplam kaç öğrenci katılmıştır?`, hint: 'Tüm kategorilerin oy sayılarını topla.', ...o, explanation: `${a} + ${b} + ${c} + ${d} = ${ans} öğrenci.`, reminder: 'Toplam katılımcı sayısı tüm grupların toplamıdır.' };
      })(),
      // 14. Olayların olasılığı
      (() => {
        const bags = [
          ['kırmızı','mavi',5,2],['sarı','yeşil',6,3],['mavi','turuncu',7,2],['mor','beyaz',4,1],['yeşil','kırmızı',8,3],
          ['turuncu','mavi',5,1],['siyah','beyaz',6,2],['pembe','sarı',9,4],['kırmızı','yeşil',7,3],['mavi','mor',10,4]
        ];
        const [c1, c2, n1, n2] = bags[t];
        const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
        const o = makeOpts(cap(c1), [cap(c2), 'İkisi de eşit', `Kesin ${c2}`], t + 17);
        return { themeId: '5_veri_olasilik', outcome: 'Olayların Olasılığı', text: `İçinde ${n1} ${c1} ve ${n2} ${c2} bilye bulunan torbadan rastgele çekilen bilyenin hangi renk olma ihtimali daha fazladır?`, hint: 'Sayısı fazla olan rengin gelme olasılığı daha yüksektir.', ...o, explanation: `${n1} > ${n2} olduğu için ${c1} çıkma olasılığı daha fazladır.`, reminder: 'İstenen durum sayısı arttıkça olasılık artar.' };
      })()
    ];
    return list.map((q, idx) => ({ ...q, id: `${prefix}_q${idx + 1}`, testNumber }));
  }

  if (grade === '6') {
    const list = [
      // 1. Çarpanlar
      (() => {
        const nums = [36, 24, 18, 28, 32, 40, 20, 45, 30, 48];
        const counts = [9, 8, 6, 6, 6, 8, 6, 6, 8, 10];
        const n = nums[t], ans = counts[t];
        const o = makeOpts(ans, [ans - 2, ans + 1, ans + 2], t + 1);
        return { themeId: '6_sayilar1', outcome: 'Doğal Sayıların Çarpanları ve Katları', text: `${n} sayısının kaç tane doğal sayı çarpanı (böleni) vardır?`, hint: `1×${n} şeklinde çarpımları ${n} olan tüm ikilileri yaz.`, ...o, explanation: `${n} sayısının toplam ${ans} tane pozitif doğal sayı çarpanı vardır.`, reminder: 'Çarpanları 1’den başlayarak ikili çarpımlar halinde listele.' };
      })(),
      // 2. Bölünebilme
      (() => {
        const bases = ['352■','412■','265■','532■','173■','623■','713■','803■','245■','314■'];
        const maxDigits = [8, 8, 8, 8, 7, 7, 7, 7, 7, 7];
        const b = bases[t], ans = maxDigits[t];
        const o = makeOpts(ans, [ans - 3, ans - 6, 9], t + 2);
        return { themeId: '6_sayilar1', outcome: 'Bölünebilme Kuralları', text: `Dört basamaklı ${b} sayısı 3 ile kalansız bölünebildiğine göre ■ yerine yazılabilecek en büyük rakam kaçtır?`, hint: '3 ile bölünebilme için rakamları toplamı 3’ün katı olmalıdır.', ...o, explanation: `Rakamlar toplamı 3’ün katı olacak şekilde en büyük rakam ${ans} olur.`, reminder: '3 ile bölünebilme: Rakamlar toplamı 3’ün katıdır.' };
      })(),
      // 3. Asal çarpanlar
      (() => {
        const nums = [60, 30, 42, 70, 45, 28, 66, 78, 84, 90];
        const sums = [10, 10, 12, 14, 8, 9, 16, 18, 12, 10];
        const n = nums[t], ans = sums[t];
        const o = makeOpts(ans, [ans - 2, ans + 3, ans + 5], t + 3);
        return { themeId: '6_sayilar1', outcome: 'Asal Sayılar ve Asal Çarpanlar', text: `${n} sayısının farklı asal çarpanlarının toplamı kaçtır?`, hint: `${n} sayısını en küçük asal sayıdan başlayarak bölen algoritmasıyla ayır.`, ...o, explanation: `${n} sayısının farklı asal çarpanlarının toplamı ${ans}’dir.`, reminder: 'Asal sayılar: 2, 3, 5, 7, 11, 13...' };
      })(),
      // 4. EKOK
      (() => {
        const pairs = [[12,18,36],[8,12,24],[6,9,18],[10,15,30],[12,15,60],[9,12,36],[14,21,42],[15,20,60],[16,24,48],[18,24,72]];
        const [a,b,ans] = pairs[t];
        const o = makeOpts(ans, [a * b, Math.round(ans / 2), ans + 12], t + 4);
        return { themeId: '6_sayilar1', outcome: 'Ortak Bölen ve Ortak Kat', text: `${a} ve ${b} sayılarının en küçük ortak katı (EKOK) kaçtır?`, hint: `${b}’nin katlarını alarak ${a}’ya bölünen ilk sayıyı bul.`, ...o, explanation: `${a} ve ${b}’nin ilk ortak katı ${ans}’dir.`, reminder: 'EKOK, iki sayının ortak katlarının en küçüğüdür.' };
      })(),
      // 5. Ondalık çözümleme
      (() => {
        const cases = [
          ['24,058','5','0,05'],['13,407','7','0,007'],['8,624','6','0,6'],['45,192','9','0,09'],['7,035','3','0,03'],
          ['19,812','8','0,8'],['31,046','6','0,006'],['52,371','7','0,07'],['6,904','9','0,9'],['14,258','8','0,008']
        ];
        const [num, dig, ans] = cases[t];
        const o = makeOpts(ans, ['0,5', '0,05', '0,005', '5'].map(x => x.replace('5', dig)), t + 5);
        return { themeId: '6_sayilar2', outcome: 'Ondalık Gösterimleri Çözümleme', text: `${num} ondalık gösteriminde ${dig} rakamının basamak değeri kaçtır?`, hint: 'Virgülden sonra sırasıyla onda birler (0,1), yüzde birler (0,01), binde birler (0,001) gelir.', ...o, explanation: `${dig} rakamının bulunduğu basamağa göre değeri ${ans}’dir.`, reminder: 'Basamak değerleri: 0,1 → 0,01 → 0,001.' };
      })(),
      // 6. Kesirlerle toplama
      (() => {
        const cases = [
          ['3/4 + 1/2','5/4'],['2/3 + 1/6','5/6'],['3/5 + 1/10','7/10'],['1/2 + 3/8','7/8'],['5/6 - 1/3','1/2'],
          ['3/4 - 1/8','5/8'],['2/5 + 3/10','7/10'],['7/8 - 1/4','5/8'],['1/3 + 5/6','7/6'],['4/5 - 3/10','1/2']
        ];
        const [expr, ans] = cases[t];
        const o = makeOpts(ans, ['4/6', '3/8', '9/8', '2/3'], t + 6);
        return { themeId: '6_sayilar2', outcome: 'Kesirlerle Toplama ve Çıkarma', text: `${expr} işleminin sonucu kaçtır?`, hint: 'Önce paydaları eşitle, ardından paylar arasında işlem yap.', ...o, explanation: `Paydalar eşitlenerek işlem yapıldığında sonuç ${ans} olur.`, reminder: 'Kesirlerde toplama/çıkarma için paydalar mutlaka eşitlenir.' };
      })(),
      // 7. Ondalık çarpma
      (() => {
        const cases = [
          ['2,4 × 0,5','1,2'],['1,6 × 0,5','0,8'],['3,2 × 0,5','1,6'],['4,2 × 0,2','0,84'],['1,5 × 0,4','0,6'],
          ['2,5 × 0,4','1'],['3,5 × 0,2','0,7'],['1,2 × 0,3','0,36'],['4,5 × 0,2','0,9'],['2,2 × 0,5','1,1']
        ];
        const [expr, ans] = cases[t];
        const o = makeOpts(ans, ['0,12', '12', '2,4', '0,08'], t + 7);
        return { themeId: '6_sayilar2', outcome: 'Ondalık Gösterimlerle Çarpma', text: `${expr} işleminin sonucu kaçtır?`, hint: 'Virgül yokmuş gibi çarpıp toplam ondalık basamak kadar virgül kaydır.', ...o, explanation: `${expr} = ${ans} bulunur.`, reminder: '0,5 ile çarpmak yarısını almakla aynıdır.' };
      })(),
      // 8. Yüzde problemleri
      (() => {
        const cases = [
          [200,15,170,'çanta'],[300,20,240,'ayakkabı'],[400,10,360,'mont'],[250,20,200,'kulaklık'],[500,15,425,'bisiklet'],
          [150,20,120,'kitap seti'],[600,10,540,'masa'],[100,25,75,'tişört'],[400,25,300,'saat'],[300,10,270,'forma']
        ];
        const [price, disc, ans, item] = cases[t];
        const o = makeOpts(`${ans} TL`, [`${ans + 10} TL`, `${ans - 15} TL`, `${price - disc} TL`], t + 8);
        return { themeId: '6_sayilar2', outcome: 'Yüzde Problemleri', text: `Etiket fiyatı ${price} TL olan bir ${item} için %${disc} indirim yapılırsa yeni fiyatı kaç TL olur?`, hint: `${price} TL’nin %${disc}’ini bulup ${price}’den çıkar.`, ...o, explanation: `İndirim = ${price - ans} TL. Yeni fiyat = ${ans} TL.`, reminder: 'İndirim miktarı fiyattan çıkarılır.' };
      })(),
      // 9. Cebirsel ifadeler
      (() => {
        const cases = [
          ['3 katının 5 eksiği','3x - 5'],['2 katının 7 fazlası','2x + 7'],['4 katının 3 eksiği','4x - 3'],['5 katının 2 fazlası','5x + 2'],['yarısının 4 fazlası','x/2 + 4'],
          ['3 fazlasının 2 katı','2(x + 3)'],['4 eksiğinin 3 katı','3(x - 4)'],['6 katının 1 eksiği','6x - 1'],['yarısının 3 eksiği','x/2 - 3'],['7 katının 5 fazlası','7x + 5']
        ];
        const [phrase, ans] = cases[t];
        const o = makeOpts(ans, ['3(x - 5)', '2x - 7', '5x - 2', 'x/3 + 4'], t + 9);
        return { themeId: '6_cebir', outcome: 'Cebirsel İfadeler Yazma', text: `“Bir sayının ${phrase}” cümlesini ifade eden cebirsel ifade hangisidir?`, hint: 'Sayıya x diyerek söylenen işlemleri sırasıyla yaz.', ...o, explanation: `Sözel ifadenin cebirsel karşılığı ${ans} şeklindedir.`, reminder: 'İşlem sırasına dikkat et; önce toplama/çıkarma söylenirse parantez kullanılır.' };
      })(),
      // 10. Örüntüler
      (() => {
        const starts = [4,5,3,6,2,7,8,1,5,9];
        const steps = [3,4,5,3,6,4,3,5,6,4];
        const s = starts[t], d = steps[t];
        const n = 10;
        const ans = s + (n - 1) * d;
        const o = makeOpts(ans, [ans - d, ans + d, ans + 3], t + 10);
        return { themeId: '6_cebir', outcome: 'Sayı Örüntüleri', text: `${s}, ${s+d}, ${s+2*d}, ${s+3*d}, ... sayı örüntüsünün 10. terimi kaçtır?`, hint: `Artış miktarı ${d}. Genel kural (${d}n ${s-d >= 0 ? '+ ' + (s-d) : '- ' + Math.abs(s-d)}) üzerinden n=10 yaz.`, ...o, explanation: `10. terim = ${s} + 9×${d} = ${ans}.`, reminder: '10. terim = 1. terim + 9 × artış miktarı.' };
      })(),
      // 11. Doğruda açılar (SVG)
      (() => {
        const angs = [65,50,72,45,80,55,60,75,40,68];
        const a = angs[t], ans = 180 - a;
        const o = makeOpts(`${ans}°`, [`${90 - a > 0 ? 90 - a : a + 10}°`, `${ans - 10}°`, `${ans + 15}°`], t + 11);
        return {
          themeId: '6_geo_sekil', outcome: 'Komşu, Ters ve Bütünler Açılar',
          text: `Şekilde kesişen iki doğrudan oluşan dar açı ${a}° olduğuna göre komşu bütünler açısı (x) kaç derecedir?`,
          hint: 'Bir doğru üzerindeki komşu iki açının toplamı 180° dir.',
          svg: `<svg viewBox="0 0 260 130" class="w-60 h-32"><line x1="25" y1="90" x2="235" y2="90" stroke="#334155" stroke-width="2.5"/><line x1="75" y1="115" x2="185" y2="20" stroke="#4f46e5" stroke-width="2.5"/><text x="142" y="79" font-size="13" font-weight="700" fill="#047857">${a}°</text><text x="86" y="75" font-size="14" font-weight="700" fill="#b45309">x</text></svg>`,
          ...o,
          explanation: `180° - ${a}° = ${ans}° bulunur.`,
          reminder: 'Bütünler açıların toplamı 180°, tümler açıların toplamı 90° dir.'
        };
      })(),
      // 12. Üçgenin açıları (SVG)
      (() => {
        const pairs = [[48,72],[50,65],[40,85],[55,70],[60,65],[35,95],[70,45],[52,68],[44,86],[62,58]];
        const [a,b] = pairs[t], ans = 180 - a - b;
        const o = makeOpts(`${ans}°`, [`${ans - 10}°`, `${ans + 10}°`, `${ans + 15}°`], t + 12);
        return {
          themeId: '6_geo_sekil', outcome: 'Üçgenin İç Açıları Toplamı',
          text: `Şekildeki üçgenin iki iç açısı ${a}° ve ${b}° olduğuna göre üçüncü iç açısı (?) kaç derecedir?`,
          hint: 'Üçgenin iç açıları toplamı 180° dir.',
          svg: `<svg viewBox="0 0 260 140" class="w-60 h-32"><polygon points="40,115 220,115 115,25" fill="#eef2ff" stroke="#4f46e5" stroke-width="2.5"/><text x="58" y="106" font-size="12" font-weight="700" fill="#1e293b">${a}°</text><text x="172" y="106" font-size="12" font-weight="700" fill="#1e293b">${b}°</text><text x="111" y="48" font-size="13" font-weight="800" fill="#dc2626">?</text></svg>`,
          ...o,
          explanation: `${a}° + ${b}° = ${a+b}°. 180° - ${a+b}° = ${ans}°.`,
          reminder: 'Üçgenin üç iç açısının toplamı her zaman 180° dir.'
        };
      })(),
      // 13. Dörtgen özellikleri
      (() => {
        const qs = [
          ['Köşegenleri hem birbirine dik kesişen hem de eşit uzunlukta olan dörtgen hangisidir?','Kare',['Paralelkenar','Dikdörtgen','Eşkenar Dörtgen']],
          ['Karşılıklı kenarları paralel ve tüm kenar uzunlukları eşit, ancak açıları 90° olmak zorunda olmayan dörtgen hangisidir?','Eşkenar Dörtgen',['Dikdörtgen','Yamuk','Deltoid']],
          ['En az bir çift paralel kenarı bulunan dörtgen çeşidi hangisidir?','Yamuk',['Üçgen','Çember','Beşgen']],
          ['Tüm iç açıları 90° olan ve karşılıklı kenarları eşit uzunluktaki dörtgen hangisidir?','Dikdörtgen',['Yamuk','Eşkenar Dörtgen','Paralelkenar']],
          ['Köşegenleri birbirini ortalayan ancak köşegen uzunlukları eşit olmak zorunda olmayan dörtgen hangisidir?','Paralelkenar',['Kare','Dikdörtgen','Üçgen']]
        ];
        const [qTxt, ans, dist] = qs[t % qs.length];
        const o = makeOpts(ans, dist, t + 13);
        return { themeId: '6_geo_sekil', outcome: 'Dörtgenlerin Kenar ve Köşegen Özellikleri', text: qTxt, hint: 'Dörtgenlerin kenar, açı ve köşegen özelliklerini karşılaştır.', ...o, explanation: `Doğru cevap ${ans}’dir.`, reminder: 'Kare hem dikdörtgenin hem eşkenar dörtgenin tüm özelliklerini taşır.' };
      })(),
      // 14. Üçgenin alanı (SVG)
      (() => {
        const dims = [[10,6],[8,5],[12,7],[14,4],[9,8],[16,5],[11,6],[10,9],[12,5],[14,6]];
        const [b,h] = dims[t], ans = (b * h) / 2;
        const o = makeOpts(`${ans} cm²`, [`${b * h} cm²`, `${b + h} cm²`, `${ans + 8} cm²`], t + 14);
        return {
          themeId: '6_geo_nicelik', outcome: 'Üçgenin Alanı',
          text: `Tabanı ${b} cm ve yüksekliği ${h} cm olan üçgenin alanı kaç cm² dir?`,
          hint: 'Üçgenin alanı = (Taban × Yükseklik) ÷ 2.',
          svg: `<svg viewBox="0 0 260 135" class="w-60 h-32"><polygon points="40,105 220,105 140,22" fill="#fef3c7" stroke="#d97706" stroke-width="2.5"/><line x1="140" y1="22" x2="140" y2="105" stroke="#dc2626" stroke-width="2" stroke-dasharray="4 3"/><text x="146" y="68" font-size="12" font-weight="700" fill="#dc2626">${h} cm</text><text x="112" y="124" font-size="12" font-weight="700" fill="#1e293b">${b} cm</text></svg>`,
          ...o,
          explanation: `(${b} × ${h}) ÷ 2 = ${ans} cm².`,
          reminder: 'Üçgen alanında 2’ye bölmeyi unutma!'
        };
      })(),
      // 15. Paralelkenarın alanı (SVG)
      (() => {
        const dims = [[12,5],[9,6],[11,4],[14,5],[8,7],[15,4],[10,6],[13,5],[9,8],[11,7]];
        const [b,h] = dims[t], ans = b * h;
        const o = makeOpts(`${ans} cm²`, [`${ans / 2} cm²`, `${2*(b+h)} cm²`, `${ans + 10} cm²`], t + 15);
        return {
          themeId: '6_geo_nicelik', outcome: 'Paralelkenarın Alanı',
          text: `Tabanı ${b} cm ve yüksekliği ${h} cm olan paralelkenarın alanı kaç cm² dir?`,
          hint: 'Paralelkenarın alanı = Taban × Yükseklik.',
          svg: `<svg viewBox="0 0 260 130" class="w-60 h-32"><polygon points="65,25 225,25 190,100 30,100" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.5"/><line x1="65" y1="25" x2="65" y2="100" stroke="#dc2626" stroke-width="2" stroke-dasharray="4 3"/><text x="72" y="68" font-size="12" font-weight="700" fill="#dc2626">${h} cm</text><text x="98" y="118" font-size="12" font-weight="700" fill="#1e293b">${b} cm</text></svg>`,
          ...o,
          explanation: `${b} × ${h} = ${ans} cm².`,
          reminder: 'Paralelkenarın alanı = Taban × Yükseklik (2’ye bölünmez).'
        };
      })(),
      // 16. Çemberin çevresi (SVG)
      (() => {
        const radii = [5,4,6,7,8,3,9,10,12,15];
        const r = radii[t], ans = 2 * 3 * r;
        const o = makeOpts(`${ans} cm`, [`${3 * r} cm`, `${3 * r * r} cm`, `${ans + 6} cm`], t + 16);
        return {
          themeId: '6_geo_nicelik', outcome: 'Çemberin Çevresi',
          text: `Yarıçapı (r) ${r} cm olan çemberin çevresi kaç cm dir? (π = 3 alınız.)`,
          hint: 'Çemberin çevresi = 2 × π × r.',
          svg: `<svg viewBox="0 0 220 130" class="w-52 h-32"><circle cx="110" cy="65" r="46" fill="#f5f3ff" stroke="#7c3aed" stroke-width="2.5"/><circle cx="110" cy="65" r="3" fill="#7c3aed"/><line x1="110" y1="65" x2="156" y2="65" stroke="#dc2626" stroke-width="2"/><text x="118" y="58" font-size="12" font-weight="700" fill="#dc2626">r = ${r} cm</text></svg>`,
          ...o,
          explanation: `2 × 3 × ${r} = ${ans} cm.`,
          reminder: 'Çemberin çevresi = 2 × π × r.'
        };
      })(),
      // 17. Aritmetik Ortalama
      (() => {
        const sets = [
          [8,12,15,9,16,12],[10,14,18,12,16,14],[6,10,14,8,12,10],[15,20,10,25,30,20],[7,9,11,13,10,10],
          [12,18,14,16,20,16],[5,15,10,20,25,15],[11,13,17,19,15,15],[9,12,15,18,21,15],[14,16,22,18,20,18]
        ];
        const [a,b,c,d,e,ans] = sets[t];
        const o = makeOpts(ans, [ans - 2, ans + 1, ans + 3], t + 17);
        return { themeId: '6_istatistik', outcome: 'Aritmetik Ortalama', text: `Bir öğrencinin 5 günde çözdüğü soru sayıları ${a}, ${b}, ${c}, ${d} ve ${e} olduğuna göre aritmetik ortalaması kaçtır?`, hint: 'Tüm sayıları toplayıp 5’e böl.', ...o, explanation: `Toplam = ${ans * 5}, Ortalama = ${ans * 5} ÷ 5 = ${ans}.`, reminder: 'Aritmetik Ortalama = Veriler Toplamı ÷ Veri Sayısı.' };
      })(),
      // 18. Deneysel Olasılık
      (() => {
        const exps = [
          [20,12,'3/5'],[20,8,'2/5'],[25,15,'3/5'],[30,18,'3/5'],[40,10,'1/4'],
          [50,30,'3/5'],[24,18,'3/4'],[32,8,'1/4'],[40,24,'3/5'],[16,12,'3/4']
        ];
        const [tot, hit, ans] = exps[t];
        const o = makeOpts(ans, ['1/2', '1/5', '2/3', '4/5'], t + 18);
        return { themeId: '6_olasilik', outcome: 'Deneysel Olasılık (Göreli Sıklık)', text: `Bir deneyde madeni para ${tot} kez atılmış ve ${hit} kez yazı gelmiştir. Yazı gelme olayının deneysel olasılığı kaçtır?`, hint: `${hit}/${tot} oranını yazıp en sade haline getir.`, ...o, explanation: `${hit}/${tot} kesri sadeleştirildiğinde ${ans} bulunur.`, reminder: 'Deneysel olasılık = Gerçekleşen İstenen Sayısı ÷ Toplam Deney Sayısı.' };
      })()
    ];
    return list.map((q, idx) => ({ ...q, id: `${prefix}_q${idx + 1}`, testNumber }));
  }

  if (grade === '7') {
    const list = [
      // 1. Tam sayılarla toplama-çıkarma
      (() => {
        const cases = [[-7,12,-3,8],[-5,9,-4,8],[-10,15,-2,7],[-8,6,-5,3],[-12,20,-4,12],[-6,14,-1,9],[-9,11,-6,8],[-4,10,-7,13],[-15,18,-5,8],[-3,12,-8,17]];
        const [a,b,c,ans] = cases[t];
        const o = makeOpts(`+${ans}`, [`+${ans - 4}`, `-${ans}`, `+${ans + 5}`], t + 1);
        return { themeId: '7_sayilar', outcome: 'Tam Sayılarla Toplama ve Çıkarma', text: `(${a}) + (+${b}) - (${c}) işleminin sonucu kaçtır?`, hint: `Çıkarma işleminde iki eksi yan yana gelince artıya dönüşür: - (${c}) = +${Math.abs(c)}.`, ...o, explanation: `(${a}) + (+${b}) = ${a+b}. Ardından ${a+b} + ${Math.abs(c)} = +${ans}.`, reminder: 'Tam sayılarda çıkarma, çıkanın işaretini değiştirip toplamaktır.' };
      })(),
      // 2. Tam sayılarla çarpma-bölme
      (() => {
        const cases = [[-6,4,-3,8],[-8,3,-4,6],[-9,4,-6,6],[-10,3,-5,6],[-12,2,-4,6],[-6,6,-9,4],[-8,5,-4,10],[-12,3,-9,4],[-15,2,-5,6],[-9,6,-3,18]];
        const [a,b,c,ans] = cases[t];
        const o = makeOpts(`+${ans}`, [`-${ans}`, `+${ans + 2}`, `-${ans + 4}`], t + 2);
        return { themeId: '7_sayilar', outcome: 'Tam Sayılarla Çarpma ve Bölme', text: `(${a}) × (+${b}) ÷ (${c}) işleminin sonucu kaçtır?`, hint: 'Önce çarpma sonra bölme yap; (-)(-) bölümü (+) olur.', ...o, explanation: `(${a * b}) ÷ (${c}) = +${ans}.`, reminder: 'Aynı işaretlilerin çarpımı/bölümü (+), zıt işaretlilerin (-) dir.' };
      })(),
      // 3. Rasyonel sayılarla toplama
      (() => {
        const cases = [
          ['(-1/2) + (3/4)','1/4'],['(-1/3) + (5/6)','1/2'],['(-2/5) + (7/10)','3/10'],['(-1/4) + (5/8)','3/8'],['(-3/4) + (1/2)','-1/4'],
          ['(-1/2) + (5/6)','1/3'],['(-3/10) + (4/5)','1/2'],['(-1/6) + (2/3)','1/2'],['(-3/8) + (3/4)','3/8'],['(-2/3) + (5/6)','1/6']
        ];
        const [expr, ans] = cases[t];
        const o = makeOpts(ans, ['2/3', '-3/4', '5/8', '1/8'], t + 3);
        return { themeId: '7_sayilar', outcome: 'Rasyonel Sayılarla İşlemler', text: `${expr} işleminin sonucu kaçtır?`, hint: 'Paydaları eşitledikten sonra payları işaretlerine göre topla.', ...o, explanation: `Paydalar eşitlendiğinde sonuç ${ans} bulunur.`, reminder: 'Rasyonel sayılarda önce payda eşitlenir.' };
      })(),
      // 4. Rasyonel çıkarma
      (() => {
        const cases = [['1 - 1/3','2/3'],['1 - 2/5','3/5'],['1 - 3/4','1/4'],['2 - 1/2','3/2'],['1 - 5/8','3/8'],['2 - 2/3','4/3'],['1 - 3/7','4/7'],['1 - 4/9','5/9'],['2 - 3/4','5/4'],['1 - 5/6','1/6']];
        const [expr, ans] = cases[t];
        const o = makeOpts(ans, ['1/2', '7/8', '2/5', '5/6'], t + 4);
        return { themeId: '7_sayilar', outcome: 'Rasyonel Sayılarda Çıkarma', text: `${expr} işleminin sonucu kaçtır?`, hint: 'Tam sayının paydasını eşitleyerek çıkarma yap.', ...o, explanation: `Sonuç ${ans} bulunur.`, reminder: 'Tam sayıyı kesre çevirip payda eşitle.' };
      })(),
      // 5. Doğru orantı
      (() => {
        const cases = [[3,90,5,150,'elma'],[4,120,7,210,'armut'],[2,70,5,175,'muz'],[5,150,8,240,'portakal'],[3,75,4,100,'çilek'],[6,180,5,150,'üzüm'],[4,100,9,225,'kiraz'],[5,200,3,120,'peynir'],[2,80,7,280,'zeytin'],[3,120,6,240,'bal']];
        const [k1,p1,k2,ans,item] = cases[t];
        const o = makeOpts(`${ans} TL`, [`${ans - 30} TL`, `${ans + 25} TL`, `${ans + 50} TL`], t + 5);
        return { themeId: '7_oran', outcome: 'Doğru Orantı Problemleri', text: `${k1} kg ${item} ${p1} TL olduğuna göre aynı üründen ${k2} kg alınırsa kaç TL ödenir?`, hint: `Önce 1 kg fiyatını (${p1} ÷ ${k1}) bul.`, ...o, explanation: `1 kg = ${p1/k1} TL. ${k2} kg = ${ans} TL.`, reminder: 'Doğru orantıda iki çokluk aynı oranda artar veya azalır.' };
      })(),
      // 6. Yüzde artış
      (() => {
        const cases = [[400,20,480],[200,25,250],[300,10,330],[500,20,600],[250,20,300],[600,15,690],[150,20,180],[800,10,880],[350,20,420],[1000,12,1120]];
        const [p,pct,ans] = cases[t];
        const o = makeOpts(`${ans} TL`, [`${p + pct} TL`, `${ans - 20} TL`, `${ans + 40} TL`], t + 6);
        return { themeId: '7_oran', outcome: 'Yüzde Artış (Zam) Hesaplama', text: `${p} TL’lik bir ürüne %${pct} zam yapılırsa yeni fiyatı kaç TL olur?`, hint: `${p}’ün %${pct}’ini bulup ${p}’ye ekle.`, ...o, explanation: `Zam = ${ans - p} TL. Yeni fiyat = ${ans} TL.`, reminder: 'Zam miktarı ana fiyata eklenir.' };
      })(),
      // 7. Cebirsel toplama
      (() => {
        const cases = [
          ['(3x + 4) + (2x - 1)','5x + 3'],['(4x + 5) + (3x - 2)','7x + 3'],['(5x - 3) + (2x + 7)','7x + 4'],['(2x + 6) + (4x - 4)','6x + 2'],['(6x - 5) + (x + 8)','7x + 3'],
          ['(3x + 2) + (5x + 4)','8x + 6'],['(7x - 4) + (2x - 1)','9x - 5'],['(4x + 9) + (x - 3)','5x + 6'],['(2x - 5) + (6x + 9)','8x + 4'],['(5x + 1) + (3x + 5)','8x + 6']
        ];
        const [expr, ans] = cases[t];
        const o = makeOpts(ans, ['5x + 5', '6x - 3', '7x - 2', '9x + 1'], t + 7);
        return { themeId: '7_cebir', outcome: 'Cebirsel İfadelerle Toplama', text: `${expr} işleminin en sade hali hangisidir?`, hint: 'x’li terimleri kendi arasında, sayıları kendi arasında topla.', ...o, explanation: `Benzer terimler toplandığında ${ans} elde edilir.`, reminder: 'Sadece benzer terimler toplanıp çıkarılır.' };
      })(),
      // 8. Denklemler
      (() => {
        const cases = [[2,-5,11,8],[3,4,19,5],[4,-3,13,4],[2,7,15,4],[5,-2,18,4],[3,-6,12,6],[4,2,22,5],[2,-9,7,8],[6,3,27,4],[5,5,30,5]];
        const [a,b,c,ans] = cases[t];
        const bStr = b >= 0 ? `+ ${b}` : `- ${Math.abs(b)}`;
        const o = makeOpts(ans, [ans - 2, ans + 3, ans + 6], t + 8);
        return { themeId: '7_cebir', outcome: 'Birinci Dereceden Denklemler', text: `${a}x ${bStr} = ${c} denklemini sağlayan x değeri kaçtır?`, hint: `Sabit sayıyı karşıya işaret değiştirerek geçir, sonra x’in katsayısı ${a}’ya böl.`, ...o, explanation: `${a}x = ${c - b} → x = ${ans}.`, reminder: 'Eşitliğin karşı tarafına geçen terimin işareti değişir.' };
      })(),
      // 9. Paralel doğrular ve açılar (SVG)
      (() => {
        const angs = [70,65,80,55,75,60,50,85,48,72];
        const a = angs[t];
        const o = makeOpts(`${a}°`, [`${180 - a}°`, `${90 - a > 0 ? 90 - a : a + 15}°`, `${a + 20}°`], t + 9);
        return {
          themeId: '7_geo', outcome: 'Paralel İki Doğru ve Kesenle Oluşan Açılar',
          text: `Şekilde d₁ // d₂ olduğuna göre yöndeş açılardan x kaç derecedir?`,
          hint: 'Paralel iki doğrunun bir kesenle oluşturduğu yöndeş açılar eşittir.',
          svg: `<svg viewBox="0 0 260 130" class="w-60 h-32"><line x1="25" y1="42" x2="235" y2="42" stroke="#334155" stroke-width="2.5"/><line x1="25" y1="92" x2="235" y2="92" stroke="#334155" stroke-width="2.5"/><line x1="80" y1="115" x2="175" y2="15" stroke="#4f46e5" stroke-width="2.5"/><text x="155" y="36" font-size="12" font-weight="700" fill="#047857">${a}°</text><text x="108" y="86" font-size="13" font-weight="700" fill="#dc2626">x</text></svg>`,
          ...o,
          explanation: `Yöndeş açılar eşit olduğundan x = ${a}°.`,
          reminder: 'Paralel doğrularda yöndeş, iç ters ve dış ters açılar eşittir.'
        };
      })(),
      // 10. Çokgenlerin iç açıları
      (() => {
        const polys = [[5,'beşgen',540],[6,'altıgen',720],[7,'yedigen',900],[8,'sekizgen',1080],[9,'dokuzgen',1260],[10,'ongen',1440],[4,'dörtgen',360],[5,'beşgen',540],[6,'altıgen',720],[8,'sekizgen',1080]];
        const [n, name, ans] = polys[t];
        const o = makeOpts(`${ans}°`, [`${ans - 180}°`, `${ans + 180}°`, `${n * 90}°`], t + 10);
        return { themeId: '7_geo', outcome: 'Çokgenlerin İç Açıları Toplamı', text: `Bir ${name}in iç açılarının ölçüleri toplamı kaç derecedir?`, hint: `Formül: (n - 2) × 180° (burada n = ${n}).`, ...o, explanation: `(${n} - 2) × 180° = ${ans}°.`, reminder: 'Çokgenin iç açıları toplamı = (Kenar sayısı - 2) × 180°.' };
      })(),
      // 11. Dairenin alanı (SVG)
      (() => {
        const radii = [4,5,3,6,2,7,8,9,10,1];
        const r = radii[t], ans = 3 * r * r;
        const o = makeOpts(`${ans} cm²`, [`${2 * 3 * r} cm²`, `${3 * r} cm²`, `${ans + 12} cm²`], t + 11);
        return {
          themeId: '7_geo', outcome: 'Dairenin Alanı',
          text: `Yarıçapı r = ${r} cm olan dairenin alanı kaç cm² dir? (π = 3 alınız.)`,
          hint: 'Dairenin alanı = π × r².',
          svg: `<svg viewBox="0 0 220 125" class="w-52 h-28"><circle cx="110" cy="62" r="44" fill="#d1fae5" stroke="#059669" stroke-width="2.5"/><circle cx="110" cy="62" r="3" fill="#059669"/><line x1="110" y1="62" x2="154" y2="62" stroke="#dc2626" stroke-width="2"/><text x="116" y="55" font-size="12" font-weight="700" fill="#dc2626">r = ${r} cm</text></svg>`,
          ...o,
          explanation: `3 × ${r}² = ${ans} cm².`,
          reminder: 'Dairenin alanı = π × r².'
        };
      })(),
      // 12. Daire grafiği
      (() => {
        const cases = [[360,90,90],[360,120,120],[180,45,90],[120,30,90],[90,30,120],[72,18,90],[180,60,120],[360,60,60],[120,40,120],[90,15,60]];
        const [tot, part, ans] = cases[t];
        const o = makeOpts(`${ans}°`, [`${ans - 30}°`, `${ans + 30}°`, `${Math.round(ans/2)}°`], t + 12);
        return { themeId: '7_veri', outcome: 'Daire Grafiği Yorumlama', text: `${tot} öğrencinin katıldığı bir ankette ${part} öğrenci kitap okumayı seçmiştir. Bu grubun daire grafiğindeki merkez açısı kaç derecedir?`, hint: `(${part} / ${tot}) × 360° hesabını yap.`, ...o, explanation: `(${part} ÷ ${tot}) × 360° = ${ans}°.`, reminder: 'Merkez açı = (Parça / Bütün) × 360°.' };
      })(),
      // 13. Ortanca (Medyan)
      (() => {
        const sets = [[4,7,7,10,12,7],[3,5,8,11,14,8],[2,6,9,9,15,9],[5,10,12,18,20,12],[1,4,6,8,10,6],[7,9,11,13,17,11],[6,8,10,14,19,10],[10,12,15,18,22,15],[3,7,13,16,21,13],[8,11,14,19,25,14]];
        const [a,b,c,d,e,ans] = sets[t];
        const o = makeOpts(ans, [a, e, ans + 2], t + 13);
        return { themeId: '7_veri', outcome: 'Ortanca (Medyan)', text: `${a}, ${b}, ${c}, ${d}, ${e} veri grubunun ortanca (medyan) değeri kaçtır?`, hint: 'Küçükten büyüğe sıralı verilerde tam ortadaki sayı ortancadır.', ...o, explanation: `5 verinin tam ortasındaki 3. sayı ${ans}’dir.`, reminder: 'Ortanca için verileri sıralamayı unutma.' };
      })(),
      // 14. Basit olasılık
      (() => {
        const qs = [
          ['Hilesiz bir zar atıldığında üst yüzeye gelen sayının çift olma olasılığı kaçtır?','1/2',['1/6','1/3','2/3']],
          ['Hilesiz bir zar atıldığında üst yüzeye gelen sayının 4’ten büyük olma olasılığı kaçtır?','1/3',['1/6','1/2','2/3']],
          ['Hilesiz bir zar atıldığında üst yüzeye gelen sayının 3’ten küçük olma olasılığı kaçtır?','1/3',['1/6','1/2','5/6']],
          ['Hilesiz bir zar atıldığında üst yüzeye gelen sayının tek olma olasılığı kaçtır?','1/2',['1/3','1/6','2/3']],
          ['Hilesiz bir zar atıldığında üst yüzeye gelen sayının 5’ten küçük olma olasılığı kaçtır?','2/3',['1/2','1/3','5/6']]
        ];
        const [qTxt, ans, dist] = qs[t % qs.length];
        const o = makeOpts(ans, dist, t + 14);
        return { themeId: '7_veri', outcome: 'Basit Olayların Olasılığı', text: qTxt, hint: 'Zarda 6 durum vardır (1,2,3,4,5,6); istenen durum sayısını 6’ya böl.', ...o, explanation: `İstenen durumların sayısı tüm durumlara bölünerek ${ans} bulunur.`, reminder: 'Olasılık = İstenen Durum / Tüm Durumlar.' };
      })()
    ];
    return list.map((q, idx) => ({ ...q, id: `${prefix}_q${idx + 1}`, testNumber }));
  }

  // 8. Sınıf (15 soru × 10 test = 150 özgün soru)
  const list8 = [
    // 1. EBOB
    (() => {
      const pairs = [[24,36,12],[18,24,6],[30,45,15],[16,24,8],[20,30,10],[28,42,14],[36,48,12],[40,60,20],[27,36,9],[32,48,16]];
      const [a,b,ans] = pairs[t];
      const o = makeOpts(ans, [ans / 2, ans * 2, a + b], t + 1);
      return { themeId: '8_carpan_uslu', outcome: 'EBOB (En Büyük Ortak Bölen)', text: `${a} ve ${b} sayılarının en büyük ortak böleni (EBOB) kaçtır?`, hint: `Hem ${a}’yı hem ${b}’yi bölen en büyük sayıyı bul.`, ...o, explanation: `${a} ve ${b}’nin en büyük ortak böleni ${ans}’dir.`, reminder: 'EBOB, her iki sayıyı da bölen ortak çarpanların çarpımıdır.' };
    })(),
    // 2. Üslü ifadeler
    (() => {
      const cases = [['2³ × 2⁴','2⁷'],['3² × 3⁵','3⁷'],['5⁴ × 5²','5⁶'],['2⁵ × 2³','2⁸'],['7³ × 7²','7⁵'],['3⁴ × 3⁴','3⁸'],['2⁶ ÷ 2²','2⁴'],['5⁷ ÷ 5³','5⁴'],['3⁸ ÷ 3⁵','3³'],['10⁵ ÷ 10²','10³']];
      const [expr, ans] = cases[t];
      const o = makeOpts(ans, ['2¹²', '4⁷', '3¹⁰', '5⁸'], t + 2);
      return { themeId: '8_carpan_uslu', outcome: 'Üslü İfadelerle İşlemler', text: `${expr} işleminin sonucu aşağıdakilerden hangisine eşittir?`, hint: 'Tabanlar aynıysa çarpmada üsler toplanır, bölmede çıkarılır.', ...o, explanation: `Üs kuralı uygulandığında sonuç ${ans} olur.`, reminder: 'aᵐ × aⁿ = aᵐ⁺ⁿ ve aᵐ ÷ aⁿ = aᵐ⁻ⁿ.' };
    })(),
    // 3. Bilimsel gösterim
    (() => {
      const cases = [
        ['45.000.000','4,5 × 10⁷'],['320.000','3,2 × 10⁵'],['7.800.000','7,8 × 10⁶'],['125.000.000','1,25 × 10⁸'],['64.000','6,4 × 10⁴'],
        ['910.000.000','9,1 × 10⁸'],['53.000.000','5,3 × 10⁷'],['2.400.000','2,4 × 10⁶'],['860.000','8,6 × 10⁵'],['19.000.000','1,9 × 10⁷']
      ];
      const [num, ans] = cases[t];
      const o = makeOpts(ans, ['45 × 10⁶', '0,45 × 10⁸', '3,2 × 10⁶', '7,8 × 10⁵'], t + 3);
      return { themeId: '8_carpan_uslu', outcome: 'Bilimsel Gösterim', text: `${num} sayısının bilimsel gösterimi hangisidir?`, hint: 'Katsayı 1 ile 10 arasında olacak şekilde virgülü sola kaydır.', ...o, explanation: `Doğru bilimsel gösterim ${ans} şeklindedir.`, reminder: 'Bilimsel gösterim a × 10ⁿ ve 1 ≤ |a| < 10.' };
    })(),
    // 4. a√b biçimi
    (() => {
      const cases = [['√72','6√2'],['√48','4√3'],['√50','5√2'],['√75','5√3'],['√32','4√2'],['√98','7√2'],['√45','3√5'],['√80','4√5'],['√108','6√3'],['√27','3√3']];
      const [rad, ans] = cases[t];
      const o = makeOpts(ans, ['3√2', '8√2', '2√6', '9√3'], t + 4);
      return { themeId: '8_karekok_veri', outcome: 'Kareköklü Sayıyı a√b Biçiminde Yazma', text: `${rad} kareköklü ifadesinin a√b biçimindeki yazılışı hangisidir?`, hint: 'Kök içini en büyük tam kare çarpan × diğer sayı olarak ayır.', ...o, explanation: `Tam kare çarpan kök dışına çıkarıldığında ${ans} olur.`, reminder: 'Tam kare sayılar: 4, 9, 16, 25, 36, 49, 64...' };
    })(),
    // 5. Kareköklü toplama
    (() => {
      const cases = [['3√5 + 2√5','5√5'],['4√2 + 3√2','7√2'],['6√3 - 2√3','4√3'],['5√7 + √7','6√7'],['8√2 - 5√2','3√2'],['2√6 + 5√6','7√6'],['9√3 - 4√3','5√3'],['3√10 + 4√10','7√10'],['7√5 - 2√5','5√5'],['6√2 + 2√2','8√2']];
      const [expr, ans] = cases[t];
      const o = makeOpts(ans, ['5√10', '6√5', '2√3', '9√7'], t + 5);
      return { themeId: '8_karekok_veri', outcome: 'Kareköklü İfadelerde Toplama/Çıkarma', text: `${expr} işleminin sonucu kaçtır?`, hint: 'Kök içleri aynıyken sadece katsayılar toplanır veya çıkarılır.', ...o, explanation: `Katsayılar arasında işlem yapıldığında sonuç ${ans}.`, reminder: 'Kök içi sabit kalır, katsayılar toplanır/çıkarılır.' };
    })(),
    // 6. Daire grafiği
    (() => {
      const cases = [[120,120,40],[180,90,45],[360,100,100],[240,60,40],[90,120,30],[120,90,30],[180,120,60],[360,72,72],[200,90,50],[160,90,40]];
      const [tot, ang, ans] = cases[t];
      const o = makeOpts(ans, [ans - 10, ans + 15, ans + 20], t + 6);
      return { themeId: '8_karekok_veri', outcome: 'Daire Grafiğinde Veri Hesaplama', text: `Bir bahçedeki ${tot} ağacın daire grafiğinde elma ağaçlarına ${ang}° lik merkez açı düşüyorsa kaç elma ağacı vardır?`, hint: `${tot} × (${ang} / 360) hesabını yap.`, ...o, explanation: `(${ang}/360) × ${tot} = ${ans} ağaç.`, reminder: 'Açının 360° ye oranı, grubun toplama oranına eşittir.' };
    })(),
    // 7. Olasılık
    (() => {
      const qs = [
        ['1’den 10’a kadar kartlardan rastgele seçilen birinin asal sayı olma olasılığı kaçtır?','2/5',['3/10','1/2','3/5']],
        ['1’den 12’ye kadar kartlardan rastgele seçilen birinin 3’ün katı olma olasılığı kaçtır?','1/3',['1/4','1/2','5/12']],
        ['1’den 8’e kadar kartlardan rastgele seçilen birinin çift sayı olma olasılığı kaçtır?','1/2',['1/4','3/8','5/8']],
        ['1’den 9’a kadar kartlardan rastgele seçilen birinin tam kare sayı olma olasılığı kaçtır?','1/3',['2/9','4/9','1/9']],
        ['1’den 10’a kadar kartlardan rastgele seçilen birinin 7’den büyük olma olasılığı kaçtır?','3/10',['1/5','2/5','1/2']]
      ];
      const [qTxt, ans, dist] = qs[t % qs.length];
      const o = makeOpts(ans, dist, t + 7);
      return { themeId: '8_olasilik_cebir', outcome: 'Basit Olayların Olasılığı', text: qTxt, hint: 'İstenen şartı sağlayan sayıları tek tek say ve toplam kart sayısına böl.', ...o, explanation: `İstenen / Toplam oranı sadeleştirildiğinde ${ans}.`, reminder: 'Olasılık = İstenen Durum Sayısı ÷ Tüm Olası Durumlar.' };
    })(),
    // 8. Özdeşlikler
    (() => {
      const cases = [
        ['(x + 3)²','x² + 6x + 9'],['(x + 4)²','x² + 8x + 16'],['(x - 2)²','x² - 4x + 4'],['(x + 5)²','x² + 10x + 25'],['(x - 3)²','x² - 6x + 9'],
        ['(x + 6)²','x² + 12x + 36'],['(x - 5)²','x² - 10x + 25'],['(x + 1)²','x² + 2x + 1'],['(x - 4)²','x² - 8x + 16'],['(x + 7)²','x² + 14x + 49']
      ];
      const [expr, ans] = cases[t];
      const o = makeOpts(ans, ['x² + 9', 'x² + 3x + 9', 'x² - 16', 'x² + 4x + 16'], t + 8);
      return { themeId: '8_olasilik_cebir', outcome: 'Özdeşlikler', text: `${expr} ifadesinin özdeşi hangisidir?`, hint: '(a ± b)² = a² ± 2ab + b² formülünü uygula.', ...o, explanation: `Tam kare açılımı ${ans} olur.`, reminder: 'Tam kare açılımında ortadaki 2ab terimini unutma!' };
    })(),
    // 9. İki kare farkı
    (() => {
      const nums = [5,4,6,7,3,8,9,10,2,11];
      const k = nums[t];
      const ans = `(x - ${k})(x + ${k})`;
      const o = makeOpts(ans, [`(x - ${k})²`, `(x + ${k})²`, `(x - ${k*k})(x + 1)`], t + 9);
      return { themeId: '8_olasilik_cebir', outcome: 'İki Kare Farkı ile Çarpanlara Ayırma', text: `x² - ${k*k} cebirsel ifadesinin çarpanlarına ayrılmış hali hangisidir?`, hint: `${k*k} = ${k}² olduğundan a² - b² = (a - b)(a + b).`, ...o, explanation: `x² - ${k}² = ${ans}.`, reminder: 'İki kare farkı: a² - b² = (a - b)(a + b).' };
    })(),
    // 10. Eğim
    (() => {
      const ms = [3,2,4,5,-2,6,-3,7,8,-4];
      const bs = [-4,5,-1,3,7,-2,9,-5,1,6];
      const m = ms[t], b = bs[t];
      const bStr = b >= 0 ? `+ ${b}` : `- ${Math.abs(b)}`;
      const o = makeOpts(m, [b, m + 1, -m], t + 10);
      return { themeId: '8_denklem', outcome: 'Doğrunun Eğimi', text: `y = ${m}x ${bStr} doğrusunun eğimi kaçtır?`, hint: 'y = mx + n denkleminde x’in katsayısı eğimi verir.', ...o, explanation: `x’in katsayısı ${m} olduğu için eğim ${m}’dir.`, reminder: 'y = mx + n biçiminde m = eğim.' };
    })(),
    // 11. Eşitsizlikler
    (() => {
      const cases = [[2,1,9,4],[3,2,14,4],[2,-1,7,4],[4,1,17,4],[3,-2,13,5],[2,3,11,4],[5,1,21,4],[2,-3,9,6],[3,1,19,6],[4,-2,14,4]];
      const [a,b,c,ans] = cases[t];
      const bStr = b >= 0 ? `+ ${b}` : `- ${Math.abs(b)}`;
      const o = makeOpts(ans, [ans - 1, ans + 1, ans + 3], t + 11);
      return { themeId: '8_denklem', outcome: 'Birinci Dereceden Eşitsizlikler', text: `${a}x ${bStr} ≤ ${c} eşitsizliğini sağlayan en büyük x tam sayısı kaçtır?`, hint: `Sabit sayıyı karşıya geçirip ${a}’ya böl.`, ...o, explanation: `x ≤ ${ans} olduğundan en büyük tam sayı ${ans}’tür.`, reminder: '≤ sembolünde sınır değeri çözüme dahildir.' };
    })(),
    // 12. Üçgen eşitsizliği
    (() => {
      const pairs = [[5,8,4],[4,9,6],[6,10,5],[3,7,5],[7,12,6],[5,11,7],[4,10,7],[6,13,8],[8,14,7],[5,9,5]];
      const [a,b,ans] = pairs[t];
      const o = makeOpts(ans, [b - a, ans + 2, a + b], t + 12);
      return { themeId: '8_ucgen', outcome: 'Üçgen Eşitsizliği', text: `Kenar uzunlukları ${a} cm, ${b} cm ve x cm olan bir üçgende x’in alabileceği en küçük tam sayı değeri kaçtır?`, hint: `|${b} - ${a}| < x < ${b} + ${a}.`, ...o, explanation: `${b - a} < x < ${b + a} aralığında en küçük tam sayı ${ans}’tür.`, reminder: 'Üçgen eşitsizliği: Fark < x < Toplam.' };
    })(),
    // 13. Pisagor bağıntısı (SVG)
    (() => {
      const triples = [[6,8,10],[3,4,5],[5,12,13],[8,15,17],[9,12,15],[6,8,10],[12,16,20],[15,20,25],[3,4,5],[5,12,13]];
      const [a,b,ans] = triples[t];
      const o = makeOpts(`${ans} cm`, [`${ans - 2} cm`, `${ans + 2} cm`, `${a + b} cm`], t + 13);
      return {
        themeId: '8_ucgen', outcome: 'Pisagor Bağıntısı',
        text: `Dik kenarları ${a} cm ve ${b} cm olan dik üçgenin hipotenüsü (x) kaç cm dir?`,
        hint: `a² + b² = x² bağıntısını uygula.`,
        svg: `<svg viewBox="0 0 240 130" class="w-56 h-30"><polygon points="50,105 180,105 50,25" fill="#d1fae5" stroke="#059669" stroke-width="2.5"/><rect x="50" y="93" width="12" height="12" fill="none" stroke="#059669" stroke-width="1.5"/><text x="16" y="70" font-size="12" font-weight="700" fill="#1e293b">${a} cm</text><text x="100" y="122" font-size="12" font-weight="700" fill="#1e293b">${b} cm</text><text x="122" y="60" font-size="13" font-weight="800" fill="#dc2626">x</text></svg>`,
        ...o,
        explanation: `${a}² + ${b}² = ${ans}² olduğundan x = ${ans} cm.`,
        reminder: 'Özel dik üçgenler: 3-4-5, 5-12-13, 8-15-17 ve katları.'
      };
    })(),
    // 14. Yansıma
    (() => {
      const pts = [[3,-2],[4,-5],[-2,6],[5,-1],[-4,-3],[2,-7],[-6,4],[1,-5],[7,-3],[-3,8]];
      const [x,y] = pts[t];
      const isXAxis = t % 2 === 0;
      const ans = isXAxis ? `(${x}, ${-y})` : `(${-x}, ${y})`;
      const o = makeOpts(ans, [`(${-x}, ${-y})`, `(${x}, ${y})`, `(${y}, ${x})`], t + 14);
      return { themeId: '8_donusum_cisim', outcome: 'Koordinat Sisteminde Yansıma', text: `Koordinat sisteminde A(${x}, ${y}) noktasının ${isXAxis ? 'x-eksenine' : 'y-eksenine'} göre yansıması olan nokta hangisidir?`, hint: `${isXAxis ? 'x-eksenine göre yansımada y’nin' : 'y-eksenine göre yansımada x’in'} işareti değişir.`, ...o, explanation: `Doğru görüntü noktası ${ans} olur.`, reminder: 'x-ekseni → y işareti değişir; y-ekseni → x işareti değişir.' };
    })(),
    // 15. Silindir hacmi (SVG)
    (() => {
      const dims = [[2,5],[3,4],[2,7],[4,3],[3,5],[5,2],[2,8],[3,6],[4,5],[2,10]];
      const [r,h] = dims[t], ans = 3 * r * r * h;
      const o = makeOpts(`${ans} cm³`, [`${3 * r * h} cm³`, `${2 * 3 * r * h} cm³`, `${ans + 15} cm³`], t + 15);
      return {
        themeId: '8_donusum_cisim', outcome: 'Dik Dairesel Silindirin Hacmi',
        text: `Taban yarıçapı r = ${r} cm ve yüksekliği h = ${h} cm olan dik dairesel silindirin hacmi kaç cm³ tür? (π = 3 alınız.)`,
        hint: 'Silindirin hacmi = π × r² × h.',
        svg: `<svg viewBox="0 0 200 135" class="w-48 h-32"><ellipse cx="100" cy="30" rx="42" ry="12" fill="#fce7f3" stroke="#db2777" stroke-width="2"/><path d="M 58 30 L 58 100 A 42 12 0 0 0 142 100 L 142 30" fill="#fdf2f8" stroke="#db2777" stroke-width="2"/><line x1="100" y1="30" x2="142" y2="30" stroke="#dc2626" stroke-width="1.5"/><text x="108" y="25" font-size="11" font-weight="700" fill="#dc2626">r=${r}</text><text x="148" y="68" font-size="12" font-weight="700" fill="#1e293b">h=${h} cm</text></svg>`,
        ...o,
        explanation: `3 × ${r}² × ${h} = ${ans} cm³.`,
        reminder: 'Silindirin hacmi = Taban Alanı × Yükseklik.'
      };
    })()
  ];
  return list8.map((q, idx) => ({ ...q, id: `${prefix}_q${idx + 1}`, testNumber }));
}

// Tüm 4 kademe × 10 testlik soru havuzunu önceden üret
const QUESTION_BANKS = {};
['5', '6', '7', '8'].forEach(g => {
  QUESTION_BANKS[g] = [];
  for (let t = 1; t <= 10; t++) {
    QUESTION_BANKS[g].push(generateQuestionsForGradeTest(g, t));
  }
});
