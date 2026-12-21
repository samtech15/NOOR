import{useEffect,useRef,useState,type MouseEvent}from"react";import{Capacitor}from"@capacitor/core";import{Geolocation}from"@capacitor/geolocation";import{LocalNotifications}from"@capacitor/local-notifications";import{calculatePrayerSchedule,formatPrayerTime,prayerMethodLabels,type PrayerMethod,type AsrMadhab,type PrayerSchedule}from"./prayer";import{BookOpen,Moon,Sun,Heart,Sparkles,ScrollText,Settings,Home,RotateCw,Copy,Share2,Check,Bookmark,Clock,MapPin,Compass as CompassIcon}from"lucide-react";import{motion}from"framer-motion";import HadithLibrary from "./HadithLibrary";
type Surah={number:number,name:string,englishName:string,numberOfAyahs:number,revelationType:string};type Item={id:string,category:string,text:string,source:string,note:string,explanation?:string,benefits?:string[],practice?:string};
const adhkar:Item[]=[{id:"a1",category:"دعاء قرآني",text:"رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ.",source:"القرآن الكريم، البقرة: 201",note:"دعاء جامع لخيري الدنيا والآخرة.",explanation:"يسأل العبد ربَّه أن يمنحه الخير في حياته من عافية ورزق حلال وعلم نافع وصحبة صالحة، وأن يرزقه في الآخرة النجاة من النار ودخول الجنة. يجمع الدعاء بين صلاح الدنيا والآخرة دون الاقتصار على أحدهما.",benefits:["التوازن بين طلب خيري الدنيا والآخرة.","تذكير القلب بأن النجاة الأخروية أعظم المطالب.","يجوز للمسلم أن يسأل الله خيري الدارين بعبارة جامعة."],practice:"ردده بتدبر في السجود وبعد الصلاة، واستحضر عند طلب الدنيا أن تكون عونًا على طاعة الله."},{id:"a2",category:"دعاء قرآني",text:"رَبِّ زِدْنِي عِلْمًا.",source:"القرآن الكريم، طه: 114",note:"دعاء بطلب الزيادة في العلم.",explanation:"هذا دعاء قصير عظيم يطلب فيه المؤمن من الله أن يفتح عليه أبواب العلم النافع والفهم الصحيح. والعلم المقصود ما ينفع صاحبه في دينه ودنياه ويقوده إلى العمل الصالح.",benefits:["التواضع واعتراف العبد بحاجته إلى ربه.","فضل العلم النافع وطلب الزيادة منه.","الجمع بين التعلم والاستعانة بالله."],practice:"قله قبل الدراسة أو طلب العلم، ثم خذ بالأسباب بالمذاكرة والسؤال والمراجعة والعمل بما تعلمت."},{id:"a3",category:"دعاء قرآني",text:"رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِنْ لَدُنْكَ رَحْمَةً إِنَّكَ أَنْتَ الْوَهَّابُ.",source:"القرآن الكريم، آل عمران: 8",note:"دعاء بالثبات والرحمة.",explanation:"يسأل المؤمن ربه ألا يترك قلبه يميل عن الحق بعد أن هداه إليه، ويسأله رحمة خاصة من عنده؛ فالقلوب تحتاج دائمًا إلى تثبيت الله ورحمته.",benefits:["الخوف من تقلب القلب وسؤال الله الثبات.","طلب الرحمة والهداية من الله.","تعليم المؤمن ألا يغتر بعمله أو علمه."],practice:"اجعله من أدعيتك في السجود وأوقات الفتن، مع المحافظة على أسباب الثبات من الصلاة والصحبة الصالحة."}];
const hadith:Item[]=[{id:"h1",category:"النية والإخلاص",text:"إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى.",source:"صحيح البخاري، حديث 1؛ صحيح مسلم، حديث 1907 (ترقيم مشهور)",note:"الراوي: عمر بن الخطاب رضي الله عنه.",explanation:"يبين الحديث أن قيمة العمل وثوابه ترتبط بالنية التي قصدها صاحبه؛ فقد تتشابه صورة عملين ويختلف أجرهما لاختلاف المقصد. والنية محلها القلب، وليست مجرد ألفاظ تُقال باللسان.",benefits:["الإخلاص أساس قبول العمل.","العادة قد تتحول إلى عبادة بالنية الصالحة.","ينبغي مراجعة المقصد قبل العمل وأثناءه."],practice:"قبل كل عمل مباح أو طاعة، اسأل نفسك: ما الذي أرجو به وجه الله؟ ثم أخلص النية وتجنب الرياء."},{id:"h2",category:"الرحمة",text:"مَنْ لَا يَرْحَمُ لَا يُرْحَمُ.",source:"صحيح البخاري، حديث 6013؛ صحيح مسلم، حديث 2319 (ترقيم مشهور)",note:"الراوي: جرير بن عبد الله رضي الله عنه.",explanation:"يرشد الحديث إلى أن الرحمة بالخلق سبب لنيل رحمة الله. وتشمل الرحمة الرفق بالصغير والكبير، والإنسان والحيوان، ومراعاة الضعيف والمحتاج، من غير ظلم أو تهاون في الحق.",benefits:["الحث على اللين والرفق.","رحمة الناس خلق إيماني عظيم.","القسوة وغلظة القلب من الأخلاق المذمومة."],practice:"ابدأ اليوم بفعل رحمة عملي: ساعد محتاجًا، أو ارفق بطفل، أو أحسن إلى حيوان، أو سامح من أخطأ إليك."}];
function random<T,>(a:T[]){return a[Math.floor(Math.random()*a.length)]}
function readStoredArray<T,>(key:string):T[]{try{const value=JSON.parse(localStorage.getItem(key)||"[]");return Array.isArray(value)?value:[]}catch{return []}}
function saveStored(key:string,value:unknown){try{localStorage.setItem(key,JSON.stringify(value))}catch{/* Storage may be unavailable in some WebViews. */}}
function Wheel({items,onPick,label="ابدأ الدوران"}:{items:{id:string,name:string}[],onPick:(id:string)=>void,label?:string}){const[busy,setBusy]=useState(false),[angle,setAngle]=useState(0);function spin(){if(busy||!items.length)return;setBusy(true);const i=Math.floor(Math.random()*items.length);setAngle(v=>v+2160+360-(i*360/items.length+180/items.length));setTimeout(()=>{onPick(items[i].id);setBusy(false)},4600)}return <div className="wheel-wrap"><i className="pointer"/><motion.div className="wheel" animate={{rotate:angle}} transition={{duration:4.6,ease:[.12,.72,.12,1]}}><div className="wheel-center">نــور<small>NOOR</small></div></motion.div><button className="spin" onClick={spin} disabled={busy}><RotateCw size={17}/>{busy?"جارٍ الاختيار…":label}</button></div>}

