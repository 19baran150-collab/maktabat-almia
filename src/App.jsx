import React, { useEffect, useMemo, useState } from "react";
import { BookOpen, Search, UserRound, Bookmark, Library, LockKeyhole, FilePlus2, LayoutDashboard, Menu, X, Feather, Download, Eye, LogIn, ShieldCheck, Clock3, CheckCircle2 } from "lucide-react";
import { supabase, backendReady } from "./lib/supabase";

const initialBooks = [
  {id:"demo-1", title:"الأيام", author:"طه حسين", category:"أدب", access:"عام", description:"سيرة أدبية كلاسيكية من أبرز أعمال الأدب العربي.", cover:"linear-gradient(145deg,#d9c7ae,#f0e8dc)"},
  {id:"demo-2", title:"مقدمة ابن خلدون", author:"عبد الرحمن بن خلدون", category:"تاريخ وفكر", access:"أعضاء", description:"عمل تأسيسي في التاريخ والعمران والاجتماع.", cover:"linear-gradient(145deg,#b9c6b5,#e4e9df)"},
  {id:"demo-3", title:"حي بن يقظان", author:"ابن طفيل", category:"أدب وفلسفة", access:"عام", description:"رحلة فلسفية وأدبية في المعرفة والاكتشاف.", cover:"linear-gradient(145deg,#c9b6d7,#eee5f3)"},
  {id:"demo-4", title:"كتاب تجريبي للأعضاء", author:"مكتبة المئة", category:"تعليم", access:"أعضاء", description:"مثال توضيحي لكتاب مخصص للأعضاء.", cover:"linear-gradient(145deg,#d5c1c9,#f2e8ec)"}
];

