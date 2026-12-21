import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Bookmark, BookOpen, ChevronLeft, ChevronRight, ExternalLink, Search, Share2, Copy } from "lucide-react";

type Category = { id: string; title: string; hadeeths_count?: string; parent_id?: string | null };
type HadithSummary = { id: string; title: string; translations?: string[] };
type HadithDetail = {
  id: string; title: string; hadeeth: string; attribution?: string; grade?: string;
  explanation?: string; hints?: string[]; words_meanings?: { word: string; meaning: string }[];
  reference?: string; hadeeth_intro?: string;
};
const API = "https://hadeethenc.com/api/v1";
const SAVED_KEY = "noor-hadeethenc-saved";
const localAdhkar: HadithDetail[] = [
  {id:"dua-1",title:"دعاء جامع لخيري الدنيا والآخرة",hadeeth:"رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ.",grade:"دعاء قرآني",reference:"سورة البقرة: 201",explanation:"دعاء جامع يسأل الله به العبد خير الدنيا والآخرة والنجاة من النار.",hints:["الجمع بين صلاح الدنيا والآخرة.","استحباب الدعاء بالألفاظ القرآنية الجامعة."]},
  {id:"dua-2",title:"دعاء الثبات على الهداية",hadeeth:"رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِنْ لَدُنْكَ رَحْمَةً إِنَّكَ أَنْتَ الْوَهَّابُ.",grade:"دعاء قرآني",reference:"سورة آل عمران: 8",explanation:"سؤال الله الثبات على الحق والرحمة؛ فالقلوب تحتاج إلى تثبيت الله.",hints:["طلب الثبات بعد الهداية.","افتقار العبد إلى رحمة الله."]},
  {id:"dua-3",title:"دعاء طلب العلم",hadeeth:"رَبِّ زِدْنِي عِلْمًا.",grade:"دعاء قرآني",reference:"سورة طه: 114",explanation:"دعاء بطلب الزيادة في العلم النافع والفهم والعمل الصالح.",hints:["فضل العلم النافع.","التواضع ودوام التعلم."]},
  {id:"dua-4",title:"ذكر التسبيح",hadeeth:"سُبْحَانَ اللَّهِ وَبِحَمْدِهِ.",grade:"ذكر ثابت في السنة",reference:"صحيح البخاري وصحيح مسلم",explanation:"تنزيه الله تعالى عن كل نقص مع الثناء عليه وحمده.",hints:["الجمع بين التسبيح والحمد.","الإكثار من ذكر الله."]},
  {id:"dua-5",title:"دعاء الاستغفار",hadeeth:"أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ.",grade:"ذكر مشروع",reference:"صيغة استغفار عامة",explanation:"طلب المغفرة من الله والرجوع إليه بالتوبة الصادقة.",hints:["دوام الاستغفار.","الجمع بين الندم وترك الذنب والعزم على عدم العودة."]}
];
const sourceLinks = [
  { name: "الدرر السنية", url: "https://dorar.net/" },
  { name: "موسوعة الأحاديث الصحيحة", url: "https://surahquran.com/Encyclopedia-Sahih-Prophetic-Hadiths.html" },
];