type QuranAyah={number:number,text:string,numberInSurah:number,page:number,juz:number};
type MushafSurah={number:number,nameArabic:string,pageNumber:number,ayahCount:number,juzNumber:number};
type SelectedAyah={surah:number,ayah:number,global:number};
function MushafContinuousPage({page,riwaya,zoom,rootRef,onVisible,onAyah}:{page:number,riwaya:"hafs"|"warsh",zoom:number,rootRef:{current:HTMLDivElement|null},onVisible:(page:number)=>void,onAyah:(event:MouseEvent<HTMLDivElement>,page:number)=>void}){
 const hostRef=useRef<HTMLDivElement|null>(null);
 const [markup,setMarkup]=useState("");
 const [failed,setFailed]=useState(false);
 const [retry,setRetry]=useState(0);
 useEffect(()=>{
  if(page>2||!markup)return;
  const svg=hostRef.current?.querySelector("svg");
  if(!svg)return;
  try{
   const box=svg.getBBox();
   if(box.width>0&&box.height>0){
    const pad=Math.max(2,Math.min(box.width,box.height)*0.012);
    svg.setAttribute("viewBox",`${box.x-pad} ${box.y-pad} ${box.width+pad*2} ${box.height+pad*2}`);
    svg.setAttribute("preserveAspectRatio","xMidYMid meet");
   }
  }catch{/* Keep the publisher-supplied viewBox if measurement is unavailable. */}
 },[markup,page,riwaya]);
 useEffect(()=>{
  const host=hostRef.current;
  if(!host)return;
  let live=true;
  let requested=false;
  const load=()=>{
   if(requested)return;
   requested=true;
   fetch(`./mushaf/${riwaya}/svg/${String(page).padStart(3,"0")}.svg`)
    .then(r=>{if(!r.ok)throw Error("page");return r.text()})
    .then(svg=>{if(!svg.includes("<svg")||!svg.includes("ayahPolygon"))throw Error("invalid page");if(live)setMarkup(svg)})
    .catch(()=>{if(live)setFailed(true)});
  };
  const root=rootRef.current;
  if(typeof IntersectionObserver==="undefined"){load();return()=>{live=false}}
  const loader=new IntersectionObserver(entries=>{
   if(entries.some(entry=>entry.isIntersecting))load();
  },{root,rootMargin:"900px 0px",threshold:0});
  const tracker=new IntersectionObserver(entries=>{
   for(const entry of entries)if(entry.isIntersecting&&entry.intersectionRatio>=0.45)onVisible(page);
  },{root,rootMargin:"0px",threshold:[0.45,0.65]});
  loader.observe(host);tracker.observe(host);
  return()=>{live=false;loader.disconnect();tracker.disconnect()};
 },[page,riwaya,retry]);
 return <div ref={hostRef} className="mushaf-continuous-page" data-page={page} style={{width:"100%",margin:"0 auto"}} onClick={e=>onAyah(e,page)}>
  {markup?<div className="mushaf-page-art" style={{width:`${10000/zoom}%`,zoom:zoom/100,margin:"0 auto"}} dangerouslySetInnerHTML={{__html:markup}}/>:failed?<button className="mushaf-page-retry" onClick={()=>{setFailed(false);setRetry(v=>v+1)}}>تعذر تحميل الصفحة {page} — أعد المحاولة</button>:<div className="mushaf-page-placeholder">تحميل الصفحة {page}…</div>}
  <span className="mushaf-page-number" aria-label={`رقم الصفحة ${page}`}>{page}</span>
 </div>
}

