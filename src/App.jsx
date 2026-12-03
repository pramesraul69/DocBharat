import React, { useMemo, useState } from 'react';
import {
  Activity, ArrowRight, Bell, CalendarDays, CheckCircle2, ChevronDown,
  Clock3, CreditCard, FileHeart, HeartPulse, Languages, LayoutDashboard,
  LogOut, Menu, Search, ShieldCheck, Stethoscope, Users, Video, Wallet,
  Star, ClipboardList, UserRound, Building2, Settings, Plus, X
} from 'lucide-react';

const doctors = [
  { name: 'Dr. Ananya Sen', specialty: 'Cardiologist', hospital: 'City Heart Centre', fee: '₹800', rating: '4.9', initials: 'AS', color: 'lavender', exp: '12 years experience' },
  { name: 'Dr. Rahul Mehta', specialty: 'Dermatologist', hospital: 'SkinCare Clinic', fee: '₹600', rating: '4.8', initials: 'RM', color: 'mint', exp: '9 years experience' },
  { name: 'Dr. Farah Khan', specialty: 'Paediatrician', hospital: 'Little Steps Hospital', fee: '₹500', rating: '4.9', initials: 'FK', color: 'peach', exp: '11 years experience' },
  { name: 'Dr. Arjun Das', specialty: 'Neurologist', hospital: 'NeuroLife Institute', fee: '₹1,000', rating: '4.7', initials: 'AD', color: 'blue', exp: '15 years experience' }
];

const portalInfo = {
  Patient: { subtitle: 'Your health, all in one place', items: ['Overview', 'Find a doctor', 'My appointments', 'Medical records', 'Prescriptions', 'Payments'] },
  Doctor: { subtitle: 'Care for patients, manage your practice', items: ['Overview', 'Appointments', 'My patients', 'Prescriptions', 'Availability', 'Earnings'] },
  Manager: { subtitle: 'Coordinate your assigned department', items: ['Overview', 'Doctor approvals', 'Appointments', 'Staff tasks', 'Reports'] },
  Staff: { subtitle: 'Your assigned work and daily tasks', items: ['Overview', 'My tasks', 'Attendance', 'Leave requests', 'Messages'] },
  'Owner Admin': { subtitle: 'Complete platform operations and oversight', items: ['Overview', 'Users & roles', 'Doctor verification', 'Bookings', 'Payments & commission', 'Staff management', 'Reports & audit logs', 'Settings'] }
};