export default function HadithLibrary({ mode, onCopy, onShare }: {
  mode: "hadith" | "adhkar"; onCopy: (text: string) => void; onShare: (text: string) => void;
}) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryId] = useState("");
  const [items, setItems] = useState<HadithSummary[]>([]);
  const [detail, setDetail] = useState<HadithDetail | null>(null);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState("");
  const [wheelAngle, setWheelAngle] = useState(0);
  const [wheelBusy, setWheelBusy] = useState(false);
  const [saved, setSaved] = useState<string[]>(() => {
    try { const value = JSON.parse(localStorage.getItem(SAVED_KEY) || "[]"); return Array.isArray(value) ? value : []; }
    catch { return []; }
  });

  useEffect(() => {
    let live = true;
    setLoading(true); setError("");
    fetch(`${API}/categories/list/?language=ar`)
      .then(r => { if (!r.ok) throw new Error("categories"); return r.json(); })
      .then((data: Category[]) => {
        if (!Array.isArray(data)) throw new Error("categories");
        if (live) setCategories(data);
      })
      .catch(() => { if (live) setError("تعذر تحميل فهرس الموسوعة الحديثية. تحقق من الاتصال ثم أعد المحاولة."); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, []);

  const visibleCategories = useMemo(() => {
    if (mode === "adhkar") {
      const terms = ["دعاء", "أذكار", "ذكر", "الدعاء", "الاستغفار"];
      const matches = categories.filter(c => terms.some(t => c.title.includes(t)));
      return matches;
    }
    return categories;
  }, [categories, mode]);

  useEffect(() => {
    if (!visibleCategories.length) return;
    if (!visibleCategories.some(c => c.id === categoryId)) {
      const preferred = mode === "adhkar" ? visibleCategories.find(c => /دعاء|أذكار|ذكر/.test(c.title)) : visibleCategories[0];
      setCategoryId(preferred?.id || "");
    }
  }, [visibleCategories, categoryId, mode]);

  useEffect(() => {
    if (!categoryId) return;
    let live = true;
    setLoading(true); setError(""); setDetail(null);
    fetch(`${API}/hadeeths/list/?language=ar&category_id=${encodeURIComponent(categoryId)}&page=${page}&per_page=20`)
      .then(r => { if (!r.ok) throw new Error("list"); return r.json(); })
      .then(data => {
        if (!Array.isArray(data?.data)) throw new Error("list");
        if (live) { setItems(data.data); setLastPage(Number(data.meta?.last_page || 1)); }
      })
      .catch(() => { if (live) setError("تعذر تحميل الأحاديث في هذا الباب. جرّب بابًا آخر أو أعد المحاولة."); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [categoryId, page]);

  useEffect(() => { try { localStorage.setItem(SAVED_KEY, JSON.stringify(saved)); } catch { /* storage may be unavailable */ } }, [saved]);

  const selectedCategory = visibleCategories.find(c => c.id === categoryId);
  const filteredItems = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("ar");
    return q ? items.filter(x => x.title.toLocaleLowerCase("ar").includes(q)) : items;
  }, [items, query]);

  function spinLibraryWheel() {
    if (wheelBusy || !filteredItems.length) return;
    setWheelBusy(true);
    const chosen = filteredItems[Math.floor(Math.random() * filteredItems.length)];
    setWheelAngle(v => v + 1800 + Math.random() * 720);
    window.setTimeout(() => { setWheelBusy(false); void openHadith(chosen.id); }, 4200);
  }
  function readAloud(text: string) {
    if (!("speechSynthesis" in window)) { setError("القراءة الصوتية غير مدعومة على هذا الجهاز."); return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ar-SA"; utterance.rate = 0.85;
    window.speechSynthesis.speak(utterance);
  }

  async function openHadith(id: string) {
    setDetailLoading(true); setError("");
    try {
      const r = await fetch(`${API}/hadeeths/one/?language=ar&id=${encodeURIComponent(id)}`);
      if (!r.ok) throw new Error("detail");
      const data = await r.json();
      if (!data?.hadeeth || !data?.grade) throw new Error("incomplete");
      setDetail(data);
    } catch { setError("تعذر تحميل نص الحديث وشرحه كاملًا. حاول مرة أخرى."); }
    finally { setDetailLoading(false); }
  }

  return <section className="hadith-library">
    <div className="library-intro">
      <span className="eyebrow">موسوعة علمية متجددة</span>
      <h1>{mode === "adhkar" ? "الأدعية والأذكار المأثورة" : "موسوعة الحديث النبوي"}</h1>
      <p>نص الحديث كاملًا، ودرجته، وشرحه، وفوائده، ومعاني المفردات، ومراجعه؛ من الموسوعة الحديثية بموقع HadeethEnc.</p>
      <div className="library-count"><BookOpen size={17}/><b>{categories.length.toLocaleString("ar-DZ")}</b><span>بابًا وفهرسًا متاحًا للتصفح</span></div>
    </div>
    <div className="library-tools">
      <label className="library-category">التصنيف
        <select value={categoryId} onChange={e => { setCategoryId(e.target.value); setPage(1); setDetail(null); }}>
          {visibleCategories.map(c => <option key={c.id} value={c.id}>{c.title} {c.hadeeths_count ? `· ${c.hadeeths_count}` : ""}</option>)}
        </select>
      </label>
      <label className="library-search"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="ابحث في أحاديث هذا الباب…"/></label>
    </div>
    <div className="library-wheel-panel">
      <div className="library-wheel-heading"><b>{mode === "adhkar" ? "عجلة الذكر" : "عجلة الحديث"}</b><span>دع الاختيار العشوائي يفتح لك بابًا جديدًا</span></div>
      <div className="library-wheel-stage"><i className="library-wheel-pointer"/><motion.div className="library-wheel" animate={{ rotate: wheelAngle }} transition={{ duration: 4.2, ease: [0.12, 0.72, 0.12, 1] }}><div className="library-wheel-center">نور<small>NOOR</small></div></motion.div></div>
      <button className="library-wheel-spin" disabled={wheelBusy || (!filteredItems.length && mode !== "adhkar")} onClick={spinLibraryWheel}>{wheelBusy ? "جارٍ تدوير العجلة…" : "✦ أدر العجلة واختر"}</button>
    </div>
    {error && <p className="error">{error}</p>}
    {loading && <p className="library-loading">جارٍ تحميل المحتوى العلمي…</p>}
    {!loading && mode === "adhkar" && !visibleCategories.length && <p className="library-note">مجموعة أذكار وأدعية مختارة من القرآن والأذكار المشروعة؛ مع بيان مصدر كل نص وعدم خلطها بالأحاديث.</p>}{!loading && mode === "adhkar" && !visibleCategories.length && !detail && <div className="library-list">{localAdhkar.map(x=><button className="library-item" key={x.id} onClick={()=>setDetail(x)}><span>{x.title}</span><ChevronLeft size={17}/></button>)}</div>}
    {!loading && !detail && <div className="library-list">
      {filteredItems.map(item => <button className="library-item" key={item.id} onClick={() => void openHadith(item.id)}>
        <span>{item.title}</span><ChevronLeft size={17}/>
      </button>)}
      {!filteredItems.length && <p className="muted">لا توجد نتائج في هذه الصفحة بهذا البحث.</p>}
    </div>}
    {detailLoading && <p className="library-loading">جارٍ تحميل الحديث وشرحه وتخريجه…</p>}
    {detail && <article className="library-detail">
      <button className="library-back" onClick={() => { window.speechSynthesis?.cancel(); setDetail(null); }}>→ العودة إلى القائمة</button>
      <span className="eyebrow">حديث رقم {detail.id}</span>
      <h2>{detail.title}</h2>
      <p className="library-arabic">{detail.hadeeth}</p>
      <div className="library-grade"><b>درجة الحديث: {detail.grade}</b>{detail.attribution && <span>{detail.attribution}</span>}</div>
      {detail.explanation && <section><h3>شرح الحديث</h3><p>{detail.explanation}</p></section>}
      {!!detail.hints?.length && <section><h3>الفوائد والهدايات</h3><ol>{detail.hints.map((hint, i) => <li key={i}>{hint}</li>)}</ol></section>}
      {!!detail.words_meanings?.length && <section><h3>معاني المفردات</h3><dl>{detail.words_meanings.map((w, i) => <div key={i}><dt>{w.word}</dt><dd>{w.meaning}</dd></div>)}</dl></section>}
      {detail.reference && <section><h3>التخريج والمراجع</h3><p className="library-reference">{detail.reference}</p></section>}
      <div className="library-actions"><button onClick={() => readAloud(detail.hadeeth)}>▶ {mode === "adhkar" ? "استمع إلى الذكر" : "استمع إلى الحديث"}</button>
        <button onClick={() => onCopy(detail.hadeeth)}><Copy size={16}/> نسخ المتن</button>
        <button onClick={() => onShare(`${detail.hadeeth}\nالدرجة: ${detail.grade}\nالمصدر: HadeethEnc`)}><Share2 size={16}/> مشاركة</button>
        <button onClick={() => setSaved(v => v.includes(detail.id) ? v.filter(x => x !== detail.id) : [...v, detail.id])}><Bookmark size={16}/>{saved.includes(detail.id) ? "إزالة من المحفوظات" : "حفظ الحديث"}</button>
      </div>
      <p className="library-attribution">المصدر: الموسوعة الحديثية – HadeethEnc. نُقل النص والشرح والدرجة كما وردت في المصدر دون تعديل.</p>
      <a href="https://hadeethenc.com/ar/home" target="_blank" rel="noreferrer">فتح صفحة الحديث في المصدر <ExternalLink size={14}/></a>
    </article>}
    {!detail && !loading && lastPage > 1 && <div className="library-pagination">
      <button disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}><ChevronRight size={16}/> السابق</button>
      <span>صفحة {page.toLocaleString("ar-DZ")} من {lastPage.toLocaleString("ar-DZ")}</span>
      <button disabled={page >= lastPage} onClick={() => setPage(p => Math.min(lastPage, p + 1))}>التالي <ChevronLeft size={16}/></button>
    </div>}
    <div className="library-sources"><b>مراجع إضافية</b>{sourceLinks.map(s => <a key={s.url} href={s.url} target="_blank" rel="noreferrer">{s.name} <ExternalLink size={13}/></a>)}</div>
    <p className="library-note">يُعرض محتوى HadeethEnc مع نسبته إلى مصدره. الدرر السنية وموسوعة سور القرآن متاحتان كرابطين مرجعيين؛ ولا ننسخ قواعد بياناتهما جماعيًا أو ننسب محتواهما إلى نور دون إذن وترخيص.</p>
  </section>;
}
