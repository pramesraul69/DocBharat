import React, { useEffect, useMemo, useState } from 'react';
import { apiRequest } from './lib/api.js';
import { portalInfo } from './config/portals.js';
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
  const [portal, setPortal] = useState('Patient');
  const [page, setPage] = useState('Home');
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [accessToken, setAccessToken] = useState(() => window.localStorage.getItem('docbharat_access_token') || '');
  const [liveDoctorProfiles, setLiveDoctorProfiles] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [demoMode, setDemoMode] = useState(false);
  const [notifications,setNotifications]=useState([]);
  const [unreadNotificationCount,setUnreadNotificationCount]=useState(0);
  const [notificationOpen,setNotificationOpen]=useState(false);
  const isBn = language === 'বাংলা';
  const filtered = useMemo(() => liveDoctorProfiles.filter(d => `${d.name} ${d.specialty} ${d.hospital}`.toLowerCase().includes(search.toLowerCase())), [search, liveDoctorProfiles]);

  const choosePortal = (p) => { setPortal(p); setPage('Overview'); setMobileOpen(false); setNotice(''); };
  const action = (msg) => { setNotice(msg); window.setTimeout(() => setNotice(''), 3500); };
  const [showLogin, setShowLogin] = useState(false);
  const [postLoginPage, setPostLoginPage] = useState('Overview');
  const [loginRole, setLoginRole] = useState('Patient');
  const [loginContact, setLoginContact] = useState('');
  const [loginName, setLoginName] = useState('');
  const [loginMethod] = useState('WhatsApp');
  const [otp, setOtp] = useState('');
  const [challengeId, setChallengeId] = useState('');
  const [otpBusy, setOtpBusy] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const apiBase = 'https://docbharat-api-production.up.railway.app';
  useEffect(() => {
    let active = true;
    apiRequest('/doctors', null).then(({doctors: rows = []}) => {
      if (!active) return;
      setLiveDoctorProfiles(rows.map(d => ({
        id:d.id,name:d.display_name,specialty:d.specialty,
        hospital:[d.city,d.state].filter(Boolean).join(', ') || 'Location not listed',
        city:d.city||'',state:d.state||'',fee:'₹'+(Number(d.consultation_fee_paise||0)/100).toLocaleString('en-IN'),
        exp:(Number(d.experience_years)||0)+' years experience',
        initials:String(d.display_name||'DR').split(/\\s+/).slice(0,2).map(x=>x[0]||'').join('').toUpperCase(),
        color:'mint',online:!!d.video_available,qualification:d.qualification,bio:d.bio
      })));
    }).catch(() => { if(active) setLiveDoctorProfiles([]); });
    return () => { active=false; };
  }, []);
  useEffect(() => {
    if (!accessToken) return;
    apiRequest('/me', accessToken).then(({user}) => {
      const roleMap = { PATIENT:'Patient', DOCTOR:'Doctor', STAFF:'Staff', MANAGER:'Manager', OWNER:'Owner Admin' };
      if (user?.role && roleMap[user.role]) setPortal(roleMap[user.role]);
      setCurrentUser(user || null);
    }).catch(() => {
      window.localStorage.removeItem('docbharat_access_token');
      setAccessToken('');
      setCurrentUser(null);
    });
  }, [accessToken]);
  useEffect(()=>{
    if(!accessToken){setNotifications([]);setUnreadNotificationCount(0);setNotificationOpen(false);return;}
    let active=true;
    const load=async()=>{try{const d=await apiRequest('/notifications',accessToken);if(active){setNotifications(d.notifications||[]);setUnreadNotificationCount(Number(d.unreadCount||0));}}catch(e){if(active)console.warn('Could not load notifications:',e.message);}};
    load();const timer=window.setInterval(load,30000);return()=>{active=false;window.clearInterval(timer);};
  },[accessToken]);
  const toggleNotifications=async()=>{const next=!notificationOpen;setNotificationOpen(next);if(next&&accessToken){try{const d=await apiRequest('/notifications',accessToken);setNotifications(d.notifications||[]);setUnreadNotificationCount(Number(d.unreadCount||0));}catch(e){action('Could not load notifications.');}}};
  const markNotificationRead=async(item)=>{if(!item?.id||item.read_at||!accessToken)return;try{const d=await apiRequest('/notifications/'+encodeURIComponent(item.id)+'/read',accessToken,{method:'PATCH'});setNotifications(rows=>rows.map(x=>x.id===item.id?{...x,...(d.notification||{read_at:new Date().toISOString()})}:x));setUnreadNotificationCount(n=>Math.max(0,n-1));}catch(e){action('Could not mark notification as read.');}};
  const signOut = async () => {
    try { if (accessToken) await apiRequest('/auth/logout', accessToken, {method:'POST'}); } catch {}
    window.localStorage.removeItem('docbharat_access_token');
    setAccessToken(''); setCurrentUser(null); setOtp(''); setChallengeId(''); setOtpVerified(false); setDemoMode(false);
    setPortal('Patient'); setPage('Home'); setNotice('You have signed out.');
  };
  const requestOtp = async () => {
    setNotice(''); setOtpVerified(false); setOtp(''); setChallengeId('');
    let contact = loginContact.trim();
    if (loginMethod === 'SMS' || loginMethod === 'WhatsApp') { contact = contact.replace(/[\s()-]/g, ''); if (/^[6-9]\d{9}$/.test(contact)) contact = '+91' + contact; }
    if (!contact) { setNotice('Please enter your WhatsApp mobile number.'); return; }
    setOtpBusy(true);
    try {
      const res = await fetch(apiBase + '/auth/otp/request', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({channel:loginMethod, contact}) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'OTP could not be sent.');
      setLoginContact(contact); setChallengeId(data.challengeId); setNotice('WhatsApp OTP sent. Enter the 6-digit code to continue.');
    } catch (e) { setNotice(e.message === 'please_wait_before_resending' ? 'Please wait 60 seconds before requesting another OTP.' : 'WhatsApp OTP error: ' + String(e?.message || 'Unknown error').slice(0, 180)); }
    finally { setOtpBusy(false); }
  };
  const verifyOtp = async () => {
    if (!challengeId || !/^[0-9]{6}$/.test(otp)) { setNotice('Enter the 6-digit OTP.'); return; }
    setOtpBusy(true); setNotice('');
    try {
      const res = await fetch(apiBase + '/auth/otp/verify', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({challengeId, otp, displayName:loginName.trim(), portalRole:({Patient:'PATIENT','Doctor applicant':'PATIENT',Doctor:'DOCTOR',Manager:'MANAGER',Staff:'STAFF','Owner Admin':'OWNER'})[loginRole] || 'PATIENT'}) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Verification failed.');
      if (!data.accessToken || !data.user) throw new Error('session_not_created');
      window.localStorage.setItem('docbharat_access_token', data.accessToken);
      setAccessToken(data.accessToken);
      setCurrentUser(data.user);
      const roleMap = { PATIENT:'Patient', DOCTOR:'Doctor', STAFF:'Staff', MANAGER:'Manager', OWNER:'Owner Admin' };
      setPortal(roleMap[data.user.role] || 'Patient');
      setPage(loginRole==='Doctor applicant'?'Apply as Doctor':postLoginPage); setOtpVerified(true); setShowLogin(false); setNotice('Secure sign-in successful.'); setPostLoginPage('Overview');
    } catch (e) { setNotice(e.message === 'incorrect_code' ? 'OTP is incorrect. Please check and try again.' : e.message === 'code_expired_or_invalid' ? 'OTP expired. Request a new code.' : e.message === 'role_mismatch' ? 'This contact belongs to a different DocBharat role. Choose the correct portal.' : e.message === 'account_not_provisioned' ? 'This portal account has not been created by DocBharat Admin yet. Contact your administrator.' : 'OTP verification failed. Please try again.'); }
    finally { setOtpBusy(false); }
  };

  if (showLogin) return <div className="auth-page"><div className="auth-layout"><section className="auth-story"><div className="auth-brand"><span><HeartPulse size={28}/></span><div><b>DocBharat</b><small>CARE CONNECTED</small></div></div><div className="auth-kicker">HEALTHCARE, MADE MORE HUMAN</div><h1>Good care starts with the right connection.</h1><p className="auth-lead">Find trusted doctors, plan chamber visits and connect online — all from one simple healthcare workspace.</p><div className="auth-benefits"><div><span><Stethoscope size={18}/></span><p><b>Find the right specialist</b><small>Explore doctors by specialty and clinic.</small></p></div><div><span><CalendarDays size={18}/></span><p><b>Choose how you get care</b><small>In-person chamber visits or online consultations.</small></p></div><div><span><ShieldCheck size={18}/></span><p><b>Care with privacy in mind</b><small>Secure account features are being prepared.</small></p></div></div><div className="auth-footnote">Built for patients, doctors and care teams across India.</div></section>
    <div className="auth-card">
      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:28}}>
        <div style={{width:48,height:48,borderRadius:15,background:'#e2f6f0',color:'#119b79',display:'grid',placeItems:'center'}}><HeartPulse size={27}/></div>
        <div><div style={{fontSize:25,fontWeight:800,color:'#163b4a'}}>DocBharat</div><div style={{fontSize:10,letterSpacing:2,color:'#6c8b91',fontWeight:700}}>CARE CONNECTED</div></div>
      </div>
      <div style={{fontSize:12,fontWeight:800,letterSpacing:1.5,color:'#159b7b'}}>WELCOME TO DOCBHARAT</div>
      <h1 style={{fontSize:29,lineHeight:1.2,color:'#173b49',margin:'10px 0 8px'}}>Choose your workspace</h1>
      <p style={{color:'#71858d',fontSize:14,margin:'0 0 18px'}}>Choose your portal. Doctors can register themselves; clinical access starts only after a Manager approves the application.</p>
      <label style={{display:'block',fontSize:13,fontWeight:700,color:'#38545d',marginBottom:8}}>Your DocBharat portal</label>
      <select value={loginRole} onChange={e=>{const next=e.target.value;setLoginRole(next);setPostLoginPage(next==='Doctor applicant'?'Apply as Doctor':'Overview');setChallengeId('');setOtp('');setNotice('')}} style={{width:'100%',height:46,border:'1px solid #dce8e8',borderRadius:10,padding:'0 12px',marginBottom:14,color:'#31545d'}}>
        <option value="Patient">Patient</option><option value="Doctor applicant">Doctor registration (new doctor)</option><option value="Doctor">Approved Doctor login</option><option value="Manager">Manager</option><option value="Staff">Staff</option><option value="Owner Admin">Owner Admin</option>
      </select>
      {(loginRole==='Patient'||loginRole==='Doctor applicant')&&<><label style={{display:'block',fontSize:13,fontWeight:700,color:'#38545d',marginBottom:8}}>Full name <span style={{fontWeight:400,color:'#8ca0a5'}}>(for new accounts)</span></label><input value={loginName} onChange={e=>setLoginName(e.target.value)} maxLength={100} placeholder="Your full name" autoComplete="name" style={{width:'100%',height:46,border:'1px solid #dce8e8',borderRadius:10,padding:'0 12px',marginBottom:12}}/></>}
      <label style={{display:'block',fontSize:13,fontWeight:700,color:'#38545d',marginBottom:9}}>Sign in method</label>
      <div style={{width:'100%',height:46,display:'flex',alignItems:'center',gap:10,border:'1px solid #bfe5d9',borderRadius:10,padding:'0 12px',marginBottom:12,background:'#f0faf7',color:'#147e6a',fontWeight:750}}><span>●</span> WhatsApp OTP only</div>
      <label style={{display:'block',fontSize:13,fontWeight:700,color:'#38545d',marginBottom:8}}>WhatsApp mobile number</label>
      <input value={loginContact} onChange={e=>setLoginContact(e.target.value)} placeholder="+91 98765 43210" type="tel" autoComplete="tel" style={{width:'100%',height:46,border:'1px solid #dce8e8',borderRadius:10,padding:'0 12px',marginBottom:12}}/>
      <button type="button" disabled={otpBusy} onClick={requestOtp} style={{width:'100%',height:46,border:0,borderRadius:10,background:'#159b7b',color:'#fff',fontWeight:700,cursor:'pointer'}}>{otpBusy?'Please wait…':'Send OTP'}</button>
      {challengeId&&<><label style={{display:'block',fontSize:13,fontWeight:700,color:'#38545d',margin:'16px 0 8px'}}>6-digit verification code</label><input value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g,'').slice(0,6))} inputMode="numeric" autoComplete="one-time-code" placeholder="Enter OTP" style={{width:'100%',height:46,border:'1px solid #dce8e8',borderRadius:10,padding:'0 12px',letterSpacing:5}}/><button type="button" disabled={otpBusy||otp.length!==6} onClick={verifyOtp} style={{width:'100%',height:46,border:0,borderRadius:10,background:'#173b49',color:'#fff',fontWeight:700,cursor:'pointer',marginTop:10}}>{otpBusy?'Verifying…':'Verify & sign in'}</button></>}
      <button type="button" onClick={()=>{setDemoMode(true);setShowLogin(false);setPortal('Patient');setPage('Overview');setCurrentUser(null);setNotice('Demo preview is active. No real account is signed in.')}} style={{width:'100%',height:44,marginTop:12,border:'1px solid #b9d9d2',borderRadius:10,background:'#f0faf7',color:'#147e6a',fontWeight:750,cursor:'pointer'}}>Explore all portals · Demo preview</button>
      <div className="auth-status" style={{marginTop:16}}><ShieldCheck size={18}/><div><b>Role-based access</b><small>Doctor applicants create their own application. Manager approval is required before the account becomes a Doctor. Other roles are assigned by DocBharat.</small></div></div>
      {notice&&<p role="status" style={{color:'#b15b27',fontSize:13,marginBottom:0}}>{notice}</p>}
      <button type="button" onClick={()=>{setShowLogin(false);setPage('Home')}} style={{width:'100%',border:0,background:'transparent',color:'#078b83',fontSize:12,fontWeight:700,cursor:'pointer',marginTop:14}}>← Back to DocBharat home</button>
      <div style={{textAlign:'center',fontSize:11,color:'#91a2a6',marginTop:12}}>© 2026 DocBharat · Your health, your privacy</div>
    </div>
  </div>