export default function App(){
  const [tab,setTab]=useState("الرئيسية");
  const [query,setQuery]=useState("");
  const [category,setCategory]=useState("الكل");
  const [books,setBooks]=useState(initialBooks);
  const [selected,setSelected]=useState(null);
  const [member,setMember]=useState(false);
  const [currentEmail,setCurrentEmail]=useState("");
  const [isRegistering,setIsRegistering]=useState(false);
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [notice,setNotice]=useState("");
  const [saved,setSaved]=useState([]);
  const [request,setRequest]=useState({title:"",author:"",email:"",description:""});
  const [admin,setAdmin]=useState(false);

  const categories=["الكل","أدب","تاريخ وفكر","أدب وفلسفة","تعليم"];
  const visible=useMemo(()=>books.filter(b=>(category==="الكل"||b.category===category)&&(`${b.title} ${b.author}`).includes(query)),[books,category,query]);

  useEffect(()=>{
    if(!supabase) return;
    let active=true;
    const applySession=async(session)=>{
      if(!active) return;
      const user=session?.user;
      setCurrentEmail(user?.email || "");
      setMember(Boolean(user));
      if(!user){setAdmin(false);return;}
      const {data,error}=await supabase.from("profiles").select("role,membership_active").eq("id",user.id).maybeSingle();
      if(!active) return;
      if(error){setAdmin(false);setNotice("تم تسجيل الدخول، لكن تعذّر تحميل صلاحيات الحساب.");return;}
      setAdmin(data?.role==="admin");
      setMember(Boolean(data?.membership_active) || data?.role==="admin");
    };
    supabase.auth.getSession().then(({data})=>applySession(data.session));
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>{applySession(session);});
    return ()=>{active=false;subscription.unsubscribe();};
  },[]);

  async function signIn(e){
    e.preventDefault();
    if(!supabase){setNotice("وضع المعاينة: يلزم إعداد خدمة الحسابات وقاعدة البيانات لتفعيل الدخول الحقيقي.");return;}
    const result=isRegistering
      ? await supabase.auth.signUp({email,password})
      : await supabase.auth.signInWithPassword({email,password});
    if(result.error){setNotice("تعذّر إتمام العملية: "+result.error.message);return;}
    if(isRegistering && !result.data.session){
      setNotice("تم إنشاء طلب الحساب. تحقق من بريدك الإلكتروني لتأكيد التسجيل.");
    } else {
      setNotice(isRegistering?"تم إنشاء الحساب وتسجيل الدخول.":"تم تسجيل الدخول بنجاح.");
    }
  }
  async function submitRequest(e){
    e.preventDefault();
    if(!request.title.trim()||!request.author.trim()||!request.email.includes("@")) return;
    if(supabase){
      const {error}=await supabase.from("publication_requests").insert({...request,status:"pending"});
      if(error){setNotice("تعذر إرسال الطلب: "+error.message);return;}
      setNotice("وصل طلبك إلى الإدارة بنجاح.");
    } else setNotice("تم التحقق من بيانات الطلب محلياً. اربط قاعدة البيانات لتصل الطلبات إلى الإدارة.");
    setRequest({title:"",author:"",email:"",description:""});
  }
  async function signOut(){if(supabase) await supabase.auth.signOut();setMember(false);setAdmin(false);setCurrentEmail("");setNotice("تم تسجيل الخروج.");}

  return <div className="app-shell">
    <header className="topbar">
      <button className="brand" onClick={()=>{setTab("الرئيسية");setSelected(null)}}><span className="brand-mark"><Feather size={25}/></span><span><b>مكتبة المئة</b><small>من المعرفة نصنع الأثر</small></span></button>
      <nav>{["الرئيسية","المكتبة","قدّم كتابك","حسابي","الإدارة"].map(x=><button className={tab===x?"active":""} onClick={()=>{setTab(x);setSelected(null);setNotice("")}} key={x}>{x}</button>)}</nav>
      <span className="connection">{backendReady?"متصل بالخادم":"نسخة أولية"}</span>
    </header>

    <main>
      {tab==="الرئيسية" && <><section className="hero"><div><span className="eyebrow">مساحة للمعرفة والإبداع</span><h1>افتح كتاباً،<br/>واكتشف عالماً.</h1><p>مكتبة تجمع الكتب المتاحة للجميع والمحتوى الحصري للأعضاء في تجربة قراءة واحدة.</p><button className="primary" onClick={()=>setTab("المكتبة")}>اكتشف المكتبة <BookOpen size={17}/></button></div><div className="hero-art"><div className="book-illustration"><Feather size={58}/><b>المئة</b><small>مكتبة المعرفة</small></div></div></section>
      <section className="section-head"><div><span className="eyebrow">ابدأ رحلتك</span><h2>مساحات المكتبة</h2></div></section><div className="feature-grid"><button onClick={()=>{setTab("المكتبة");setCategory("الكل")}}><Library/><b>المكتبة العامة</b><span>كتب متاحة للجميع</span></button><button onClick={()=>setTab("حسابي")}><LockKeyhole/><b>مكتبة الأعضاء</b><span>محتوى حصري للأعضاء</span></button><button onClick={()=>setTab("قدّم كتابك")}><FilePlus2/><b>بوابة المؤلفين</b><span>قدّم كتابك للمراجعة</span></button></div>
      <section className="section-head"><div><span className="eyebrow">اختياراتنا</span><h2>كتب تستحق القراءة</h2></div><button className="text-button" onClick={()=>setTab("المكتبة")}>عرض المكتبة ←</button></section><BookGrid books={books.slice(0,3)} onSelect={setSelected} member={member} saved={saved} onSave={id=>setSaved(s=>s.includes(id)?s.filter(x=>x!==id):[...s,id])}/></>}

      {tab==="المكتبة" && <><section className="page-title"><span className="eyebrow">اكتشف واقرأ</span><h1>المكتبة</h1><p>ابحث في الكتب وتصفّح التصنيفات.</p></section><div className="searchbar"><Search/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="ابحث عن عنوان أو مؤلف..."/></div><div className="chips">{categories.map(c=><button className={category===c?"chosen":""} onClick={()=>setCategory(c)} key={c}>{c}</button>)}</div><BookGrid books={visible} onSelect={setSelected} member={member} saved={saved} onSave={id=>setSaved(s=>s.includes(id)?s.filter(x=>x!==id):[...s,id])}/></>}

      {tab==="قدّم كتابك" && <section className="form-panel"><span className="eyebrow">بوابة المؤلفين والناشرين</span><h1>كتابك يستحق أن يُقرأ.</h1><p>أرسل بيانات كتابك، وستراجعه إدارة مكتبة المئة قبل اتخاذ قرار النشر.</p><form onSubmit={submitRequest}><label>عنوان الكتاب<input required value={request.title} onChange={e=>setRequest({...request,title:e.target.value})}/></label><label>اسم المؤلف<input required value={request.author} onChange={e=>setRequest({...request,author:e.target.value})}/></label><label>البريد الإلكتروني<input required type="email" value={request.email} onChange={e=>setRequest({...request,email:e.target.value})}/></label><label>نبذة عن الكتاب<textarea value={request.description} onChange={e=>setRequest({...request,description:e.target.value})}/></label><label className="check"><input type="checkbox" required/> أؤكد امتلاكي حقوق النشر أو تفويضاً بتقديم الكتاب.</label><button className="primary">إرسال للمراجعة <FilePlus2 size={17}/></button></form></section>}

      {tab==="حسابي" && <section className="form-panel narrow"><span className="eyebrow">حساب القارئ</span><h1>{currentEmail?"أهلاً بعودتك":"مرحباً بك"}</h1>{currentEmail?<><p>تم تسجيل الدخول باستخدام {currentEmail}.</p><p className="hint">{member?"حسابك يملك صلاحية الوصول إلى محتوى الأعضاء.":"حسابك نشط، ويمكنك تصفح الكتب العامة."}</p><button className="secondary" onClick={signOut}>تسجيل الخروج</button></>:<><p>{isRegistering?"أنشئ حساباً للانضمام إلى مكتبة المئة.":"سجّل الدخول للوصول إلى الكتب الخاصة ومزامنة تقدم القراءة."}</p><form onSubmit={signIn}><label>البريد الإلكتروني<input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>كلمة المرور<input type="password" minLength="8" required value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="primary">{isRegistering?"إنشاء حساب":"تسجيل الدخول"} <LogIn size={17}/></button></form><button className="text-button" type="button" onClick={()=>setIsRegistering(v=>!v)}>{isRegistering?"لديك حساب؟ سجّل الدخول":"ليس لديك حساب؟ أنشئ حساباً"}</button><p className="hint">إنشاء الحساب يتطلب تفعيل خدمة المصادقة وإعداد سياسات قاعدة البيانات قبل استقبال المستخدمين.</p></>}</section>}

      {tab==="الإدارة" && (admin ? <section className="form-panel"><span className="eyebrow">إدارة المحتوى</span><h1>لوحة الإدارة</h1><p>تظهر طلبات النشر هنا بعد ربط قاعدة البيانات وتسجيل الدخول بصلاحية مدير.</p><div className="admin-note"><ShieldCheck/><div><b>حماية النشر</b><span>لا يُنشر أي كتاب مقدم من مؤلف قبل موافقة الإدارة.</span></div></div><p className="hint">صلاحية المدير تُقرأ من سجل الحساب في قاعدة البيانات، ولا يمكن منحها من الواجهة.</p></section> : <section className="form-panel narrow"><h1>هذه الصفحة مخصصة للإدارة</h1><p>سجّل الدخول بحساب يحمل صلاحية مدير للوصول إلى لوحة الإدارة.</p></section>)}
    </main>

    {selected&&<div className="modal-backdrop" onClick={()=>setSelected(null)}><section className="book-modal" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setSelected(null)}><X/></button><div className="cover large" style={{background:selected.cover}}><BookOpen size={48}/><b>{selected.title}</b></div><span className="eyebrow">{selected.category}</span><h2>{selected.title}</h2><p className="muted">{selected.author}</p><p>{selected.description}</p><div className="access-label">{selected.access==="عام"?"متاح للجميع":"خاص بالأعضاء"}</div>{selected.access==="عام"||member?<button className="primary" onClick={()=>setNotice("سيتم تفعيل قارئ PDF عند إضافة ملفات الكتب إلى التخزين.")}><Eye size={17}/> فتح القارئ</button>:<button className="primary" onClick={()=>{setSelected(null);setTab("حسابي")}}>سجّل الدخول للوصول</button>}<button className="secondary" onClick={()=>setSaved(s=>s.includes(selected.id)?s.filter(x=>x!==selected.id):[...s,selected.id])}><Bookmark size={17}/>{saved.includes(selected.id)?"إزالة من المحفوظات":"حفظ الكتاب"}</button></section></div>}
    {notice&&<div className="toast" role="status">{notice}<button onClick={()=>setNotice("")}>×</button></div>}
    <footer><b>مكتبة المئة</b><span>من المعرفة نصنع الأثر</span><small>© مكتبة المئة</small></footer>
  </div>;
}

function BookGrid({books,onSelect,member,saved,onSave}){
  if(!books.length)return <div className="empty">لا توجد نتائج مطابقة.</div>;
  return <div className="book-grid">{books.map(b=><article className="book-card" key={b.id}><button className="cover" style={{background:b.cover}} onClick={()=>onSelect(b)}><BookOpen size={35}/><b>{b.title}</b><small>{b.author}</small></button><div className="book-info"><span>{b.category}</span><h3>{b.title}</h3><p>{b.author}</p><div className="card-bottom"><em className={b.access==="عام"?"free":"members"}>{b.access==="عام"?"مجاني":"للأعضاء"}</em><button aria-label="حفظ الكتاب" onClick={()=>onSave(b.id)}><Bookmark size={17} fill={saved.includes(b.id)?"currentColor":"none"}/></button></div><button className="outline" onClick={()=>onSelect(b)}>{b.access==="عام"||member?"التفاصيل والقراءة":"عرض التفاصيل"}</button></div></article>)}</div>;
}