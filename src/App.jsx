import React, { useMemo, useState } from 'react';
import { doctors, portalInfo } from './config/portals.js';
import RoleDashboard from './features/dashboards/RoleDashboard.jsx';
import PublicHome from './features/public/PublicHome.jsx';
import { translate as t } from './i18n.js';
import {
  Activity, ArrowRight, Bell, CalendarDays, CheckCircle2, ChevronDown,
  Clock3, CreditCard, FileHeart, HeartPulse, Languages, LayoutDashboard,
  LogOut, Menu, Search, ShieldCheck, Stethoscope, Users, Video, Wallet,
  Star, ClipboardList, UserRound, Building2, Settings, Plus, X
} from 'lucide-react';

function App() {
  const [language, setLanguage] = useState(() => { try { return localStorage.getItem('docbharat_language') || 'English'; } catch { return 'English'; } });
  const changeLanguage = (value) => { setLanguage(value); try { localStorage.setItem('docbharat_language', value); } catch {} document.documentElement.lang = value === 'বাংলা' ? 'bn' : value === 'हिन्दी' ? 'hi' : 'en'; };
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
  const roleLabels = { PATIENT: 'Patient', DOCTOR: 'Doctor', MANAGER: 'Staff', STAFF: 'Staff', OWNER: 'Staff' };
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
    setOtpBusy(true);
    try {
      const res = await fetch(apiBase + '/auth/otp/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contact })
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
    if (authMode === 'signup' && signupName.trim().length < 2) { setNotice('আপনার পুরো নাম অন্তত ২ অক্ষরের হতে হবে।'); return; }
    if (!challengeId || !/^[0-9]{6}$/.test(otp)) {
      setNotice('WhatsApp-এ পাওয়া ৬ সংখ্যার OTP লিখুন।');
      return;
    }
    setOtpBusy(true); setNotice('');
    try {
      const res = await fetch(apiBase + '/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challengeId, otp, ...(authMode === 'signup' ? { name: signupName.trim() } : {}) })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'verification_failed');
      if (!data.accessToken || !data.user) throw new Error('invalid_session_response');
      const nextSession = { accessToken: data.accessToken, expiresAt: data.expiresAt, user: data.user };
      sessionStorage.setItem('docbharat_session', JSON.stringify(nextSession));
      setSession(nextSession);
      const actualPortal = roleLabels[data.user.role] || 'Patient';
      setPortal(actualPortal);
      setPage('Overview');
      setShowLogin(false);
      setNotice('WhatsApp OTP যাচাই হয়েছে। নিরাপদে লগইন সম্পন্ন হয়েছে।');
    } catch (e) {
      const messages = {
        incorrect_code: 'OTP ভুল হয়েছে। আবার যাচাই করুন।',
        code_expired_or_invalid: 'OTP-এর মেয়াদ শেষ। নতুন OTP নিন।',
        too_many_attempts: 'অনেকবার ভুল চেষ্টা হয়েছে। নতুন OTP নিন।',
        account_not_found: 'এই নম্বরে এই Portal-এর অনুমোদিত অ্যাকাউন্ট নেই।',
        wrong_portal: 'এই নম্বরটি অন্য Portal-এ নিবন্ধিত। সঠিক Portal নির্বাচন করুন।',
        name_required: 'নতুন অ্যাকাউন্টের জন্য অন্তত ২ অক্ষরের পুরো নাম দিন।'
      };
      setNotice(messages[e.message] || 'OTP যাচাই করা যায়নি। আবার চেষ্টা করুন।');
    } finally { setOtpBusy(false); }
  };

  if (showLogin) return <div className="auth-page"><div className="auth-layout"><section className="auth-story"><div className="auth-brand"><span><HeartPulse size={28}/></span><div><b>DocBharat</b><small>CARE CONNECTED</small></div></div><div className="auth-kicker">{t("YOUR HEALTHCARE, ONE CONNECTION AWAY",language)}</div><h1>{t("Trusted care begins with a simpler sign-in.",language)}</h1><p className="auth-lead">একটি নিরাপদ WhatsApp নম্বর দিয়ে আপনার DocBharat অ্যাকাউন্ট তৈরি করুন অথবা প্রবেশ করুন।</p><div className="auth-benefits"><div><span><ShieldCheck size={18}/></span><p><b>Secure WhatsApp verification</b><small>আপনার নম্বরে OTP পাঠিয়ে পরিচয় যাচাই করা হবে।</small></p></div><div><span><Stethoscope size={18}/></span><p><b>One account, the right portal</b><small>আপনার অনুমোদিত অ্যাকাউন্ট অনুযায়ী Patient, Doctor বা Staff Portal খুলবে।</small></p></div><div><span><HeartPulse size={18}/></span><p><b>Care that stays connected</b><small>অ্যাকাউন্ট তৈরি করার পর Patient হিসেবে শুরু করুন; Doctor হওয়ার জন্য আবেদন করতে পারবেন।</small></p></div></div><div className="auth-footnote">DocBharat · Healthcare access made simpler</div></section>
    <div className="auth-card"><label className="auth-language language-picker"><Languages size={16}/><select aria-label="Choose language" value={language} onChange={e=>changeLanguage(e.target.value)}><option value="English">English</option><option value="বাংলা">বাংলা</option><option value="हिन्दी">हिन्दी</option></select></label>
      <div className="auth-card-brand"><div className="auth-card-logo"><HeartPulse size={25}/></div><div><b>DocBharat</b><small>CARE CONNECTED</small></div></div>
      <div className="auth-eyebrow">{t("WELCOME TO DOCBHARAT",language)}</div>
      <h1>{t(authMode === 'login' ? 'Welcome back' : 'Create your account',language)}</h1>
      <p className="auth-description">{authMode === 'login' ? 'আপনার WhatsApp নম্বর দিয়ে নিরাপদে লগইন করুন।' : 'নতুন Patient অ্যাকাউন্ট তৈরি করতে নিচের তথ্য দিন।'}</p>
      <div className="auth-tabs" role="tablist" aria-label="Account access">
        <button type="button" role="tab" aria-selected={authMode === 'login'} className={authMode === 'login' ? 'active' : ''} onClick={()=>{setAuthMode('login');setOtpSent(false);setOtp('');setChallengeId('');setNotice('')}}>{t("Login",language)}</button>
        <button type="button" role="tab" aria-selected={authMode === 'signup'} className={authMode === 'signup' ? 'active' : ''} onClick={()=>{setAuthMode('signup');setOtpSent(false);setOtp('');setChallengeId('');setNotice('')}}>{t("Sign Up",language)}</button>
      </div>
      {authMode === 'signup' && <label className="auth-field"><span>{t("Your full name",language)}</span><input type="text" autoComplete="name" value={signupName} onChange={e=>setSignupName(e.target.value)} placeholder="যেমন: Rahul Sharma" disabled={otpSent}/></label>}
      <label className="auth-field"><span>{t("WhatsApp mobile number",language)}</span><div className="auth-phone-input"><span className="auth-country">🇮🇳 +91</span><input id="docbharat-whatsapp" type="tel" inputMode="tel" autoComplete="tel-national" value={loginContact} onChange={e=>setLoginContact(e.target.value)} placeholder="98765 43210" disabled={otpSent}/></div></label>
      {otpSent && <label className="auth-field"><span>৬ সংখ্যার OTP</span><input className="auth-otp-input" id="docbharat-otp" type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g,'').slice(0,6))} placeholder="••••••"/></label>}
      <div className="auth-helper"><ShieldCheck size={14}/><span>শুধুমাত্র WhatsApp OTP · Email/SMS OTP নয়</span></div>
      {!otpSent ? <button className="auth-submit" type="button" disabled={otpBusy || (authMode === 'signup' && signupName.trim().length < 2)} onClick={requestOtp}>{otpBusy ? 'OTP পাঠানো হচ্ছে…' : authMode === 'signup' ? 'OTP দিয়ে অ্যাকাউন্ট তৈরি করুন' : 'WhatsApp OTP পাঠান'} <ArrowRight size={17}/></button> : <div className="auth-submit-row"><button className="auth-submit" type="button" disabled={otpBusy} onClick={verifyOtp}>{otpBusy ? 'যাচাই হচ্ছে…' : authMode === 'signup' ? 'Verify & Create Account' : 'Verify & Login'} <ArrowRight size={17}/></button><button className="auth-resend" type="button" disabled={otpBusy} onClick={requestOtp}>আবার OTP নিন</button></div>}
      {notice && <p className="auth-message" role="status" aria-live="polite">{notice}</p>}
      <p className="auth-terms">চালিয়ে গেলে আপনি DocBharat-এর Terms of Service ও Privacy Policy-তে সম্মতি দিচ্ছেন। OTP কাউকে জানাবেন না।</p>
      <button type="button" className="auth-back" onClick={()=>{setShowLogin(false);setPage('Home');setOtpSent(false);setOtp('');setChallengeId('');setNotice('')}}>← Back to DocBharat home</button>
    </div>
  </div></div>;

  if (!showLogin && page === 'Home') return <PublicHome language={language} onLanguageChange={changeLanguage} doctors={[]} onPortal={() => { setAuthMode('login'); setShowLogin(true); }} />;

  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
      <div className="brand"><div className="brand-mark"><HeartPulse size={23}/></div><div><b>DocBharat</b><small>CARE CONNECTED</small></div><button className="close-mobile" onClick={()=>setMobileOpen(false)}><X/></button></div>
      <div className="portal-label">{t('Workspace',language).toUpperCase()}</div>
      <div className="portal-switch"><span className="avatar-small">{portal[0]}</span><span className="portal-current">{t(portal,language)} Portal</span><ShieldCheck size={15}/></div>
      <div className="portal-label nav-label">{t('MENU',language)}</div>
      <nav>{portalInfo[portal].items.map((item,i)=><button key={item} className={`nav-item ${page===item?'active':''}`} onClick={()=>{setPage(item);setMobileOpen(false);setNotice('')}}>
        {i===0?<LayoutDashboard/>:item.toLowerCase().includes('doctor')?<Stethoscope/>:item.toLowerCase().includes('appointment')||item.toLowerCase().includes('booking')?<CalendarDays/>:item.toLowerCase().includes('record')||item.toLowerCase().includes('prescription')?<FileHeart/>:item.toLowerCase().includes('payment')||item.toLowerCase().includes('earning')||item.toLowerCase().includes('commission')?<Wallet/>:item.toLowerCase().includes('staff')||item.toLowerCase().includes('user')||item.toLowerCase().includes('patient')?<Users/>:item.toLowerCase().includes('task')||item.toLowerCase().includes('attendance')?<ClipboardList/>:item.toLowerCase().includes('setting')?<Settings/>:<Activity/>}
        <span>{t(item,language)}</span>{item==='My appointments'&&<i className="nav-count">2</i>}
      </button>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><ShieldCheck/></div><b>{t('Your care matters',language)}</b><p>{t('Keep your health information private and in your control.',language)}</p></div><button className="nav-item" onClick={()=>{sessionStorage.removeItem('docbharat_session');setSession(null);setPortal('Patient');setPage('Home');setShowLogin(false);setNotice('আপনি নিরাপদে Sign out করেছেন।')}}><LogOut/><span>{t('Sign out',language)}</span></button></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><button className="mobile-menu" onClick={()=>setMobileOpen(true)}><Menu/></button><div className="crumb">{t('Workspace',language)} <span>/</span> <b>{t(page,language)}</b></div><div className="top-actions"><label className="language-picker"><Languages size={17}/><select aria-label="Choose language" value={language} onChange={e=>changeLanguage(e.target.value)}><option value="English">English</option><option value="বাংলা">বাংলা</option><option value="हिन्दी">हिन्दी</option></select></label><button className="icon-button" onClick={()=>action('You are all caught up.')}><Bell/><i/></button><div className="profile"><div className="profile-avatar">{portal[0]}</div><div><b>{session?.user?.name || session?.user?.phone || portal}</b><small>{t(portal,language)} portal</small></div><ChevronDown size={15}/></div></div></header>
      <div className="content">
        <section className="welcome-row"><div><div className="eyebrow">DOCBHARAT HEALTH PLATFORM</div><h1>{page==='Overview'?(isBn?'স্বাগতম, '+(session?.user?.name||'আপনার স্বাস্থ্যসেবায়'):language==='हिन्दी'?'नमस्कार, '+(session?.user?.name||t(portal,language)):'Good day, '+(session?.user?.name||portal)) : t(page,language)}</h1><p>{portalInfo[portal].subtitle}</p></div><button className="primary-btn" onClick={()=>{setPage(portal==='Patient'?'Find a doctor':portal==='Doctor'?'Appointments':'Overview');action('This is a demo interface. Connect backend services to enable live actions.')}}><Plus size={17}/>{portal==='Patient'?'Book an appointment':portal==='Doctor'?'View schedule':'Quick action'}</button></section>
        {notice&&<div className="notice"><CheckCircle2 size={18}/>{notice}<button onClick={()=>setNotice('')}><X size={15}/></button></div>}
        {page==='Find a doctor'?<>
          <section className="hero"><div className="hero-copy"><span className="hero-tag"><HeartPulse size={14}/> HEALTHCARE, MADE EASIER</span><h2>Better health starts<br/>with the right doctor.</h2><p>Find trusted specialists, book appointments and get care from wherever you are.</p><div className="searchbar"><Search size={19}/><input value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>e.key==='Enter'&&setSearch(query)} placeholder="Search doctor, speciality or clinic"/><button onClick={()=>setSearch(query)}>Search</button></div><div className="hero-points"><span><CheckCircle2/> Verified doctors</span><span><CheckCircle2/> Easy appointments</span><span><CheckCircle2/> Online consultations</span></div></div><div className="hero-art"><div className="art-circle"><div className="doctor-illustration"><Stethoscope size={62}/><span>+</span></div></div><div className="float-card top"><ShieldCheck/><div><b>Verified care</b><small>Trusted professionals</small></div></div><div className="float-card bottom"><Video/><div><b>Online consultation</b><small>Care from home</small></div></div></div></section>
          <section className="stats-grid"><Stat icon={<CalendarDays/>} label="Upcoming appointments" value="2" note="Next: Tomorrow, 10:30 AM"/><Stat icon={<FileHeart/>} label="Medical records" value="8" note="Your health history"/><Stat icon={<HeartPulse/>} label="Health profile" value="Complete" note="Profile is up to date"/></section>
          <section className="section-head"><div><h2>Find your specialist</h2><p>Connect with experienced and verified doctors</p></div><button className="text-btn" onClick={()=>{setPage('Find a doctor');setSearch('')}}>View all doctors <ArrowRight size={16}/></button></section>
          <div className="doctor-grid">{filtered.map(d=><DoctorCard key={d.name} doctor={d} onBook={()=>{setSelectedDoctor(d);setShowBooking(true);setBooked(false)}}/>)}</div>
        </>:<RoleDashboard portal={portal} page={page} language={language} onAction={action} onNavigate={setPage}/>}
        <footer><span>© 2026 DocBharat</span><span><ShieldCheck size={14}/> Your health information deserves privacy</span><span>Help · Privacy · Terms</span></footer>
      </div>
    </main>
    {showBooking&&<div className="modal-backdrop" onClick={()=>setShowBooking(false)}><div className="modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setShowBooking(false)}><X/></button>{booked?<><div className="success-mark"><CheckCircle2/></div><h2>Request received</h2><p>Your demo appointment request has been recorded on this screen only. No real booking or payment was made.</p><button className="primary-btn full" onClick={()=>setShowBooking(false)}>Done</button></>:<><div className="eyebrow">APPOINTMENT REQUEST</div><h2>Book a consultation</h2><div className="selected-doc"><div className={`doc-avatar ${selectedDoctor?.color}`}>{selectedDoctor?.initials}</div><div><b>{selectedDoctor?.name}</b><small>{selectedDoctor?.specialty} · {selectedDoctor?.fee}</small></div></div><label>Appointment type</label><select className="field"><option>In-clinic visit</option><option>Video consultation (demo)</option></select><label>Preferred date</label><input className="field" type="date"/><label>Preferred time</label><select className="field"><option>10:30 AM</option><option>12:00 PM</option><option>4:30 PM</option></select><button className="primary-btn full" onClick={()=>setBooked(true)}>Submit demo request <ArrowRight size={17}/></button><p className="modal-footnote">Demo only — live booking and payments are not connected.</p></>}</div></div>}
  </div>;
}

function Stat({icon,label,value,note}){return <div className="stat-card"><div className="stat-icon">{icon}</div><div className="stat-text"><small>{label}</small><b>{value}</b><span>{note}</span></div></div>}
function DoctorCard({doctor,onBook}){return <article className="doctor-card"><div className="doctor-top"><div className={`doc-avatar ${doctor.color}`}>{doctor.initials}</div><span className="verified"><ShieldCheck size={13}/> Sample profile</span></div><h3>{doctor.name}</h3><p className="specialty">{doctor.specialty}</p><div className="doctor-meta"><span><Building2/>{doctor.hospital}</span><span><Clock3/>{doctor.exp}</span></div><div className="doctor-bottom"><div><span className="rating"><Star size={14} fill="currentColor"/>{doctor.rating}</span><b>{doctor.fee}</b><small> / consultation</small></div><button onClick={onBook}>Book now <ArrowRight size={15}/></button></div></article>}
export default App;