</div>;

  if (!showLogin && page === 'Home') return <><PublicHome doctors={liveDoctorProfiles} onPortal={(role) => { const doctorApply=role==='Doctor'; setLoginRole(doctorApply?'Doctor applicant':role); setPostLoginPage(doctorApply?'Apply as Doctor':'Overview'); setShowLogin(true); }} /><button type="button" onClick={()=>{setDemoMode(true);setAccessToken('');setCurrentUser(null);setPortal('Patient');setPage('Overview');setNotice('Demo preview is active. All portal screens are view-only.');}} style={{position:'fixed',right:22,bottom:22,zIndex:9999,minHeight:50,padding:'0 20px',border:'1px solid #b9d9d2',borderRadius:14,background:'#087f70',color:'#fff',fontWeight:800,boxShadow:'0 8px 28px rgba(8,80,70,.25)',cursor:'pointer'}}>Explore all portals · Demo preview</button></> ;

  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
      <div className="brand"><div className="brand-mark"><HeartPulse size={23}/></div><div><b>DocBharat</b><small>CARE CONNECTED</small></div><button className="close-mobile" onClick={()=>setMobileOpen(false)}><X/></button></div>
      <div className="portal-label">WORKSPACE</div>
      <div className="portal-switch">
        <span className="avatar-small">{portal === 'Patient' ? 'P' : portal === 'Doctor' ? 'D' : portal === 'Staff' ? 'S' : portal === 'Manager' ? 'M' : 'O'}</span>
        <select value={portal} onChange={e=>choosePortal(e.target.value)} aria-label="Choose portal" disabled={!!accessToken}>
          {Object.keys(portalInfo).map(p=><option key={p}>{p}</option>)}
        </select><ChevronDown size={15}/>
      </div>
      <div className="portal-label nav-label">MENU</div>
      <nav>{portalInfo[portal].items.map((item,i)=><button key={item} className={`nav-item ${page===item?'active':''}`} onClick={()=>{setPage(item);setMobileOpen(false);setNotice('')}}>
        {i===0?<LayoutDashboard/>:item.toLowerCase().includes('doctor')?<Stethoscope/>:item.toLowerCase().includes('appointment')||item.toLowerCase().includes('booking')?<CalendarDays/>:item.toLowerCase().includes('record')||item.toLowerCase().includes('prescription')?<FileHeart/>:item.toLowerCase().includes('payment')||item.toLowerCase().includes('earning')||item.toLowerCase().includes('commission')?<Wallet/>:item.toLowerCase().includes('staff')||item.toLowerCase().includes('user')||item.toLowerCase().includes('patient')?<Users/>:item.toLowerCase().includes('task')||item.toLowerCase().includes('attendance')?<ClipboardList/>:item.toLowerCase().includes('setting')?<Settings/>:<Activity/>}
        <span>{item}</span>
      </button>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><ShieldCheck/></div><b>Your care matters</b><p>Keep your health information private and in your control.</p></div><button className="nav-item" onClick={signOut}><LogOut/><span>Sign out</span></button></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><button className="mobile-menu" onClick={()=>setMobileOpen(true)}><Menu/></button><div className="crumb">Workspace <span>/</span> <b>{page}</b></div><div className="top-actions"><button className="language" onClick={()=>setLanguage(language==='EN'?'বাংলা':'EN')}><Languages size={17}/>{language}</button><div style={{position:'relative'}}><button className="icon-button" onClick={toggleNotifications} aria-label="Notifications" aria-expanded={notificationOpen}><Bell/>{unreadNotificationCount>0&&<i/>}{unreadNotificationCount>0&&<span style={{position:'absolute',top:-7,right:-7,minWidth:18,height:18,padding:'0 4px',borderRadius:12,background:'#d9485f',color:'#fff',fontSize:10,fontWeight:800,display:'grid',placeItems:'center'}}>{unreadNotificationCount>99?'99+':unreadNotificationCount}</span>}</button>{notificationOpen&&<div style={{position:'absolute',right:0,top:46,width:'min(360px, calc(100vw - 32px))',maxHeight:420,overflowY:'auto',zIndex:1000,background:'#fff',border:'1px solid #e2e8f0',borderRadius:14,boxShadow:'0 14px 38px rgba(15,23,42,.16)',padding:12,color:'#172b3a'}}><div style={{display:'flex',justifyContent:'space-between',padding:'4px 4px 10px',borderBottom:'1px solid #edf1f5'}}><b>Notifications</b><span style={{fontSize:12,color:'#64748b'}}>{unreadNotificationCount} unread</span></div>{notifications.length===0?<p style={{padding:14,margin:0,color:'#64748b',fontSize:13}}>No notifications yet.</p>:notifications.map(item=><button key={item.id} onClick={()=>markNotificationRead(item)} style={{display:'block',width:'100%',textAlign:'left',padding:'12px 8px',border:0,borderBottom:'1px solid #f0f3f6',background:item.read_at?'#fff':'#f0f8f6',cursor:'pointer',color:'#172b3a',borderRadius:8}}><span style={{display:'flex',gap:7}}><b style={{fontSize:13,flex:1}}>{item.title}</b>{!item.read_at&&<span style={{width:7,height:7,borderRadius:8,background:'#0b8b78'}}/>}</span><span style={{display:'block',fontSize:12,color:'#526273',marginTop:4}}>{item.body}</span><span style={{display:'block',fontSize:10,color:'#8491a0',marginTop:5}}>{item.created_at?new Date(item.created_at).toLocaleString():''}</span></button>)}</div>}</div><div className="profile"><div className="profile-avatar">{portal[0]}</div><div><b>{currentUser?.name || (portal==='Owner Admin'?'Platform Owner':portal+' account')}</b><small>{demoMode?'Demo preview · read only':portal+' portal'}</small></div><ChevronDown size={15}/></div></div></header>
      <div className="content">
        <section className="welcome-row"><div><div className="eyebrow">DOCBHARAT HEALTH PLATFORM</div><h1>{page==='Overview'?(isBn?'স্বাগতম, আপনার স্বাস্থ্যসেবায়':'Good day, '+(currentUser?.name || (portal==='Owner Admin'?'there':portal))) : page}</h1><p>{portalInfo[portal].subtitle}</p></div><button className="primary-btn" onClick={()=>{setPage(portal==='Patient'?'Find a doctor':portal==='Doctor'?'Chamber & availability':portal==='Manager'?'Doctor registration approvals':portal==='Staff'?'Appointment records':'Users & roles');}}><Plus size={17}/>{portal==='Patient'?'Find a doctor':portal==='Doctor'?'Manage availability':portal==='Manager'?'Review doctor applications':portal==='Staff'?'Appointment records':'Manage users & roles'}</button></section>
        {notice&&<div className="notice"><CheckCircle2 size={18}/>{notice}<button onClick={()=>setNotice('')}><X size={15}/></button></div>}
        {page==='Find a doctor'?<>
          <section className="hero"><div className="hero-copy"><span className="hero-tag"><HeartPulse size={14}/> HEALTHCARE, MADE EASIER</span><h2>Better health starts<br/>with the right doctor.</h2><p>Find trusted specialists, book appointments and get care from wherever you are.</p><div className="searchbar"><Search size={19}/><input value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>e.key==='Enter'&&setSearch(query)} placeholder="Search doctor, speciality or clinic"/><button onClick={()=>setSearch(query)}>Search</button></div><div className="hero-points"><span><CheckCircle2/> Verified doctors</span><span><CheckCircle2/> Easy appointments</span><span><CheckCircle2/> Online consultations</span></div></div><div className="hero-art"><div className="art-circle"><div className="doctor-illustration"><Stethoscope size={62}/><span>+</span></div></div><div className="float-card top"><ShieldCheck/><div><b>Verified care</b><small>Trusted professionals</small></div></div><div className="float-card bottom"><Video/><div><b>Online consultation</b><small>Care from home</small></div></div></div></section>
          <section className="stats-grid"><Stat icon={<CalendarDays/>} label="Upcoming appointments" value="—" note="Your live appointments"/><Stat icon={<FileHeart/>} label="Medical records" value="—" note="Your uploaded records"/><Stat icon={<HeartPulse/>} label="Health profile" value="—" note="Update your health profile"/></section>
          <section className="section-head"><div><h2>Find your specialist</h2><p>Connect with experienced and verified doctors</p></div><button className="text-btn" onClick={()=>{setPage('Find a doctor');setSearch('')}}>View all doctors <ArrowRight size={16}/></button></section>
          <div className="doctor-grid">{filtered.map(d=><DoctorCard key={d.id} doctor={d} onBook={()=>{setPage('Book an appointment');}}/>)}{filtered.length===0&&<div className="public-empty-results"><b>No verified doctors are available yet.</b><span>Doctor listings will appear after real registration and Manager approval.</span></div>}</div>
        </>:<RoleDashboard portal={portal} page={page} onAction={action} onNavigate={setPage} accessToken={accessToken} demoMode={demoMode}/>}
        <footer><span>© 2026 DocBharat</span><span><ShieldCheck size={14}/> Your health information deserves privacy</span><span>Help · Privacy · Terms</span></footer>
      </div>
    </main>

  </div>;
}

function Stat({icon,label,value,note}){return <div className="stat-card"><div className="stat-icon">{icon}</div><div className="stat-text"><small>{label}</small><b>{value}</b><span>{note}</span></div></div>}
function DoctorCard({doctor,onBook}){return <article className="doctor-card"><div className="doctor-top"><div className={`doc-avatar ${doctor.color}`}>{doctor.initials}</div><span className="verified"><ShieldCheck size={13}/> Verified doctor</span></div><h3>{doctor.name}</h3><p className="specialty">{doctor.specialty}</p><div className="doctor-meta"><span><Building2/>{doctor.hospital}</span><span><Clock3/>{doctor.exp}</span></div><div className="doctor-bottom"><div><span className="rating"><ShieldCheck size={14}/> Verified</span><b>{doctor.fee}</b><small> / consultation</small></div><button onClick={onBook}>Book now <ArrowRight size={15}/></button></div></article>}
export default App;
