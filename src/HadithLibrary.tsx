import { useMemo, useState } from "react";
import { Bookmark, Copy, Search, Share2, ChevronLeft } from "lucide-react";

type Entry = { id:string; title:string; text:string; source:string; note:string; grade?:string };
const duas:Entry[] = [
 {id:"d1",title:"دعاء خيري الدنيا والآخرة",text:"رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ.",source:"القرآن الكريم · البقرة: 201",note:"دعاء جامع يسأل الله به العبد خير الدنيا والآخرة والنجاة من النار."},
 {id:"d2",title:"دعاء الثبات",text:"رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِنْ لَدُنْكَ رَحْمَةً إِنَّكَ أَنْتَ الْوَهَّابُ.",source:"القرآن الكريم · آل عمران: 8",note:"سؤال الله الثبات على الحق والرحمة."},
 {id:"d3",title:"دعاء تيسير الأمر",text:"رَبِّ اشْرَحْ لِي صَدْرِي ۝ وَيَسِّرْ لِي أَمْرِي.",source:"القرآن الكريم · طه: 25–26",note:"دعاء موسى عليه السلام بطلب شرح الصدر وتيسير الأمر."},
 {id:"d4",title:"دعاء طلب العلم",text:"رَبِّ زِدْنِي عِلْمًا.",source:"القرآن الكريم · طه: 114",note:"دعاء بطلب الزيادة في العلم النافع."},
 {id:"d5",title:"دعاء العفو والعافية",text:"اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ.",source:"سنن أبي داود · 5074",note:"من دعاء النبي ﷺ، وهو سؤال الله العفو والعافية.",grade:"حديث صحيح"},
 {id:"d6",title:"سيد الاستغفار",text:"اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ.",source:"صحيح البخاري · 6306",note:"سيد الاستغفار كما ورد في الحديث الصحيح.",grade:"حديث صحيح"},
 {id:"d7",title:"ذكر التسبيح",text:"سُبْحَانَ اللَّهِ وَبِحَمْدِهِ.",source:"صحيح البخاري · 6405؛ صحيح مسلم · 2691",note:"ذكر عظيم ثابت في السنة النبوية."},
 {id:"d8",title:"ذكر الكرب",text:"لَا إِلَهَ إِلَّا اللَّهُ الْعَظِيمُ الْحَلِيمُ، لَا إِلَهَ إِلَّا اللَّهُ رَبُّ الْعَرْشِ الْعَظِيمِ، لَا إِلَهَ إِلَّا اللَّهُ رَبُّ السَّمَوَاتِ وَرَبُّ الْأَرْضِ وَرَبُّ الْعَرْشِ الْكَرِيمِ.",source:"صحيح البخاري · 6346؛ صحيح مسلم · 2730",note:"دعاء نبوي يقال عند الكرب."}
];
const hadiths:Entry[] = [
 {id:"h1",title:"الأعمال بالنيات",text:"إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى.",source:"صحيح البخاري · 1؛ صحيح مسلم · 1907",note:"الراوي: عمر بن الخطاب رضي الله عنه. يبين الحديث أن ثواب العمل مرتبط بالنية.",grade:"متفق عليه"},
 {id:"h2",title:"الرحمة",text:"مَنْ لَا يَرْحَمُ لَا يُرْحَمُ.",source:"صحيح البخاري · 6013؛ صحيح مسلم · 2319",note:"الحث على الرحمة والرفق بالخلق.",grade:"متفق عليه"},
 {id:"h3",title:"محبة الخير للآخرين",text:"لَا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لِأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ.",source:"صحيح البخاري · 13؛ صحيح مسلم · 45",note:"من كمال الإيمان أن يحب المسلم لأخيه الخير كما يحبه لنفسه.",grade:"متفق عليه"},
 {id:"h4",title:"الكلمة الطيبة",text:"الْكَلِمَةُ الطَّيِّبَةُ صَدَقَةٌ.",source:"صحيح البخاري · 2989؛ صحيح مسلم · 1009",note:"الكلام الحسن والإصلاح بين الناس من أبواب الصدقة.",grade:"متفق عليه"},
 {id:"h5",title:"العمل الدائم",text:"أَحَبُّ الْأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ.",source:"صحيح البخاري · 6464؛ صحيح مسلم · 783",note:"الحث على المداومة على الطاعة ولو كان العمل قليلًا.",grade:"متفق عليه"},
 {id:"h6",title:"اليسر في الدعوة",text:"يَسِّرُوا وَلَا تُعَسِّرُوا، وَبَشِّرُوا وَلَا تُنَفِّرُوا.",source:"صحيح البخاري · 69؛ صحيح مسلم · 1734",note:"التوجيه إلى الرفق والتيسير في التعليم والتعامل.",grade:"متفق عليه"},
 {id:"h7",title:"ضبط الغضب",text:"لَا تَغْضَبْ.",source:"صحيح البخاري · 6116",note:"وصية نبوية جامعة تدعو إلى ضبط النفس وأسباب الغضب.",grade:"حديث صحيح"}
];

