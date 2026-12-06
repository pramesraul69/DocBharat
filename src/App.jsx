import React, { useMemo, useState } from 'react';
import { doctors, portalInfo } from './config/portals.js';
import RoleDashboard from './features/dashboards/RoleDashboard.jsx';
import PublicHome from './features/public/PublicHome.jsx';
import {
  Activity, ArrowRight, Bell, CalendarDays, CheckCircle2, ChevronDown,
  Clock3, CreditCard, FileHeart, HeartPulse, Languages, LayoutDashboard,
  LogOut, Menu, Search, ShieldCheck, Stethoscope, Users, Video, Wallet,
  Star, ClipboardList, UserRound, Building2, Settings, Plus, X
} from 'lucide-react';

function App() {
  const [language, setLanguage] = useState('EN');
  const [session, setSession] = useState(() => {
    try {
      const saved = sessionStorage.getItem('docbharat_session');
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      if (!parsed.accessToken || !parsed.expiresAt || new Date(parsed.expiresAt).getTime() <= Date.now()) {
        sessionStorage.removeItem('docbharat_session');
        return null;
      }
      return parsed;
    } catch { return null; }
  });
  const roleLabels = { PATIENT: 'Patient', DOCTOR: 'Doctor', MANAGER: 'Manager', STAFF: 'Staff', OWNER: 'Owner Admin' };
  const [portal, setPortal] = useState(() => roleLabels[session?.user?.role] || 'Patient');
  const [page, setPage] = useState(() => session ? 'Overview' : 'Home');
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [showBooking, setShowBooking] = useState(false);
  const [booked, setBooked] = useState(false);
  const isBn = language === 'বাংলা';
  const filtered = useMemo(() => doctors.filter(d => `${d.name} ${d.specialty} ${d.hospital}`.toLowerCase().includes(search.toLowerCase())), [search]);

  const choosePortal = (p) => { setPortal(p); setPage('Overview'); setMobileOpen(false); setNotice(''); };
  const action = (msg) => { setNotice(msg); window.setTimeout(() => setNotice(''), 3500); };
  const [showLogin, setShowLogin] = useState(false);
  const [loginRole, setLoginRole] = useState('Patient');
  const [authMode, setAuthMode] = useState('login');
  const [signupName, setSignupName] = useState('');
  const [loginContact, setLoginContact] = useState('');
  const [otp, setOtp] = useState('');
  const [challengeId, setChallengeId] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpBusy, setOtpBusy] = useState(false);
  const apiBase = 'https://docbharat-api-production.up.railway.app';

  const requestOtp = async () => {
    setNotice(''); setOtp(''); setChallengeId(''); setOtpSent(false);
    let contact = loginContact.replace(/[\s()-]/g, '');
    if (/^[6-9]\d{9}$/.test(contact)) contact = '+91' + contact;
    if (!/^\+91[6-9]\d{9}$/.test(contact)) {
      setNotice('সঠিক ১০ সংখ্যার ভারতীয় WhatsApp নম্বর দিন। উদাহরণ: +91 98765 43210');
      return;
    }
    if (authMode === 'signup' && signupName.trim().length < 2) {
      setNotice('অ্যাকাউন্ট তৈরির জন্য আপনার পুরো নাম লিখুন।');
      return;
    }
    setOtpBusy(true);
    try {
      const res = await fetch(apiBase + '/auth/otp/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contact, mode: authMode })
      });
      const data = await res.json();
      if (!res.ok) { const err = new Error(data.error || 'whatsapp_delivery_failed'); err.providerCode = data.providerCode || null; err.providerSubcode = data.providerSubcode || null; throw err; }
      setLoginContact(contact);
      setChallengeId(data.challengeId);
      setOtpSent(true);
      setNotice('WhatsApp-এ ৬ সংখ্যার OTP পাঠানো হয়েছে।');
    } catch (e) {
      const messages = {
        whatsapp_provider_not_configured: 'WhatsApp Access Token বা Phone Number ID সার্ভারে পাওয়া যাচ্ছে না।',
        otp_service_not_configured: 'OTP নিরাপত্তা সেটিং (OTP_HASH_SECRET) সার্ভারে নেই।',
        database_error: 'OTP রেকর্ড ডেটাবেসে সংরক্ষণ করা যায়নি। Supabase সংযোগ বা টেবিলের অনুমতি পরীক্ষা করতে হবে।',
        whatsapp_delivery_failed: 'WhatsApp থেকে OTP পাঠানো প্রত্যাখ্যান হয়েছে। Meta template, token permission ও নম্বর পরীক্ষা করতে হবে।',
        please_wait_before_resending: 'নতুন OTP চাওয়ার আগে ৬০ সেকেন্ড অপেক্ষা করুন।',
        invalid_contact: 'সঠিক WhatsApp নম্বর দিন।'
      };
      setNotice(messages[e.message] || (e.providerCode ? `Meta WhatsApp error ${e.providerCode}${e.providerSubcode ? `/${e.providerSubcode}` : ''}। নম্বর, approved template ও token permission যাচাই করতে হবে।` : `সমস্যার কোড: ${e.message || 'unknown_error'}। এই কোডটি দেখে সার্ভারের নির্দিষ্ট ত্রুটি ঠিক করা যাবে।`));
    } finally { setOtpBusy(false); }
  };

  const verifyOtp = async () => {
    if (!challengeId || !/^[0-9]{6}$/.test(otp)) {
      setNotice('WhatsApp-এ পাওয়া ৬ সংখ্যার OTP লিখুন।');
      return;
    }
    setOtpBusy(true); setNotice('');
    try {
      const res = await fetch(apiBase + '/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challengeId, otp, mode: authMode, name: signupName.trim() })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'verification_failed');
      if (authMode === 'signup') {
        if (!data.accountCreated || !data.user) throw new Error('invalid_session_response');
        setAuthMode('login');
        setSignupName('');
        setOtp('');
        setChallengeId('');
        setOtpSent(false);
        setNotice('আপনার অ্যাকাউন্ট তৈরি হয়েছে। এখন Login নির্বাচন করে আবার WhatsApp OTP নিন।');
        return;
      }
      if (!data.accessToken || !data.user) throw new Error('invalid_session_response');
      const nextSession = { accessToken: data.accessToken, expiresAt: data.expiresAt, user: data.user };
      sessionStorage.setItem('docbharat_session', JSON.stringify(nextSession));
      setSession(nextSession);
      const actualPortal = roleLabels[data.user.role] || loginRole;
      setPortal(actualPortal);
      setPage('Overview');
      setShowLogin(false);
      setNotice('WhatsApp OTP যাচাই হয়েছে। নিরাপদে লগইন সম্পন্ন হয়েছে।');
    } catch (e) {
      const messages = {
        incorrect_code: 'OTP ভুল হয়েছে। আবার যাচাই করুন।',
        code_expired_or_invalid: 'OTP-এর মেয়াদ শেষ। নতুন OTP নিন।',
        too_many_attempts: 'অনেকবার ভুল চেষ্টা হয়েছে। নতুন OTP নিন।',
        account_not_found: 'এই নম্বরে অ্যাকাউন্ট নেই। আগে Sign up করুন।',
        account_already_exists: 'এই নম্বরে অ্যাকাউন্ট আছে। Login নির্বাচন করুন।',
        name_required: 'অ্যাকাউন্ট তৈরির জন্য আপনার নাম লিখুন।',
        wrong_portal: 'এই নম্বরটি অন্য Portal-এ নিবন্ধিত।'
      };
      setNotice(messages[e.message] || 'OTP যাচাই করা যায়নি। আবার চেষ্টা করুন।');
    } finally { setOtpBusy(false); }
  };

  if (showLogin) return <div className="auth-page"><div className="auth-layout"><section className="auth-story"><div className="auth-brand"><span><HeartPulse size={28}/></span><div><b>DocBharat</b><small>CARE CONNECTED</small></div></div><div className="auth-kicker">SECURE WHATSAPP SIGN-IN</div><h1>Good care starts with a secure connection.</h1><p className="auth-lead">আপনার WhatsApp নম্বরে OTP নিয়ে DocBharat অ্যাকাউন্টে নিরাপদে প্রবেশ করুন।</p><div className="auth-benefits"><div><span><Stethoscope size={18}/></span><p><b>Verified healthcare accounts</b><small>অনুমোদিত Doctor ও Team অ্যাকাউন্টে আলাদা প্রবেশাধিকার।</small></p></div><div><span><CalendarDays size={18}/></span><p><b>One-time verification</b><small>OTP ৫ মিনিটে শেষ হবে এবং একবারই ব্যবহার করা যাবে।</small></p></div><div><span><ShieldCheck size={18}/></span><p><b>Privacy first</b><small>আপনার OTP কাউকে জানাবেন না।</small></p></div></div><div className="auth-footnote">Built for patients, doctors and care teams across India.</div></section>
    <div className="auth-card">
      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:28}}>
        <div style={{width:48,height:48,borderRadius:15,background:'#e2f6f0',color:'#119b79',display:'grid',placeItems:'center'}}><HeartPulse size={27}/></div>
        <div><div style={{fontSize:25,fontWeight:800,color:'#163b4a'}}>DocBharat</div><div style={{fontSize:10,letterSpacing:2,color:'#6c8b91',fontWeight:700}}>CARE CONNECTED</div></div>
      </div>
      <div style={{fontSize:12,fontWeight:800,letterSpacing:1.5,color:'#159b7b'}}>{authMode==='login'?'WHATSAPP OTP LOGIN':'WHATSAPP OTP SIGN UP'}</div>
      <h1 style={{fontSize:29,lineHeight:1.2,color:'#173b49',margin:'10px 0 8px'}}>আপনার অ্যাকাউন্টে প্রবেশ করুন</h1>
      <p style={{color:'#71858d',fontSize:14,margin:'0 0 22px'}}>শুধু WhatsApp OTP। Email বা SMS OTP ব্যবহার করা হবে না।</p>
      <label style={{display:'block',fontSize:13,fontWeight:700,color:'#38545d',marginBottom:9}}>Login অথবা নতুন Account তৈরি করুন</label>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginBottom:18}}>
        {['login','signup'].map(mode=><button key={mode} type="button" onClick={()=>{setAuthMode(mode);setOtpSent(false);setOtp('');setChallengeId('');setNotice('')}} style={{padding:'12px 10px',borderRadius:11,border:authMode===mode?'2px solid #159b7b':'1px solid #dce8e8',background:authMode===mode?'#eaf8f3':'#fff',color:authMode===mode?'#087b62':'#526b73',fontWeight:700,cursor:'pointer'}}>{mode==='login'?'Login':'Sign up'}</button>)}
      </div>
      {authMode==='signup'&&<><label htmlFor="docbharat-signup-name" style={{display:'block',fontSize:13,fontWeight:700,color:'#38545d',marginBottom:8}}>আপনার পুরো নাম</label><input id="docbharat-signup-name" type="text" autoComplete="name" value={signupName} onChange={e=>setSignupName(e.target.value)} placeholder="আপনার নাম লিখুন" disabled={otpSent} style={{width:'100%',boxSizing:'border-box',height:48,border:'1px solid #dce8e8',borderRadius:11,padding:'0 13px',fontSize:15,marginBottom:14}}/></>}
      <label htmlFor="docbharat-whatsapp" style={{display:'block',fontSize:13,fontWeight:700,color:'#38545d',marginBottom:8}}>WhatsApp মোবাইল নম্বর</label>
      <input id="docbharat-whatsapp" type="tel" inputMode="tel" autoComplete="tel" value={loginContact} onChange={e=>setLoginContact(e.target.value)} placeholder="+91 98765 43210" disabled={otpSent} style={{width:'100%',boxSizing:'border-box',height:48,border:'1px solid #dce8e8',borderRadius:11,padding:'0 13px',fontSize:15,marginBottom:14}}/>
      {otpSent&&<><label htmlFor="docbharat-otp" style={{display:'block',fontSize:13,fontWeight:700,color:'#38545d',marginBottom:8}}>৬ সংখ্যার OTP</label><input id="docbharat-otp" type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g,'').slice(0,6))} placeholder="••••••" style={{width:'100%',boxSizing:'border-box',height:48,border:'1px solid #dce8e8',borderRadius:11,padding:'0 13px',fontSize:20,letterSpacing:8,marginBottom:14}}/></>}
      {!otpSent?<button type="button" disabled={otpBusy} onClick={requestOtp} style={{width:'100%',height:48,border:0,borderRadius:11,background:'#119b79',color:'#fff',fontSize:14,fontWeight:800,cursor:otpBusy?'wait':'pointer',opacity:otpBusy ? 0.7 : 1}}>{otpBusy?'OTP পাঠানো হচ্ছে…':'WhatsApp OTP পাঠান'}</button>:<div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:9}}><button type="button" disabled={otpBusy} onClick={verifyOtp} style={{height:48,border:0,borderRadius:11,background:'#119b79',color:'#fff',fontSize:14,fontWeight:800,cursor:'pointer'}}>{otpBusy?'যাচাই হচ্ছে…':'OTP যাচাই ও Login'}</button><button type="button" disabled={otpBusy} onClick={requestOtp} style={{height:48,border:'1px solid #dce8e8',borderRadius:11,background:'#fff',color:'#315b66',fontSize:13,fontWeight:700,cursor:'pointer'}}>আবার OTP নিন</button></div>}
      {notice&&<p role="status" aria-live="polite" style={{color:'#a34f20',fontSize:13,marginBottom:0,marginTop:14}}>{notice}</p>}
      <button type="button" onClick={()=>{setShowLogin(false);setPage('Home');setAuthMode('login');setOtpSent(false);setOtp('');setChallengeId('');setNotice('')}} style={{width:'100%',border:0,background:'transparent',color:'#078b83',fontSize:12,fontWeight:700,cursor:'pointer',marginTop:14}}>← Back to DocBharat home</button>
      <div style={{textAlign:'center',fontSize:11,color:'#91a2a6',marginTop:12}}>© 2026 DocBharat · Your health, your privacy</div>
    </div>
  </div>