function App() {
  const [language, setLanguage] = useState('EN');
  const [portal, setPortal] = useState('Patient');
  const [page, setPage] = useState('Overview');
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
  const [showLogin, setShowLogin] = useState(true);
  const [loginRole, setLoginRole] = useState('Patient');
  const [loginContact, setLoginContact] = useState('');
  const [loginMethod, setLoginMethod] = useState('SMS');
  const [otp, setOtp] = useState('');
  const [challengeId, setChallengeId] = useState('');
  const [otpBusy, setOtpBusy] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const apiBase = 'https://docbharat-api-production.up.railway.app';
  const requestOtp = async () => {
    setNotice(''); setOtpVerified(false); setOtp(''); setChallengeId('');
    let contact = loginContact.trim();
    if (loginMethod === 'SMS') { contact = contact.replace(/[\\s()-]/g, ''); if (/^[6-9]\\d{9}$/.test(contact)) contact = '+91' + contact; }
    if (!contact) { setNotice('Please enter your ' + (loginMethod === 'SMS' ? 'mobile number.' : 'email address.')); return; }
    setOtpBusy(true);
    try {
      const res = await fetch(apiBase + '/auth/otp/request', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({channel:loginMethod, contact}) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'OTP could not be sent.');
      setLoginContact(contact); setChallengeId(data.challengeId); setNotice('OTP sent. Please check your ' + (loginMethod === 'SMS' ? 'mobile SMS.' : 'email.'));
    } catch (e) { setNotice(e.message === 'sms_provider_not_configured' ? 'SMS service settings are incomplete. Please contact support.' : e.message === 'email_provider_not_configured' ? 'Email OTP is not configured yet. Please choose SMS.' : e.message === 'please_wait_before_resending' ? 'Please wait 60 seconds before requesting another OTP.' : e.message === 'sms_delivery_failed' ? '2Factor could not send the SMS. Check API access, DLT template and account credits.' : 'OTP request failed. Please check the number and try again.'); }
    finally { setOtpBusy(false); }
  };
  const verifyOtp = async () => {
    if (!challengeId || !/^[0-9]{6}$/.test(otp)) { setNotice('Enter the 6-digit OTP.'); return; }
    setOtpBusy(true); setNotice('');
    try {
      const res = await fetch(apiBase + '/auth/otp/verify', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({challengeId, otp}) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Verification failed.');
      setOtpVerified(true); setNotice('OTP verified successfully. Secure account sign-in is not activated yet.');
    } catch (e) { setNotice(e.message === 'incorrect_code' ? 'OTP is incorrect. Please check and try again.' : e.message === 'code_expired_or_invalid' ? 'OTP expired. Request a new code.' : 'OTP verification failed. Please try again.'); }
    finally { setOtpBusy(false); }
  };

  if (showLogin) return <div style={{minHeight:'100vh',background:'linear-gradient(135deg,#eaf7f5 0%,#f4f8ff 55%,#eef3ff 100%)',display:'grid',placeItems:'center',padding:24,fontFamily:'inherit'}}>
    <div style={{width:'min(100%,460px)',background:'#fff',borderRadius:24,padding:'34px 30px',boxShadow:'0 22px 70px rgba(25,70,90,.12)',border:'1px solid #e5efef'}}>
      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:28}}>
        <div style={{width:48,height:48,borderRadius:15,background:'#e2f6f0',color:'#119b79',display:'grid',placeItems:'center'}}><HeartPulse size={27}/></div>
        <div><div style={{fontSize:25,fontWeight:800,color:'#163b4a'}}>DocBharat</div><div style={{fontSize:10,letterSpacing:2,color:'#6c8b91',fontWeight:700}}>CARE CONNECTED</div></div>
      </div>
      <div style={{fontSize:12,fontWeight:800,letterSpacing:1.5,color:'#159b7b'}}>WELCOME TO DOCBHARAT</div>
      <h1 style={{fontSize:29,lineHeight:1.2,color:'#173b49',margin:'10px 0 8px'}}>Sign in to your account</h1>
      <p style={{color:'#71858d',fontSize:14,margin:'0 0 24px'}}>Choose your portal and enter your mobile number or email.</p>
      <label style={{display:'block',fontSize:13,fontWeight:700,color:'#38545d',marginBottom:9}}>Select portal</label>
      <div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:8,marginBottom:20}}>
        {Object.keys(portalInfo).map(role=><button key={role} type="button" onClick={()=>setLoginRole(role)} style={{padding:'12px 10px',borderRadius:11,border:loginRole===role?'2px solid #159b7b':'1px solid #dce8e8',background:loginRole===role?'#eaf8f3':'#fff',color:loginRole===role?'#087b62':'#526b73',fontWeight:700,cursor:'pointer'}}>{role}</button>)}
      </div>
      <label style={{display:'block',fontSize:13,fontWeight:700,color:'#38545d',marginBottom:9}}>Choose OTP delivery</label>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginBottom:16}}>
        {['SMS','Email'].map(method=><button key={method} type="button" onClick={()=>{setLoginMethod(method);setLoginContact('');setOtp('');setChallengeId('');setOtpVerified(false);setNotice('');}} style={{height:43,borderRadius:10,border:loginMethod===method?'2px solid #159b7b':'1px solid #dce8e8',background:loginMethod===method?'#eaf8f3':'#fff',color:loginMethod===method?'#087b62':'#526b73',fontWeight:700,cursor:'pointer'}}>{method==='SMS'?'SMS OTP':'Email OTP'}</button>)}
      </div>
      <label htmlFor="login-contact" style={{display:'block',fontSize:13,fontWeight:700,color:'#38545d',marginBottom:9}}>{loginMethod==='SMS'?'Mobile number':'Email address'}</label>
      <input id="login-contact" type={loginMethod==='SMS'?'tel':'email'} inputMode={loginMethod==='SMS'?'tel':'email'} autoComplete={loginMethod==='SMS'?'tel':'email'} value={loginContact} onChange={e=>setLoginContact(e.target.value)} placeholder={loginMethod==='SMS'?'Enter your mobile number':'Enter your email address'} style={{boxSizing:'border-box',width:'100%',height:50,border:'1px solid #d9e5e7',borderRadius:11,padding:'0 14px',fontSize:16,outlineColor:'#159b7b',marginBottom:15}}/>
      {!challengeId ? <button type="button" disabled={otpBusy} onClick={requestOtp} style={{width:'100%',height:50,border:0,borderRadius:11,background:otpBusy?'#91cbb9':'#159b7b',color:'#fff',fontSize:15,fontWeight:800,cursor:otpBusy?'wait':'pointer'}}>{otpBusy?'Please wait…':'Send OTP'} <ArrowRight size={17} style={{verticalAlign:'middle',marginLeft:6}}/></button> : <><label htmlFor="login-otp" style={{display:'block',fontSize:13,fontWeight:700,color:'#38545d',margin:'16px 0 9px'}}>Enter 6-digit OTP</label><input id="login-otp" type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp} onChange={e=>setOtp(e.target.value.replace(/\\D/g,'').slice(0,6))} placeholder="Enter OTP" style={{boxSizing:'border-box',width:'100%',height:50,border:'1px solid #d9e5e7',borderRadius:11,padding:'0 14px',fontSize:20,letterSpacing:6,outlineColor:'#159b7b',marginBottom:12}}/><button type="button" disabled={otpBusy || otpVerified} onClick={verifyOtp} style={{width:'100%',height:50,border:0,borderRadius:11,background:otpBusy?'#91cbb9':'#159b7b',color:'#fff',fontSize:15,fontWeight:800,cursor:otpBusy?'wait':'pointer'}}>{otpBusy?'Verifying…':otpVerified?'Verified':'Verify OTP'}</button><button type="button" disabled={otpBusy} onClick={requestOtp} style={{width:'100%',height:38,border:0,background:'transparent',color:'#087b62',fontWeight:700,cursor:'pointer',marginTop:6}}>Resend OTP</button></>}
      <button type="button" onClick={()=>{setPortal(loginRole);setPage('Overview');setShowLogin(false);}} style={{width:'100%',height:48,border:'1px solid #d9e5e7',borderRadius:11,background:'#fff',color:'#315b66',fontSize:14,fontWeight:700,cursor:'pointer',marginTop:10}}>Explore demo portal</button>
      <div style={{marginTop:20,padding:'12px 13px',borderRadius:10,background:'#fff8e9',color:'#80612c',fontSize:12,lineHeight:1.5}}>OTP delivery and code verification are connected for testing. Secure account sessions and role-based sign-in are not yet enabled; do not use real patient data in this preview.</div>
      {notice&&<p role="status" style={{color:'#b15b27',fontSize:13,marginBottom:0}}>{notice}</p>}
      <div style={{textAlign:'center',fontSize:11,color:'#91a2a6',marginTop:22}}>© 2026 DocBharat · Your health, your privacy</div>
    </div>
  </div>;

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
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><ShieldCheck/></div><b>Your care matters</b><p>Keep your health information private and in your control.</p></div><button className="nav-item" onClick={()=>action('Demo sign-out is not connected yet.')}><LogOut/><span>Sign out</span></button></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><button className="mobile-menu" onClick={()=>setMobileOpen(true)}><Menu/></button><div className="crumb">Workspace <span>/</span> <b>{page}</b></div><div className="top-actions"><button className="language" onClick={()=>setLanguage(language==='EN'?'বাংলা':'EN')}><Languages size={17}/>{language}</button><button className="icon-button" onClick={()=>action('You are all caught up.')}><Bell/><i/></button><div className="profile"><div className="profile-avatar">{portal[0]}</div><div><b>{portal==='Owner Admin'?'Platform Owner':portal==='Patient'?'Priya Sharma':portal==='Doctor'?'Doctor Account':portal}</b><small>{portal} portal</small></div><ChevronDown size={15}/></div></div></header>
      <div className="content">
        <section className="welcome-row"><div><div className="eyebrow">DOCBHARAT HEALTH PLATFORM</div><h1>{page==='Overview'?(isBn?'স্বাগতম, আপনার স্বাস্থ্যসেবায়':'Good day, '+(portal==='Patient'?'Priya':portal==='Owner Admin'?'there':portal)) : page}</h1><p>{portalInfo[portal].subtitle}</p></div><button className="primary-btn" onClick={()=>{setPage(portal==='Patient'?'Find a doctor':portal==='Doctor'?'Appointments':'Overview');action('This is a demo interface. Connect backend services to enable live actions.')}}><Plus size={17}/>{portal==='Patient'?'Book an appointment':portal==='Doctor'?'View schedule':'Quick action'}</button></section>
        {notice&&<div className="notice"><CheckCircle2 size={18}/>{notice}<button onClick={()=>setNotice('')}><X size={15}/></button></div>}
        {page==='Find a doctor'||page==='Overview'&&portal==='Patient'?<>
          <section className="hero"><div className="hero-copy"><span className="hero-tag"><HeartPulse size={14}/> HEALTHCARE, MADE EASIER</span><h2>Better health starts<br/>with the right doctor.</h2><p>Find trusted specialists, book appointments and get care from wherever you are.</p><div className="searchbar"><Search size={19}/><input value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>e.key==='Enter'&&setSearch(query)} placeholder="Search doctor, speciality or clinic"/><button onClick={()=>setSearch(query)}>Search</button></div><div className="hero-points"><span><CheckCircle2/> Verified doctors</span><span><CheckCircle2/> Easy appointments</span><span><CheckCircle2/> Online consultations</span></div></div><div className="hero-art"><div className="art-circle"><div className="doctor-illustration"><Stethoscope size={62}/><span>+</span></div></div><div className="float-card top"><ShieldCheck/><div><b>Verified care</b><small>Trusted professionals</small></div></div><div className="float-card bottom"><Video/><div><b>Online consultation</b><small>Care from home</small></div></div></div></section>
          <section className="stats-grid"><Stat icon={<CalendarDays/>} label="Upcoming appointments" value="2" note="Next: Tomorrow, 10:30 AM"/><Stat icon={<FileHeart/>} label="Medical records" value="8" note="Your health history"/><Stat icon={<HeartPulse/>} label="Health profile" value="Complete" note="Profile is up to date"/></section>
          <section className="section-head"><div><h2>Find your specialist</h2><p>Connect with experienced and verified doctors</p></div><button className="text-btn" onClick={()=>{setPage('Find a doctor');setSearch('')}}>View all doctors <ArrowRight size={16}/></button></section>
          <div className="doctor-grid">{filtered.map(d=><DoctorCard key={d.name} doctor={d} onBook={()=>{setSelectedDoctor(d);setShowBooking(true);setBooked(false)}}/>)}</div>
        </>:<DashboardContent portal={portal} page={page} onAction={action}/>}
        <footer><span>© 2026 DocBharat</span><span><ShieldCheck size={14}/> Your health information deserves privacy</span><span>Help · Privacy · Terms</span></footer>
      </div>
    </main>
    {showBooking&&<div className="modal-backdrop" onClick={()=>setShowBooking(false)}><div className="modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setShowBooking(false)}><X/></button>{booked?<><div className="success-mark"><CheckCircle2/></div><h2>Request received</h2><p>Your demo appointment request has been recorded on this screen only. No real booking or payment was made.</p><button className="primary-btn full" onClick={()=>setShowBooking(false)}>Done</button></>:<><div className="eyebrow">APPOINTMENT REQUEST</div><h2>Book a consultation</h2><div className="selected-doc"><div className={`doc-avatar ${selectedDoctor?.color}`}>{selectedDoctor?.initials}</div><div><b>{selectedDoctor?.name}</b><small>{selectedDoctor?.specialty} · {selectedDoctor?.fee}</small></div></div><label>Appointment type</label><select className="field"><option>In-clinic visit</option><option>Video consultation (demo)</option></select><label>Preferred date</label><input className="field" type="date"/><label>Preferred time</label><select className="field"><option>10:30 AM</option><option>12:00 PM</option><option>4:30 PM</option></select><button className="primary-btn full" onClick={()=>setBooked(true)}>Submit demo request <ArrowRight size={17}/></button><p className="modal-footnote">Demo only — live booking and payments are not connected.</p></>}</div></div>}
  </div>;
}