export default function HadithLibrary({mode,onCopy,onShare}:{mode:"hadith"|"adhkar";onCopy:(text:string)=>void;onShare:(text:string)=>void}){
 const entries=mode==="adhkar"?duas:hadiths;
 const [query,setQuery]=useState("");
 const [selected,setSelected]=useState<Entry|null>(null);
 const [saved,setSaved]=useState<string[]>(()=>{try{const x=JSON.parse(localStorage.getItem("noor-library-saved")||"[]");return Array.isArray(x)?x:[]}catch{return[]}});
 const visible=useMemo(()=>{const q=query.trim();return q?entries.filter(x=>(x.title+x.text+x.source).includes(q)):entries},[entries,query]);
 function toggleSave(id:string){setSaved(old=>{const next=old.includes(id)?old.filter(x=>x!==id):[...old,id];try{localStorage.setItem("noor-library-saved",JSON.stringify(next))}catch{}return next})}
 return <section className="hadith-library offline-library">
  <div className="library-intro"><span className="eyebrow">محتوى محفوظ داخل الجهاز · يعمل دون إنترنت</span><h1>{mode==="adhkar"?"الأدعية والأذكار":"الأحاديث النبوية"}</h1><p>{mode==="adhkar"?"أدعية قرآنية وأذكار ثابتة، مع مصدر كل نص.":"أحاديث مختارة من الصحيحين مع التخريج المختصر."}</p><div className="library-count"><b>{entries.length.toLocaleString("ar-DZ")}</b><span>{mode==="adhkar"?"دعاءً وذكرًا":"حديثًا مختارًا"}</span></div></div>
  <label className="library-search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="ابحث في المحتوى المحفوظ…"/></label>
  {selected?<article className="library-detail offline-detail"><button className="library-back" onClick={()=>setSelected(null)}>→ العودة إلى القائمة</button><span className="eyebrow">{mode==="adhkar"?"دعاء / ذكر":"حديث نبوي"}</span><h2>{selected.title}</h2><p className="library-arabic">{selected.text}</p>{selected.grade&&<div className="library-grade"><b>{selected.grade}</b></div>}<section><h3>المصدر</h3><p className="library-reference">{selected.source}</p></section><section><h3>فائدة مختصرة</h3><p>{selected.note}</p></section><div className="library-actions"><button onClick={()=>onCopy(selected.text)}><Copy size={16}/> نسخ</button><button onClick={()=>onShare(selected.text+"\n"+selected.source)}><Share2 size={16}/> مشاركة</button><button onClick={()=>toggleSave(selected.id)}><Bookmark size={16}/>{saved.includes(selected.id)?"إزالة من المحفوظات":"حفظ"}</button></div></article>:<div className="library-list">{visible.map(entry=><div className="library-item-row" key={entry.id}><button className="library-item" onClick={()=>setSelected(entry)}><span>{entry.title}<small>{entry.source}</small></span><ChevronLeft size={17}/></button><button className="library-save" aria-label="حفظ" onClick={()=>toggleSave(entry.id)}><Bookmark size={16} fill={saved.includes(entry.id)?"currentColor":"none"}/></button></div>)}{!visible.length&&<p className="muted">لا توجد نتائج مطابقة.</p>}</div>}
  <p className="library-attribution">النصوص ومراجعها محفوظة محليًا داخل التطبيق؛ لا يتطلب عرضها اتصالًا بالشبكة.</p>
 </section>
}