</div>;

  if (!showLogin && page === 'Home') return <PublicHome doctors={doctors} onPortal={(role) => { setLoginRole(role); setShowLogin(true); }} />;

  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
      <div className="brand"><div className="brand-mark"><HeartPulse size={23}/></div><div><b>DocBharat</b><small>CARE CONNECTED</small></div><button className="close-mobile" onClick={()=>setMobileOpen(false)}><X/></button></div>
      <div className="portal-label">WORKSPACE</div>
      <div className="portal-switch">
        <span className="avatar-small">{portal === 'Patient' ? 'P' : portal === 'Doctor' ? 'D' : portal === 'Staff' ? 'S' : portal === 'Manager' ? 'M' : 'O'}</span>
        <select value={portal} onChange={e=>choosePortal(e.target.value)} aria-label="Choose portal">
          {Object.keys(portalInfo).map(p=><option key={p}>{p}</option>)}
        </select><ChevronDown size={15}/>
      </div>
      <div className="portal-label nav-label">MENU</div>
      <nav>{portalInfo[portal].items.map((item,i)=><button key={item} className={`nav-item ${page===item?'active':''}`} onClick={()=>{setPage(item);setMobileOpen(false);setNotice('')}}>
        {i===0?<LayoutDashboard/>:item.toLowerCase().includes('doctor')?<Stethoscope/>:item.toLowerCase().includes('appointment')||item.toLowerCase().includes('booking')?<CalendarDays/>:item.toLowerCase().includes('record')||item.toLowerCase().includes('prescription')?<FileHeart/>:item.toLowerCase().includes('payment')||item.toLowerCase().includes('earning')||item.toLowerCase().includes('commission')?<Wallet/>:item.toLowerCase().includes('staff')||item.toLowerCase().includes('user')||item.toLowerCase().includes('patient')?<Users/>:item.toLowerCase().includes('task')||item.toLowerCase().includes('attendance')?<ClipboardList/>:item.toLowerCase().includes('setting')?<Settings/>:<Activity/>}
        <span>{item}</span>{item==='My appointments'&&<i className="nav-count">2</i>}
      </button>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><ShieldCheck/></div><b>Your care matters</b><p>Keep your health information private and in your control.</p></div><button className="nav-item" onClick={()=>{sessionStorage.removeItem('docbharat_session');setSession(null);setPortal('Patient');setPage('Home');setShowLogin(false);setNotice('আপনি নিরাপদে Sign out করেছেন।')}}><LogOut/><span>Sign out</span></button></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><button className="mobile-menu" onClick={()=>setMobileOpen(true)}><Menu/></button><div className="crumb">Workspace <span>/</span> <b>{page}</b></div><div className="top-actions"><button className="language" onClick={()=>setLanguage(language==='EN'?'বাংলা':'EN')}><Languages size={17}/>{language}</button><button className="icon-button" onClick={()=>action('You are all caught up.')}><Bell/><i/></button><div className="profile"><div className="profile-avatar">{portal[0]}</div><div><b>{session?.user?.name || session?.user?.phone || portal}</b><small>{portal} portal</small></div><ChevronDown size={15}/></div></div></header>
      <div className="content">
        <section className="welcome-row"><div><div className="eyebrow">DOCBHARAT HEALTH PLATFORM</div><h1>{page==='Overview'?(isBn?'স্বাগতম, আপনার স্বাস্থ্যসেবায়':'Good day, '+(portal==='Patient'?'Priya':portal==='Owner Admin'?'there':portal)) : page}</h1><p>{portalInfo[portal].subtitle}</p></div><button className="primary-btn" onClick={()=>{setPage(portal==='Patient'?'Find a doctor':portal==='Doctor'?'Appointments':'Overview');action('This is a demo interface. Connect backend services to enable live actions.')}}><Plus size={17}/>{portal==='Patient'?'Book an appointment':portal==='Doctor'?'View schedule':'Quick action'}</button></section>
        {notice&&<div className="notice"><CheckCircle2 size={18}/>{notice}<button onClick={()=>setNotice('')}><X size={15}/></button></div>}
        {page==='Find a doctor'?<>
          <section className="hero"><div className="hero-copy"><span className="hero-tag"><HeartPulse size={14}/> HEALTHCARE, MADE EASIER</span><h2>Better health starts<br/>with the right doctor.</h2><p>Find trusted specialists, book appointments and get care from wherever you are.</p><div className="searchbar"><Search size={19}/><input value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>e.key==='Enter'&&setSearch(query)} placeholder="Search doctor, speciality or clinic"/><button onClick={()=>setSearch(query)}>Search</button></div><div className="hero-points"><span><CheckCircle2/> Verified doctors</span><span><CheckCircle2/> Easy appointments</span><span><CheckCircle2/> Online consultations</span></div></div><div className="hero-art"><div className="art-circle"><div className="doctor-illustration"><Stethoscope size={62}/><span>+</span></div></div><div className="float-card top"><ShieldCheck/><div><b>Verified care</b><small>Trusted professionals</small></div></div><div className="float-card bottom"><Video/><div><b>Online consultation</b><small>Care from home</small></div></div></div></section>
          <section className="stats-grid"><Stat icon={<CalendarDays/>} label="Upcoming appointments" value="2" note="Next: Tomorrow, 10:30 AM"/><Stat icon={<FileHeart/>} label="Medical records" value="8" note="Your health history"/><Stat icon={<HeartPulse/>} label="Health profile" value="Complete" note="Profile is up to date"/></section>
          <section className="section-head"><div><h2>Find your specialist</h2><p>Connect with experienced and verified doctors</p></div><button className="text-btn" onClick={()=>{setPage('Find a doctor');setSearch('')}}>View all doctors <ArrowRight size={16}/></button></section>
          <div className="doctor-grid">{filtered.map(d=><DoctorCard key={d.name} doctor={d} onBook={()=>{setSelectedDoctor(d);setShowBooking(true);setBooked(false)}}/>)}</div>
        </>:<RoleDashboard portal={portal} page={page} onAction={action} onNavigate={setPage}/>}
        <footer><span>© 2026 DocBharat</span><span><ShieldCheck size={14}/> Your health information deserves privacy</span><span>Help · Privacy · Terms</span></footer>
      </div>
    </main>
    {showBooking&&<div className="modal-backdrop" onClick={()=>setShowBooking(false)}><div className="modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setShowBooking(false)}><X/></button>{booked?<><div className="success-mark"><CheckCircle2/></div><h2>Request received</h2><p>Your demo appointment request has been recorded on this screen only. No real booking or payment was made.</p><button className="primary-btn full" onClick={()=>setShowBooking(false)}>Done</button></>:<><div className="eyebrow">APPOINTMENT REQUEST</div><h2>Book a consultation</h2><div className="selected-doc"><div className={`doc-avatar ${selectedDoctor?.color}`}>{selectedDoctor?.initials}</div><div><b>{selectedDoctor?.name}</b><small>{selectedDoctor?.specialty} · {selectedDoctor?.fee}</small></div></div><label>Appointment type</label><select className="field"><option>In-clinic visit</option><option>Video consultation (demo)</option></select><label>Preferred date</label><input className="field" type="date"/><label>Preferred time</label><select className="field"><option>10:30 AM</option><option>12:00 PM</option><option>4:30 PM</option></select><button className="primary-btn full" onClick={()=>setBooked(true)}>Submit demo request <ArrowRight size={17}/></button><p className="modal-footnote">Demo only — live booking and payments are not connected.</p></>}</div></div>}
  </div>;
}

function Stat({icon,label,value,note}){return <div className="stat-card"><div className="stat-icon">{icon}</div><div className="stat-text"><small>{label}</small><b>{value}</b><span>{note}</span></div></div>}
function DoctorCard({doctor,onBook}){return <article className="doctor-card"><div className="doctor-top"><div className={`doc-avatar ${doctor.color}`}>{doctor.initials}</div><span className="verified"><ShieldCheck size={13}/> Sample profile</span></div><h3>{doctor.name}</h3><p className="specialty">{doctor.specialty}</p><div className="doctor-meta"><span><Building2/>{doctor.hospital}</span><span><Clock3/>{doctor.exp}</span></div><div className="doctor-bottom"><div><span className="rating"><Star size={14} fill="currentColor"/>{doctor.rating}</span><b>{doctor.fee}</b><small> / consultation</small></div><button onClick={onBook}>Book now <ArrowRight size={15}/></button></div></article>}
export default App;