function Stat({icon,label,value,note}){return <div className="stat-card"><div className="stat-icon">{icon}</div><div className="stat-text"><small>{label}</small><b>{value}</b><span>{note}</span></div></div>}
function DoctorCard({doctor,onBook}){return <article className="doctor-card"><div className="doctor-top"><div className={`doc-avatar ${doctor.color}`}>{doctor.initials}</div><span className="verified"><ShieldCheck size={13}/> Verified</span></div><h3>{doctor.name}</h3><p className="specialty">{doctor.specialty}</p><div className="doctor-meta"><span><Building2/>{doctor.hospital}</span><span><Clock3/>{doctor.exp}</span></div><div className="doctor-bottom"><div><span className="rating"><Star size={14} fill="currentColor"/>{doctor.rating}</span><b>{doctor.fee}</b><small> / consultation</small></div><button onClick={onBook}>Book now <ArrowRight size={15}/></button></div></article>}
function DashboardContent({portal,page,onAction}){
 const cards = portal==='Owner Admin'?[['Total patients','12,840','+8.2% this month'],['Verified doctors','486','18 pending review'],['Appointments','2,416','This month'],['Platform commission','₹4.8L','Demo summary']]:portal==='Doctor'?[['Today’s appointments','8','3 completed'],['Total patients','1,284','Across your practice'],['Pending prescriptions','3','Needs attention'],['Monthly earnings','₹84,500','Demo summary']]:portal==='Manager'?[['Doctors to review','12','Awaiting verification'],['Today’s bookings','148','Across assigned units'],['Open staff tasks','9','3 due today'],['Department report','Ready','Demo summary']]:portal==='Staff'?[['Assigned tasks','6','2 due today'],['Attendance','Present','Today'],['Leave balance','8 days','Available'],['Messages','3','Unread']]:[['Upcoming appointments','2','Next: Tomorrow'],['Medical records','8','Secure health history'],['Prescriptions','3','Available to view'],['Payments','₹1,900','Demo summary']];
 return <><section className="stats-grid dashboard-stats">{cards.map((c,i)=><Stat key={c[0]} icon={[<Activity/>,<Users/>,<CalendarDays/>,<Wallet/>][i]} label={c[0]} value={c[1]} note={c[2]}/>)}</section><section className="panel-grid"><div className="panel"><div className="panel-head"><div><h2>{page==='Overview'?'Recent activity':page}</h2><p>Workspace updates and items that may need your attention</p></div><button className="text-btn" onClick={()=>onAction('Showing the latest demo activity.')}>View all <ArrowRight size={15}/></button></div>{[['Appointment confirmed','A consultation has been scheduled','Today · 9:42 AM'],['Profile information updated','Account details were updated','Yesterday · 4:15 PM'],['Health record added','A new document was added to records','Yesterday · 11:20 AM']].map((x,i)=><div className="activity-row" key={x[0]}><div className="activity-icon">{i===0?<CalendarDays/>:i===1?<UserRound/>:<FileHeart/>}</div><div><b>{x[0]}</b><p>{x[1]}</p></div><small>{x[2]}</small></div>)}</div><div className="panel quick-panel"><h2>Quick actions</h2><p>Common tasks for your workspace</p>{(portal==='Patient'?['Find a doctor','View appointments','Open medical records']:portal==='Doctor'?['Manage availability','Write prescription','View earnings']:portal==='Owner Admin'?['Review doctor applications','Manage commission rules','View audit logs']:portal==='Manager'?['Review doctor applications','Assign staff tasks','Open reports']:['View assigned tasks','Mark attendance','Request leave']).map((x,i)=><button className="quick-action" key={x} onClick={()=>onAction(`${x}: demo screen is ready; backend action is not connected.`)}><span>{i===0?<CalendarDays/>:i===1?<ClipboardList/>:<FileHeart/>}{x}</span><ArrowRight size={16}/></button>)}</div></section><div className="demo-warning"><ShieldCheck/><div><b>Prototype workspace</b><p>This interface demonstrates the planned portals and workflows. Real authentication, WhatsApp OTP, payment settlement, video calls, and protected medical-file storage must be integrated and tested before launch.</p></div></div></>
}
export default App;