function QuranReader({surah,onBack}:{surah:Surah,onBack:()=>void}){
 const [riwaya,setRiwaya]=useState<"hafs"|"warsh">("hafs");
 const [page,setPage]=useState(1);
 const [index,setIndex]=useState<MushafSurah[]>([]);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState("");
 const [indexRetry,setIndexRetry]=useState(0);
 const [selectedAyah,setSelectedAyah]=useState<SelectedAyah|null>(null);
 const [indexOpen,setIndexOpen]=useState(false);
 const [pageInput,setPageInput]=useState("1");
 const [saved,setSaved]=useState<string[]>(()=>readStoredArray<string>("noor-mushaf-pages"));
 const [reciter,setReciter]=useState("ar.alafasy");
 const [speed,setSpeed]=useState(1);
 const [playing,setPlaying]=useState(false);
 const [audioGlobal,setAudioGlobal]=useState(1);
 const audioRef=useRef<HTMLAudioElement|null>(null);
 const [audioError,setAudioError]=useState("");
 const [zoom,setZoom]=useState(100);
 const [autoScroll,setAutoScroll]=useState(false);
 const [scrollSpeed,setScrollSpeed]=useState(1);
 const mushafViewportRef=useRef<HTMLDivElement|null>(null);
 const initialJumpDone=useRef(false);
 const totalPages=604;
 useEffect(()=>{
  if(!autoScroll)return;
  let frame=0,last=0,active=true;
  const step=(now:number)=>{
   if(!active)return;
   const viewport=mushafViewportRef.current;
   if(viewport&&now-last>32){
    const max=viewport.scrollHeight-viewport.clientHeight;
    if(viewport.scrollTop<max)viewport.scrollTop=Math.min(max,viewport.scrollTop+scrollSpeed*0.55);
    else setAutoScroll(false);
    last=now;
   }
   frame=requestAnimationFrame(step);
  };
  frame=requestAnimationFrame(step);
  return()=>{active=false;cancelAnimationFrame(frame)};
 },[autoScroll,scrollSpeed]);
 useEffect(()=>{
  let live=true;
  setLoading(true);setError("");initialJumpDone.current=false;
  fetch(`./mushaf/${riwaya}/surah.json`).then(r=>{if(!r.ok)throw Error("index");return r.json()})
   .then((d:MushafSurah[])=>{
    if(!Array.isArray(d)||d.length!==114)throw Error("index");
    if(live){
     setIndex(d);
     const savedState=JSON.parse(localStorage.getItem("noor-mushaf-last")||"null");
     const initial=savedState?.riwaya===riwaya?savedState.page:(d.find(x=>x.number===surah.number)?.pageNumber||1);
     const target=Math.min(604,Math.max(1,initial));
     setPage(target);setPageInput(String(target));
    }
   }).catch(()=>{if(live)setError("تعذر تحميل فهرس المصحف. تحقق من اتصال الإنترنت.")})
   .finally(()=>{if(live)setLoading(false)});
  return()=>{live=false};
 },[riwaya,indexRetry]);
 useEffect(()=>{
  if(loading||error||!index.length||initialJumpDone.current)return;
  const frame=requestAnimationFrame(()=>{
   const viewport=mushafViewportRef.current;
   const tile=viewport?.querySelector<HTMLElement>(`[data-page="${page}"]`);
   if(viewport&&tile)viewport.scrollTop=tile.offsetTop;
   initialJumpDone.current=true;
  });
  return()=>cancelAnimationFrame(frame);
 },[loading,error,index.length,riwaya]);
 useEffect(()=>{saveStored("noor-mushaf-pages",saved)},[saved]);
 useEffect(()=>{
  if(!playing||riwaya!=="hafs")return;
  const audio=audioRef.current;if(!audio)return;
  audio.playbackRate=speed;
  audio.play().catch(()=>setAudioError("تعذر تشغيل التلاوة؛ تحقق من الاتصال ثم اضغط تشغيل."));
 },[playing,audioGlobal,reciter,speed,riwaya]);
 function go(n:number){
  const target=Math.max(1,Math.min(totalPages,Math.floor(n)));
  setPage(target);setPageInput(String(target));setSelectedAyah(null);setAutoScroll(false);
  requestAnimationFrame(()=>{
   const viewport=mushafViewportRef.current;
   const tile=viewport?.querySelector<HTMLElement>(`[data-page="${target}"]`);
   if(viewport&&tile)viewport.scrollTo({top:tile.offsetTop,behavior:"smooth"});
  });
 }
 function handlePageClick(e:MouseEvent<HTMLDivElement>,pageNo:number){
  const target=e.target as Element;
  const path=target.closest("path.ayahPolygon");
  if(!path)return;
  const surahNo=Number(path.getAttribute("surah"));
  const ayahNo=Number(path.getAttribute("ayah"));
  const global=Number((path.getAttribute("id")||"verse-1").replace("verse-",""));
  if(surahNo&&ayahNo){
   setPage(pageNo);setPageInput(String(pageNo));
   setSelectedAyah({surah:surahNo,ayah:ayahNo,global});
   saveStored("noor-mushaf-last",{riwaya,page:pageNo,surah:surahNo,ayah:ayahNo});
   if(riwaya==="hafs"){setAudioGlobal(global);setPlaying(false)}
  }
 }
 function toggleSave(){
  const key=`${riwaya}:${page}`;
  setSaved(v=>v.includes(key)?v.filter(x=>x!==key):[...v,key]);
 }
 const currentSurah=[...index].reverse().find(x=>x.pageNumber<=page);
 return <section className="mushaf-reader mushaf-continuous-reader">
  <div className="mushaf-toolbar"><button onClick={onBack}>← الفهرس</button><div className="mushaf-heading"><strong>مصحف المدينة المنورة</strong><small>مصحف متصل · 604 صفحة · مجمع الملك فهد</small></div></div>
  <div className="mushaf-controls">
   <label>السورة<select value={currentSurah?.number||surah.number} onChange={e=>{const chosen=index.find(x=>x.number===Number(e.target.value));if(chosen)go(chosen.pageNumber)}}>{index.map(x=><option key={x.number} value={x.number}>{x.number}. {x.nameArabic}</option>)}</select></label>
   <button onClick={()=>setIndexOpen(true)}>▦ فهرس الصفحات</button>
   <label>الرواية<select value={riwaya} onChange={e=>{setRiwaya(e.target.value as "hafs"|"warsh");setPage(1);setPageInput("1");setPlaying(false);setSelectedAyah(null);audioRef.current?.pause()}}><option value="hafs">حفص عن عاصم</option><option value="warsh">ورش عن نافع</option></select></label>
   <label>صفحة<input type="number" min="1" max="604" value={pageInput} onChange={e=>setPageInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")go(Number(pageInput))}}/></label>
   <button onClick={()=>go(Number(pageInput))}>اذهب</button>
   <button className={saved.includes(`${riwaya}:${page}`)?"saved-page":""} onClick={toggleSave}>{saved.includes(`${riwaya}:${page}`)?"★ محفوظة":"☆ حفظ"}</button>
  </div>
  <div className="mushaf-view-tools"><span>حجم العرض</span><button onClick={()=>setZoom(v=>Math.max(70,v-10))}>−</button><b>{zoom}%</b><button onClick={()=>setZoom(v=>Math.min(130,v+10))}>+</button><button onClick={()=>setZoom(100)}>ملاءمة الشاشة</button><button className={autoScroll?"active":""} onClick={()=>setAutoScroll(v=>!v)}>{autoScroll?"إيقاف التمرير":"▶ تمرير تلقائي"}</button><label>السرعة<select value={scrollSpeed} onChange={e=>setScrollSpeed(Number(e.target.value))}><option value="0.5">بطيء</option><option value="1">متوسط</option><option value="2">سريع</option><option value="3">أسرع</option></select></label></div>
  <div className="mushaf-status"><span>{currentSurah?.nameArabic||"المصحف الشريف"}</span><span>صفحة {page} / 604</span><span>{riwaya==="hafs"?"حفص":"ورش"}</span></div>
  {loading&&<div className="mushaf-loading">جارٍ تجهيز المصحف…</div>}
  {error&&<div className="error"><p>{error}</p><button onClick={()=>{setError("");setLoading(true);setIndexRetry(v=>v+1)}}>إعادة المحاولة</button></div>}
  {!loading&&!error&&<div className="mushaf-viewport mushaf-continuous-viewport" ref={mushafViewportRef}>
   {Array.from({length:totalPages},(_,i)=>i+1).map(p=><MushafContinuousPage key={`${riwaya}-${p}`} page={p} riwaya={riwaya} zoom={zoom} rootRef={mushafViewportRef} onVisible={p=>{setPage(p);setPageInput(String(p));saveStored("noor-mushaf-last",{riwaya,page:p})}} onAyah={e=>{setAutoScroll(v=>!v);handlePageClick(e,p)}}/>)}
  </div>}
  {indexOpen&&<div className="mushaf-index-backdrop" onClick={()=>setIndexOpen(false)}>
   <div className="mushaf-index-sheet" onClick={e=>e.stopPropagation()}>
    <header><div><strong>فهرس المصحف</strong><small>اختر صورة الصفحة للانتقال إليها مباشرة</small></div><button onClick={()=>setIndexOpen(false)}>إغلاق ✕</button></header>
    <div className="mushaf-index-surahs"><strong>السور</strong>{index.map(x=><button key={x.number} onClick={()=>{setIndexOpen(false);go(x.pageNumber)}}>{x.number}. {x.nameArabic}</button>)}</div>
    <div className="mushaf-index-grid">{Array.from({length:totalPages},(_,i)=>i+1).map(p=><button key={p} className={p===page?"current":""} onClick={()=>{setIndexOpen(false);go(p)}}><img loading="lazy" decoding="async" src={`./mushaf/${riwaya}/svg/${String(p).padStart(3,"0")}.svg`} alt={`صفحة ${p}`}/><span>صفحة {p}</span></button>)}</div>
   </div>
  </div>}
  {selectedAyah&&<div className="selected-ayah"><strong>الآية {selectedAyah.ayah} · سورة {index.find(x=>x.number===selectedAyah.surah)?.nameArabic||selectedAyah.surah}</strong><small>تم تحديد موضع القراءة؛ يمكنك تشغيل التلاوة من هذه الآية.</small></div>}
  <div className="mushaf-audio"><strong>التلاوة المتتابعة</strong>{riwaya==="hafs"?<><div className="mushaf-audio-controls"><label>القارئ<select value={reciter} onChange={e=>setReciter(e.target.value)}><option value="ar.alafasy">مشاري العفاسي</option><option value="ar.husary">محمود خليل الحصري</option><option value="ar.minshawi">محمد صديق المنشاوي</option></select></label><label>السرعة<select value={speed} onChange={e=>setSpeed(Number(e.target.value))}><option value="0.75">0.75×</option><option value="1">1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></label><button onClick={()=>{setAudioError("");setAudioGlobal(selectedAyah?.global||1);setPlaying(true)}}>▶ استمع</button><button onClick={()=>{setPlaying(false);audioRef.current?.pause()}}>إيقاف</button></div><audio ref={audioRef} hidden src={`https://cdn.islamic.network/quran/audio/64/${reciter}/${audioGlobal}.mp3`} onEnded={()=>{if(audioGlobal>=6236)setPlaying(false);else setAudioGlobal(v=>v+1)}} onError={()=>setAudioError("تعذر تحميل هذا المقطع الصوتي.")}/>{audioError&&<small className="error">{audioError}</small>}<small>{playing?"التلاوة تعمل بالتتابع.":"اختر آية من المصحف أو ابدأ من أول القرآن."}</small></>:<small>تلاوة ورش ستظل معطلة حتى يتوفر مصدر صوت موثوق مطابق للرواية.</small>}</div>
 </section>
}

export default function App(){const[page,setPage]=useState("home"),[dark,setDark]=useState(false),[confirmHome,setConfirmHome]=useState(false),[heading,setHeading]=useState(0),[hadithAlerts,setHadithAlerts]=useState(()=>localStorage.getItem("noor-hadith-alerts")==="true"),[surahs,setSurahs]=useState<Surah[]>([]),[unread,setUnread]=useState(false),[read,setRead]=useState<number[]>(()=>readStoredArray<number>("noor-read")),[favs,setFavs]=useState<string[]>(()=>readStoredArray<string>("noor-favs")),[selected,setSelected]=useState<Surah|null>(null),[item,setItem]=useState<Item|null>(null),[count,setCount]=useState(0),[tasbihId,setTasbihId]=useState("subhan"),[tasbihGoal,setTasbihGoal]=useState(33),[tasbihSound,setTasbihSound]=useState(true),[error,setError]=useState(""),[prayers,setPrayers]=useState<Record<string,Date>|null>(null),[coordinates,setCoordinates]=useState<{latitude:number;longitude:number}|null>(null),[place,setPlace]=useState("اسمح بتحديد الموقع لعرض المواقيت"),[prayerMethod,setPrayerMethod]=useState<PrayerMethod>(()=>(localStorage.getItem("noor-prayer-method") as PrayerMethod)||"Algerian"),[asrMadhab,setAsrMadhab]=useState<AsrMadhab>(()=>(localStorage.getItem("noor-asr-madhab") as AsrMadhab)||"Shafi"),[prayerAlerts,setPrayerAlerts]=useState<Record<string,boolean>>(()=>{try{return JSON.parse(localStorage.getItem("noor-prayer-alerts")||'{"Fajr":true,"Dhuhr":true,"Asr":true,"Maghrib":true,"Isha":true}')}catch{return{Fajr:true,Dhuhr:true,Asr:true,Maghrib:true,Isha:true}}}),[alertsEnabled,setAlertsEnabled]=useState(false),[nextPrayer,setNextPrayer]=useState(""),[countdown,setCountdown]=useState("");const requestPrayerLocation=async()=>{try{if(Capacitor.isNativePlatform()){const permission=await Geolocation.requestPermissions();if(permission.location!=="granted"&&permission.coarseLocation!=="granted"){setPlace("لم يُسمح بالوصول للموقع");return}}const pos=await Geolocation.getCurrentPosition({enableHighAccuracy:true,timeout:15000,maximumAge:3600000});setCoordinates({latitude:pos.coords.latitude,longitude:pos.coords.longitude});setPlace("موقعك الحالي · مواقيت حسب إحداثيات GPS")}catch{setPlace("تعذر تحديد الموقع؛ اضغط لتفعيل إذن الموقع")}};useEffect(()=>{void requestPrayerLocation()},[]);useEffect(()=>{if(!coordinates){setPrayers(null);return}const t=calculatePrayerSchedule(coordinates.latitude,coordinates.longitude,new Date(),prayerMethod,asrMadhab);setPrayers(t);localStorage.setItem("noor-prayer-method",prayerMethod);localStorage.setItem("noor-asr-madhab",asrMadhab)},[coordinates,prayerMethod,asrMadhab]);useEffect(()=>{localStorage.setItem("noor-prayer-alerts",JSON.stringify(prayerAlerts))},[prayerAlerts]);useEffect(()=>{if(!prayers)return;const update=()=>{const now=Date.now();const order:[string,keyof PrayerSchedule][]=[["الفجر","Fajr"],["الظهر","Dhuhr"],["العصر","Asr"],["المغرب","Maghrib"],["العشاء","Isha"]];let next=order.map(([ar,k])=>({ar,time:prayers[k]})).find(x=>x.time&&x.time.getTime()>now);if(!next){setNextPrayer("فجر الغد");setCountdown("يُحدّث عند منتصف الليل");return}setNextPrayer(next.ar);const diff=Math.max(0,next.time.getTime()-now);const h=Math.floor(diff/3600000),m=Math.floor(diff%3600000/60000),sec=Math.floor(diff%60000/1000);setCountdown(`${h.toString().padStart(2,"0")}:${m.toString().padStart(2,"0")}:${sec.toString().padStart(2,"0")}`)};update();const timer=window.setInterval(update,1000);return()=>window.clearInterval(timer)},[prayers]);useEffect(()=>{fetch("https://api.alquran.cloud/v1/surah").then(r=>{if(!r.ok)throw Error("network");return r.json()}).then(d=>{if(!Array.isArray(d?.data)||d.data.length!==114)throw Error("invalid Quran data");setSurahs(d.data)}).catch(()=>setError("تعذر تحميل قائمة السور من الإنترنت. تحقق من الاتصال ثم أعد فتح التطبيق."))},[]);useEffect(()=>saveStored("noor-read",read),[read]);useEffect(()=>saveStored("noor-favs",favs),[favs]);const list=unread?surahs.filter(s=>!read.includes(s.number)):surahs;async function copy(t:string){try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(t);return}throw Error("clipboard unavailable")}catch{setError("تعذر النسخ تلقائيًا على هذا الجهاز. اضغط مطولًا على النص لنسخه.")}}async function share(t:string){try{if(navigator.share){await navigator.share({text:t});return}await copy(t)}catch(e){if(e instanceof Error&&e.name==="AbortError")return;setError("تعذرت المشاركة من هذا الجهاز. يمكنك نسخ النص يدويًا.")}}const nav=[["home","الرئيسية",Home],["quran","القرآن",BookOpen],["adhkar","الأذكار",Sparkles],["hadith","الأحاديث",ScrollText],["tasbih","المسبحة",Heart],["qibla","القبلة",CompassIcon],["settings","الإعدادات",Settings]] as const;const navigate=(id:string)=>{if(id==="home"&&page!=="home"){setConfirmHome(true);return}setPage(id);setSelected(null);setItem(null)};const confirmGoHome=()=>{setConfirmHome(false);setSelected(null);setItem(null);setPage("home")};useEffect(()=>{window.history.pushState({noor:true},"","#noor");const onBack=()=>{setConfirmHome(true);window.history.pushState({noor:true},"","#noor")};window.addEventListener("popstate",onBack);return()=>window.removeEventListener("popstate",onBack)},[]);useEffect(()=>{const handler=(event:DeviceOrientationEvent)=>{if(typeof event.alpha==="number")setHeading((360-event.alpha)%360)};window.addEventListener("deviceorientation",handler);return()=>window.removeEventListener("deviceorientation",handler)},[]);useEffect(()=>{localStorage.setItem("noor-hadith-alerts",String(hadithAlerts))},[hadithAlerts]);const daily=[{text:"وَقُلْ رَبِّ زِدْنِي عِلْمًا",source:"طه: 114",kind:"آية",note:"دعاء قرآني بطلب العلم النافع."},{text:"إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ",source:"صحيح البخاري، حديث 1",kind:"حديث",note:"ذكّر نفسك بإخلاص النية في أعمالك."},{text:"رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً",source:"البقرة: 201",kind:"دعاء",note:"دعاء جامع لخيري الدنيا والآخرة."}][Math.floor(Date.now()/86400000)%3];return <div className={dark?"app dark":"app"} dir="rtl"><header><button className="brand" onClick={()=>navigate("home")}><img className="brand-logo" src="/logo.svg" alt="شعار نور"/><b>NOOR <i>نور</i></b><small>رفيق وردك اليومي</small></button><button className="theme" onClick={()=>setDark(!dark)}>{dark?<Sun/>:<Moon/>}</button></header><div className="layout"><aside>{nav.map(([id,n,I])=><button className={page===id?"active":""} key={id} onClick={()=>navigate(id)}><I size={18}/>{n}</button>)}<button onClick={()=>navigate("developer")}><Heart size={18}/>المطوّر</button></aside><main>{page==="home"&&<><section className="hero"><span>✧ مساحة سكينة وطمأنينة</span><h1 className="home-title">نورٌ يرافق يومك</h1><p>مساحة هادئة للقرآن والذكر والصلاة؛ خطوة صغيرة كل يوم تصنع أثرًا كبيرًا.</p><button className="gold" onClick={()=>setPage("quran")}>ابدأ وردك اليوم ←</button></section><section className="daily-card"><div className="daily-top"><span>✦ زاد اليوم · {daily.kind}</span><span>{new Date().toLocaleDateString("ar-DZ",{weekday:"long",day:"numeric",month:"long"})}</span></div><h2>{daily.text}</h2><p>{daily.note}</p><small>{daily.source}</small></section><section className="prayer-card"><div className="prayer-heading"><Clock size={18}/><b>مواقيت الصلاة</b><span><MapPin size={13}/>{place}</span><button className="prayer-location-button" onClick={()=>void requestPrayerLocation()}>تحديث الموقع</button></div>{prayers?<><div className="next-prayer"><span>الصلاة القادمة: <b>{nextPrayer}</b></span><strong>{countdown}</strong></div><div className="prayer-grid">{([["الفجر","Fajr"],["الشروق","Sunrise"],["الظهر","Dhuhr"],["العصر","Asr"],["المغرب","Maghrib"],["العشاء","Isha"]] as [string,keyof PrayerSchedule][]).map(([ar,en])=><div key={en}><small>{ar}</small><b>{formatPrayerTime(prayers[en])}</b></div>)}</div><small className="prayer-source">{prayerMethodLabels[prayerMethod]} · حسب موقع GPS · توقيت الجهاز</small></>:<p>اسمح بالوصول إلى الموقع لحساب المواقيت محليًا.</p>}</section><div className="stats"><div>السور المقروءة<strong>{read.length} / 114</strong></div><div>المفضلة<strong>{favs.length}</strong></div><div>تقدم الورد<strong>{Math.round(read.length/114*100)}%</strong></div></div><h2>وردك يبدأ من هنا</h2><div className="cards"><button onClick={()=>setPage("quran")}><BookOpen/>ماذا أقرأ اليوم؟<small>عجلة القرآن الكريم</small></button><button onClick={()=>setPage("adhkar")}><Sparkles/>أنر يومك بالذكر<small>أذكار وأدعية</small></button><button onClick={()=>setPage("hadith")}><ScrollText/>حديث يلامس قلبك<small>من السنة النبوية</small></button></div><blockquote>فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ الْعُسْرِ يُسْرًا<small>سورة الشرح، 5–6</small></blockquote></>}{page==="quran"&&<><h1>ماذا أقرأ من القرآن اليوم؟</h1><p className="muted">اختر سورة عشوائية من سور القرآن الكريم الـ114.</p><div className="resume-row"><button onClick={()=>{try{const v=JSON.parse(localStorage.getItem("noor-last-ayah")||"null");const found=surahs.find(s=>s.number===v?.surah);if(found)setSelected(found);else setError("لا يوجد موضع قراءة محفوظ بعد.")}catch{setError("تعذر قراءة موضعك المحفوظ.")}}}>▶ متابعة آخر قراءة</button></div><div className="filters"><button onClick={()=>setUnread(false)}>جميع السور</button><button onClick={()=>setUnread(true)}>غير المقروءة ({114-read.length})</button></div>{error&&<p className="error">{error}</p>}{!selected?<><Wheel items={list.map(s=>({id:String(s.number),name:s.name}))} onPick={id=>setSelected(surahs.find(s=>String(s.number)===id)! )}/><div className="surahs">{list.map(s=><button key={s.number} onClick={()=>setSelected(s)}>{s.number}. {s.name}<small>{s.numberOfAyahs} آية</small></button>)}</div></>:<><QuranReader surah={selected} onBack={()=>setSelected(null)}/><div className="result"><button onClick={()=>setRead(v=>v.includes(selected.number)?v.filter(n=>n!==selected.number):[...v,selected.number])}>{read.includes(selected.number)?<Check/>:<Bookmark/>}{read.includes(selected.number)?"تمت القراءة":"تحديد السورة كمقروءة"}</button></div></>}</>}{(page==="adhkar"||page==="hadith")&&<HadithLibrary mode={page} onCopy={copy} onShare={share}/>} {page==="qibla"&&<section className="result qibla-panel"><h1><CompassIcon/> اتجاه القبلة</h1><p>يُحسب الاتجاه من إحداثيات موقعك الحالي إلى الكعبة المشرفة.</p>{coordinates?<><div className="qibla-compass"><div className="qibla-north">شمال</div><div className="qibla-needle" style={{transform:`rotate(${((Math.atan2(Math.sin((39.8262-coordinates.longitude)*Math.PI/180)*Math.cos(21.4225*Math.PI/180),Math.cos(coordinates.latitude*Math.PI/180)*Math.sin(21.4225*Math.PI/180)-Math.sin(coordinates.latitude*Math.PI/180)*Math.cos(21.4225*Math.PI/180)*Math.cos((39.8262-coordinates.longitude)*Math.PI/180))*180/Math.PI+360)%360-heading}deg)`}}><span>▲</span></div><div className="qibla-kaaba">🕋</div></div><p className="qibla-degree">اتجاه القبلة: <b>{Math.round((Math.atan2(Math.sin((39.8262-coordinates.longitude)*Math.PI/180)*Math.cos(21.4225*Math.PI/180),Math.cos(coordinates.latitude*Math.PI/180)*Math.sin(21.4225*Math.PI/180)-Math.sin(coordinates.latitude*Math.PI/180)*Math.cos(21.4225*Math.PI/180)*Math.cos((39.8262-coordinates.longitude)*Math.PI/180))*180/Math.PI+360)%360)}°</b> من الشمال الحقيقي</p><small>حرّك الهاتف أفقيًا وابتعد عن المعادن والمغناطيس للحصول على قراءة أدق.</small></>:<p>فعّل موقع GPS أولًا.</p>}<button onClick={()=>void requestPrayerLocation()}>تحديث موقعي</button></section>}{page==="tasbih"&&<section className="result tasbih-panel"><h1>المسبحة الإلكترونية</h1><p className="muted">اختر الذكر والعدد المستهدف، وتابع تقدّم وردك.</p><label className="tasbih-choice">الذكر <select value={tasbihId} onChange={e=>{setTasbihId(e.target.value);setCount(0)}}><option value="subhan">سبحان الله</option><option value="hamd">الحمد لله</option><option value="akbar">الله أكبر</option><option value="istighfar">أستغفر الله</option><option value="salat">اللهم صلّ على محمد</option><option value="tahlil">لا إله إلا الله</option></select></label><label className="tasbih-choice">الهدف <select value={tasbihGoal} onChange={e=>{setTasbihGoal(Number(e.target.value));setCount(0)}}><option value="33">33 مرة</option><option value="100">100 مرة</option><option value="300">300 مرة</option><option value="1000">1000 مرة</option></select></label><p className="tasbih-phrase">{({subhan:"سُبْحَانَ اللَّهِ",hamd:"الْحَمْدُ لِلَّهِ",akbar:"اللَّهُ أَكْبَرُ",istighfar:"أَسْتَغْفِرُ اللَّهَ",salat:"اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ",tahlil:"لَا إِلَهَ إِلَّا اللَّهُ"} as Record<string,string>)[tasbihId]}</p><strong className="counter">{count}</strong><p>من {tasbihGoal} · {Math.min(100,Math.round(count/tasbihGoal*100))}%</p><div className="tasbih-progress"><span style={{width:`${Math.min(100,count/tasbihGoal*100)}%`}}/></div><button className="tasbih" onClick={()=>{setCount(c=>{const n=c+1;if(n===tasbihGoal){if(tasbihSound){try{const C=window.AudioContext;if(C){const a=new C();const o=a.createOscillator();const g=a.createGain();o.frequency.value=740;g.gain.value=.07;o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+.22);o.onended=()=>a.close()}}catch{}}if(navigator.vibrate)navigator.vibrate([100,60,160])}return n})}}>سبّح</button><div className="tasbih-actions"><button onClick={()=>setCount(0)}>إعادة العداد</button><button onClick={()=>setCount(c=>Math.max(0,c-1))}>تراجع</button><button onClick={()=>setTasbihSound(v=>!v)}>{tasbihSound?"إيقاف التنبيه":"تفعيل التنبيه"}</button></div>{count>=tasbihGoal&&<p className="tasbih-complete">ما شاء الله! اكتمل الورد. تقبّل الله منك.</p>}</section>}{page==="settings"&&<section className="result settings-panel"><h1>الإعدادات</h1><button onClick={()=>setDark(!dark)}>{dark?"الوضع الفاتح":"الوضع الداكن"}</button><h2>إعداد مواقيت الصلاة</h2><p>يحدد NOOR موقعك عبر GPS ويحسب المواقيت وفق طريقة الشؤون الدينية والأوقاف الجزائرية (الفجر 18°، العشاء 17°، والمغرب +3 دقائق). لا يتصل بتطبيق صلاتك ولا ينسخ بياناته؛ بل يحسبها محليًا من إحداثياتك.</p><label className="settings-field">طريقة الحساب<select value={prayerMethod} onChange={e=>setPrayerMethod(e.target.value as PrayerMethod)}>{Object.entries(prayerMethodLabels).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label><label className="settings-field">حساب العصر<select value={asrMadhab} onChange={e=>setAsrMadhab(e.target.value as AsrMadhab)}><option value="Shafi">المالكي / الشافعي / الحنبلي (المعتمد في الجزائر)</option><option value="Hanafi">الحنفي</option></select></label><p className="muted">الموقع: {place}{coordinates?` (${coordinates.latitude.toFixed(3)}, ${coordinates.longitude.toFixed(3)})`:""}</p><h2>تنبيهات الصلاة على هذا الجهاز</h2><p>تحتاج التنبيهات إلى إذن الإشعارات. ستُجدول مواعيد الأيام السبعة التالية محليًا، ويجب فتح التطبيق دوريًا لتحديث الجدولة مع تغير المواقيت.</p>{[["Fajr","الفجر"],["Dhuhr","الظهر"],["Asr","العصر"],["Maghrib","المغرب"],["Isha","العشاء"]].map(([key,label])=><label className="alert-toggle" key={key}><input type="checkbox" checked={!!prayerAlerts[key]} onChange={e=>setPrayerAlerts(v=>({...v,[key]:e.target.checked}))}/>{label}</label>)}<button className="gold" disabled={!coordinates} onClick={async()=>{const coords=coordinates;if(!coords){setError("حدّد الموقع أولًا لحساب مواقيت الصلاة.");return}if(!Capacitor.isNativePlatform()){setError("تنبيهات الجهاز متاحة في نسخة Android المثبتة فقط.");return}try{let perm=await LocalNotifications.checkPermissions();if(perm.display!=="granted")perm=await LocalNotifications.requestPermissions();if(perm.display!=="granted"){setError("لم يتم منح إذن الإشعارات.");return}const ids=Array.from({length:40},(_,i)=>({id:7200+i}));await LocalNotifications.cancel({notifications:ids});const list: {id:number;title:string;body:string;schedule:{at:Date;allowWhileIdle:boolean};smallIcon?:string}[]=[];const keys:[keyof PrayerSchedule,string][]=[["Fajr","الفجر"],["Dhuhr","الظهر"],["Asr","العصر"],["Maghrib","المغرب"],["Isha","العشاء"]];for(let day=0;day<7;day++){const date=new Date();date.setDate(date.getDate()+day);const dayTimes=calculatePrayerSchedule(coords.latitude,coords.longitude,date,prayerMethod,asrMadhab);if(!dayTimes)continue;for(let i=0;i<keys.length;i++){const [key,label]=keys[i];const at=dayTimes[key];if(prayerAlerts[key]&&at.getTime()>Date.now())list.push({id:7200+day*5+i,title:"حان وقت صلاة "+label,body:"حيّ على الصلاة · نور",schedule:{at,allowWhileIdle:true}})}}if(!list.length){setError("لم يتم إنشاء تنبيهات؛ تحقق من الموقع والتاريخ.");return}await LocalNotifications.schedule({notifications:list});setAlertsEnabled(true);setError("");}catch(e){setError("تعذر إعداد التنبيهات. تحقق من إذن الإشعارات والمنبهات الدقيقة في إعدادات Android.");}}}>تفعيل وجدولة تنبيهات الصلاة</button>{alertsEnabled&&<p className="tasbih-complete">تم إرسال طلب جدولة التنبيهات لهذا الجهاز. تحقق من أذونات Android.</p>}<h2>إشعارات الأحاديث اليومية</h2><p>تذكير يومي بحديث قصير من السنة النبوية على هاتفك، ويمكن إيقافه في أي وقت.</p><label className="alert-toggle"><input type="checkbox" checked={hadithAlerts} onChange={async e=>{const enabled=e.target.checked;if(!enabled){setHadithAlerts(false);await LocalNotifications.cancel({notifications:Array.from({length:30},(_,i)=>({id:8191+i}))});return}if(!Capacitor.isNativePlatform()){setError("إشعارات الهاتف تتطلب تثبيت نسخة Android.");return}try{let p=await LocalNotifications.checkPermissions();if(p.display!=="granted")p=await LocalNotifications.requestPermissions();if(p.display!=="granted"){setError("لم يتم منح إذن الإشعارات.");return}const sayings=["قال رسول الله ﷺ: إنما الأعمال بالنيات.","قال رسول الله ﷺ: من لا يرحم لا يُرحم.","قال رسول الله ﷺ: الكلمة الطيبة صدقة.","قال رسول الله ﷺ: لا تغضب.","قال رسول الله ﷺ: أحب الأعمال إلى الله أدومها وإن قل.","قال رسول الله ﷺ: يسروا ولا تعسروا وبشروا ولا تنفروا."];const notifications=Array.from({length:30},(_,i)=>{const at=new Date();at.setDate(at.getDate()+i);at.setHours(9,0,0,0);return{id:8191+i,title:"حديث اليوم · نور",body:sayings[i%sayings.length],schedule:{at,allowWhileIdle:true}}}).filter(n=>n.schedule.at>new Date());await LocalNotifications.schedule({notifications});setHadithAlerts(true);setError("")}catch{setError("تعذر جدولة إشعار الحديث. تحقق من أذونات Android.")}}}/> تفعيل إشعار حديث يومي الساعة 09:00</label><h2>بيانات التطبيق</h2><p>السور المقروءة: {read.length}</p><p>المفضلة: {favs.length}</p><p>التخزين محلي على هذا الجهاز.</p></section>}{page==="developer"&&<section className="result developer-card"><div className="developer-seal">نور</div><h1>عن مطوّر التطبيق</h1><h2>SamAbdennourTech</h2><p>هذا التطبيق ثمرة جهد لتقريب القرآن الكريم والأذكار والسنة إلى المستخدم بواجهة عربية ميسّرة.</p><p>نسألكم الدعاء للمطوّر بالتفريج والتيسير وصلاح الحال، وأن يجعل الله هذا العمل خالصًا نافعًا وفي ميزان حسناته.</p><a href="mailto:samtech9715@gmail.com">samtech9715@gmail.com</a><p className="muted">للاقتراحات، الملاحظات، وتصحيح الأخطاء.</p></section>}<footer>كل يوم خطوة أقرب إلى الله · Developed by <b>SamAbdennourTech</b></footer></main></div><nav className="bottom-nav">{nav.map(([id,n,I])=><button className={page===id?"active":""} key={id} onClick={()=>{setPage(id);setSelected(null);setItem(null)}}><I size={19}/><span>{n}</span></button>)}<button className={page==="developer"?"active":""} onClick={()=>setPage("developer")}><Heart size={19}/><span>عنّا</span></button>{confirmHome&&<div className="home-confirm-backdrop" role="dialog" aria-modal="true"><section className="home-confirm"><div className="confirm-ornament">✧ نور ✧</div><h2>العودة إلى الشاشة الرئيسية؟</h2><p>هل تريد مغادرة القسم الحالي والرجوع إلى الرئيسية؟</p><div><button onClick={()=>setConfirmHome(false)}>إلغاء</button><button className="gold" onClick={confirmGoHome}>نعم، عودة للرئيسية</button></div></section></div>}</nav></div>}