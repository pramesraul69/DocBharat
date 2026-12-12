import React, { useEffect, useMemo, useState } from 'react';
import { doctors, portalInfo } from './config/portals.js';
import RoleDashboard from './features/dashboards/RoleDashboard.jsx';
import DoctorJoining from './features/dashboards/DoctorJoining.jsx';
import PortalWorkspace from './features/dashboards/PortalWorkspace.jsx';
import PublicHome from './features/public/PublicHome.jsx';
import { translate as t, languageOptions } from './i18n.js';
import {
  Activity, ArrowRight, Bell, CalendarDays, CheckCircle2, ChevronDown,
  Clock3, CreditCard, FileHeart, HeartPulse, Languages, LayoutDashboard,
  LogOut, Menu, Search, ShieldCheck, Stethoscope, Users, Video, Wallet,
  Star, ClipboardList, UserRound, Building2, Settings, Plus, X
} from 'lucide-react';

function App() {
  const [language, setLanguage] = useState(() => { try { const saved = localStorage.getItem('docbharat_language'); return languageOptions.some(option => option.value === saved) ? saved : 'English'; } catch { return 'English'; } });
  const changeLanguage = (value) => { const next = languageOptions.some(option => option.value === value) ? value : 'English'; setLanguage(next); try { localStorage.setItem('docbharat_language', next); } catch {} document.documentElement.lang = next === 'বাংলা' ? 'bn' : next === 'हिन्दी' ? 'hi' : 'en'; };
  if (typeof document !== 'undefined') document.documentElement.lang = language === 'বাংলা' ? 'bn' : language === 'हिन्दी' ? 'hi' : 'en';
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
  const staffRole = session?.user?.role || 'STAFF';
  const staffDepartment = session?.user?.staff_department || null;
  const staffDepartmentPages = { customer_support: 'Patient support', doctor_support: 'Doctor support', engineering: 'Engineering queue', operations: 'Operations queue', finance: 'Finance & payments' };
  const navItems = [...new Set(portal === 'Staff' ? (staffRole === 'OWNER' ? ['Overview','Doctor joining requests','Doctor verification','Doctor management','Organization structure','Manager management','Staff management','Task management','Leave requests','Notice board','Users & roles','All bookings','Reports & audit logs','Attendance','Support & issues'] : staffRole === 'MANAGER' ? ['Overview','Doctor joining requests','Doctor management','Staff management','Task management','Leave requests','Notice board','Regional operations','District network','Users & roles','Support & issues','Attendance'] : ['Overview',...(staffDepartmentPages[staffDepartment]?[staffDepartmentPages[staffDepartment]]:[]),'Patient complaints','Doctor support','My tasks','Attendance','Leave requests','Notice board','My profile']) : portal === 'Patient' ? [...portalInfo[portal].items, 'Join as a Doctor'] : portalInfo[portal].items)];
  const [page, setPage] = useState(() => session ? 'Overview' : 'Home');
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [notifications,setNotifications] = useState([]);
  const [unreadNotifications,setUnreadNotifications] = useState(0);
  const [showNotifications,setShowNotifications] = useState(false);
  const [showGlobalSearch,setShowGlobalSearch] = useState(false);
  const [globalSearchQuery,setGlobalSearchQuery] = useState('');
  const [notificationError,setNotificationError] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [showBooking, setShowBooking] = useState(false);
  const [booked, setBooked] = useState(false);
  const isBn = language === 'বাংলা';
  const filtered = useMemo(() => doctors.filter(d => `${d.name} ${d.specialty} ${d.hospital}`.toLowerCase().includes(search.toLowerCase())), [search]);
  const globalSearchItems = useMemo(() => [...new Set(['Overview',...navItems].map(item=>item==='Join as a Doctor'?'Doctor application portal':item))].map(label=>({label,searchText:label+' '+(portalInfo[portal]?.subtitle||'')})).filter(item=>!globalSearchQuery.trim()||item.searchText.toLowerCase().includes(globalSearchQuery.trim().toLowerCase())),[navItems,portal,globalSearchQuery]);

  const choosePortal = (p) => { setPortal(p); setPage('Overview'); setMobileOpen(false); setNotice(''); };
  const action = (msg) => { setNotice(msg); window.setTimeout(() => setNotice(''), 3500); };
  const [staffInviteName,setStaffInviteName]=useState('');
  const [staffInvitePhone,setStaffInvitePhone]=useState('');
  const [staffInviteRole,setStaffInviteRole]=useState('STAFF');
  const [staffInviteDepartment,setStaffInviteDepartment]=useState('customer_support');
  const [staffInviteJobTitle,setStaffInviteJobTitle]=useState('');
  const [staffInviteLocation,setStaffInviteLocation]=useState('');
  const [staffInviteEmploymentType,setStaffInviteEmploymentType]=useState('full_time');
  const [staffInviteStartDate,setStaffInviteStartDate]=useState('');
  const [staffInviteNotice,setStaffInviteNotice]=useState('');
  const [staffInviteBusy,setStaffInviteBusy]=useState(false);
  const [staffRoleChallenge,setStaffRoleChallenge]=useState('');
  const [staffRoleOtp,setStaffRoleOtp]=useState('');
  const [showLogin, setShowLogin] = useState(false);
  const [authPortal, setAuthPortal] = useState('Patient');
  const [pendingDoctorJoin, setPendingDoctorJoin] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showEditProfile,setShowEditProfile]=useState(false);
  const [profileName,setProfileName]=useState(session?.user?.name||'');
  const [profileEmail,setProfileEmail]=useState(session?.user?.email||'');
  const [profileSaving,setProfileSaving]=useState(false);
  const [authMode, setAuthMode] = useState('signup');
  const [signupName, setSignupName] = useState('');
  const [loginContact, setLoginContact] = useState('');
  const [otp, setOtp] = useState('');
  const [challengeId, setChallengeId] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpBusy, setOtpBusy] = useState(false);
  const apiBase = 'https://docbharat-api-production.up.railway.app';
  const loadNotifications = async () => {
    if (!session?.accessToken) { setNotifications([]); setUnreadNotifications(0); return; }
    try {
      const res = await fetch(apiBase + '/notifications', { headers: { Authorization: 'Bearer ' + session.accessToken } });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'notifications_load_failed');
      setNotifications(data.notifications || []);
      setUnreadNotifications(Number(data.unreadCount || 0));
      setNotificationError('');
    } catch (e) { setNotificationError('Notifications could not be loaded. Please try again.'); }
  };
  const markNotificationRead = async (id) => {
    try {
      const res = await fetch(apiBase + '/notifications/' + encodeURIComponent(id) + '/read', { method: 'PATCH', headers: { Authorization: 'Bearer ' + session.accessToken } });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'notification_update_failed');
      setNotifications(old => old.map(item => item.id === id ? { ...item, read_at: item.read_at || new Date().toISOString() } : item));
      setUnreadNotifications(old => Math.max(0, old - (notifications.find(item => item.id === id && !item.read_at) ? 1 : 0)));
    } catch (e) { setNotificationError('Notification could not be marked as read.'); }
  };
  const markAllNotificationsRead = async () => {
    try {
      const res = await fetch(apiBase + '/notifications/read-all', { method: 'POST', headers: { Authorization: 'Bearer ' + session.accessToken } });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'notifications_update_failed');
      const now = new Date().toISOString();
      setNotifications(old => old.map(item => ({ ...item, read_at: item.read_at || now })));
      setUnreadNotifications(0);
      setNotificationError('');
    } catch (e) { setNotificationError('Notifications could not be marked as read.'); }
  };
  useEffect(() => { loadNotifications(); }, [session?.accessToken]);

  const requestOtp = async () => {
    setNotice(''); setOtp(''); setChallengeId(''); setOtpSent(false);
    let contact = loginContact.replace(/[\s()-]/g, '');
    if (/^[6-9]\d{9}$/.test(contact)) contact = '+91' + contact;
    if (!/^\+91[6-9]\d{9}$/.test(contact)) {
      setNotice('Enter a valid 10-digit Indian WhatsApp number. Example: +91 98765 43210');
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
      setNotice(t('A 6-digit OTP has been sent to your WhatsApp.',language));
    } catch (e) {
      // A newly invited Manager/Staff member has a pending invitation, not a login account yet.
      // Switch them to Sign Up so the backend can apply the pending invitation after WhatsApp OTP verification.
      if (e.message === 'account_not_found' && authMode === 'login') {
        setAuthMode('signup');
        setOtp('');
        setChallengeId('');
        setOtpSent(false);
        setNotice(t('No account exists with this number. Please Sign Up first.', language));
        return;
      }
      const messages = {
        whatsapp_provider_not_configured: 'WhatsApp Access Token or Phone Number ID is not configured on the server.',
        otp_service_not_configured: 'The OTP security setting (OTP_HASH_SECRET) is missing on the server.',
        database_error: 'The OTP record could not be saved. Check the Supabase connection and table permissions.',
        whatsapp_delivery_failed: 'WhatsApp rejected OTP delivery. Check the Meta template, token permissions, and phone number.',
        please_wait_before_resending: 'Please wait 60 seconds before requesting another OTP.',
        invalid_contact: 'Enter a valid WhatsApp number.'
      };
      setNotice(t(messages[e.message] || (e.providerCode ? `Meta WhatsApp error ${e.providerCode}${e.providerSubcode ? `/${e.providerSubcode}` : ''}. Check the phone number, approved template, and token permissions.` : `Error code: ${e.message || 'unknown_error'}. Use this code to investigate the server issue.`),language));
    } finally { setOtpBusy(false); }
  };

  const verifyOtp = async () => {
    if (authMode === 'signup' && signupName.trim().length < 2) { setNotice(t('Enter your full name (at least 2 characters).',language)); return; }
    if (!challengeId || !/^[0-9]{6}$/.test(otp)) {
      setNotice(t('Enter the 6-digit OTP received on WhatsApp.',language));
      return;
    }
    setOtpBusy(true); setNotice('');
    try {
      const res = await fetch(apiBase + '/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challengeId, otp, mode: authMode, ...(authMode === 'signup' ? { name: signupName.trim() } : {}) })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'verification_failed');
      if (authMode === 'signup' && data.accountCreated) {
        setAuthMode('login');
        setOtpSent(false);
        setOtp('');
        setChallengeId('');
        setSignupName('');
        setNotice(t('Account created successfully. Please Login with your WhatsApp number.',language));
        return;
      }
      if (!data.accessToken || !data.user) throw new Error('invalid_session_response');
      // Re-read the authenticated account from the API after creating the session.
      // This avoids routing from a stale role snapshot returned by OTP verification,
      // especially immediately after an approved Doctor account is activated.
      let authenticatedUser = data.user;
      try {
        const meRes = await fetch(apiBase + '/me', { headers: { Authorization: 'Bearer ' + data.accessToken } });
        if (meRes.ok) {
          const meData = await meRes.json();
          if (meData?.user?.id === data.user.id && meData.user.role) authenticatedUser = { ...data.user, ...meData.user };
        }
      } catch { /* Keep the verified OTP response if the role refresh is temporarily unavailable. */ }
      // The authenticated server role remains the authority; never grant a portal
      // based only on the portal selected on the login screen.
      const accountRole = String(authenticatedUser.role || '').trim().toUpperCase();
      // Route only from the authenticated server role. The portal button is a
      // navigation hint, not an authorization constraint; this prevents a valid
      // approved Doctor account being blocked by stale/wrong portal selection.
      if (!['PATIENT','DOCTOR','STAFF','MANAGER','OWNER'].includes(accountRole)) throw new Error('account_role_invalid');
      const normalisedUser = { ...authenticatedUser, role: accountRole };
      const nextSession = { accessToken: data.accessToken, expiresAt: data.expiresAt, user: normalisedUser };
      sessionStorage.setItem('docbharat_session', JSON.stringify(nextSession));
      setSession(nextSession);
      const actualPortal = roleLabels[accountRole] || 'Patient';
      setPortal(actualPortal);
      setPage(pendingDoctorJoin && actualPortal === 'Patient' ? 'Doctor application portal' : 'Overview');
      setPendingDoctorJoin(false);
      setShowLogin(false);
      setNotice(t('WhatsApp OTP verified. You are securely signed in.',language));
    } catch (e) {
      const messages = {
        incorrect_code: 'Incorrect OTP. Please try again.',
        code_expired_or_invalid: 'The OTP has expired. Request a new one.',
        too_many_attempts: 'Too many incorrect attempts. Request a new OTP.',
        account_not_found: 'No account exists with this number. Please Sign Up first.',
        account_already_exists: 'An account already exists with this number. Please Login.',
        account_role_invalid: 'This account has an invalid portal role. Please contact DocBharat support.',
        name_required: 'Enter your full name (at least 2 characters) to create an account.'
      };
      setNotice(t(messages[e.message] || 'OTP verification failed. Please try again.',language));
    } finally { setOtpBusy(false); }
  };

  if (showLogin) return <div className="auth-page"><div className="auth-layout"><section className="auth-story"><div className="auth-brand"><span><HeartPulse size={28}/></span><div><b>DocBharat</b><small>CARE CONNECTED</small></div></div><div className="auth-kicker">{t("YOUR HEALTHCARE, ONE CONNECTION AWAY",language)}</div><h1>{t("Trusted care begins with a simpler sign-in.",language)}</h1><p className="auth-lead">{t("Create your DocBharat account or sign in securely using your WhatsApp number.",language)}</p><div className="auth-benefits"><div><span><ShieldCheck size={18}/></span><p><b>{t("Secure WhatsApp verification",language)}</b><small>{t("We will verify your identity by sending an OTP to your number.",language)}</small></p></div><div><span><Stethoscope size={18}/></span><p><b>{t("One account, the right portal",language)}</b><small>{t("Your authorised account will open the Patient, Doctor, or Staff portal.",language)}</small></p></div><div><span><HeartPulse size={18}/></span><p><b>{t("Care that stays connected",language)}</b><small>{t("New accounts start as Patient. You can apply to become a Doctor.",language)}</small></p></div></div><div className="auth-footnote">DocBharat · Healthcare access made simpler</div></section>
    <div className="auth-card"><label className="auth-language language-picker"><Languages size={16}/><select aria-label="Choose language" value={language} onChange={e=>changeLanguage(e.target.value)}>{languageOptions.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}</select></label><div className="auth-card-brand"><div className="auth-card-logo"><HeartPulse size={25}/></div><div><b>DocBharat</b><small>CARE CONNECTED</small></div></div>
      <div className="auth-eyebrow">{t("WELCOME TO DOCBHARAT",language)}</div>
      <h1>{authPortal === 'Staff' ? t('Staff Portal Login',language) : authPortal === 'Doctor' ? t('Doctor Portal Login',language) : t(authMode === 'login' ? 'Welcome back' : 'Create your account',language)}</h1>
      <p className="auth-description">{authPortal === 'Staff' ? t('Owner, Manager and authorised Staff can sign in here using WhatsApp OTP.',language) : authPortal === 'Doctor' ? t('Sign in with your approved Doctor account using WhatsApp OTP.',language) : authMode === 'login' ? t('Sign in securely using your WhatsApp number.',language) : t('Enter the details below to create a new Patient account.',language)}</p>
      {authPortal === 'Patient' && <div className="auth-tabs" role="tablist" aria-label="Account access">
        <button type="button" role="tab" aria-selected={authMode === 'login'} className={authMode === 'login' ? 'active' : ''} onClick={()=>{setAuthMode('login');setOtpSent(false);setOtp('');setChallengeId('');setNotice('')}}>{t("Login",language)}</button>
        <button type="button" role="tab" aria-selected={authMode === 'signup'} className={authMode === 'signup' ? 'active' : ''} onClick={()=>{setAuthMode('signup');setOtpSent(false);setOtp('');setChallengeId('');setNotice('')}}>{t("Sign Up",language)}</button>
      </div>}
      {authMode === 'signup' && <label className="auth-field"><span>{t("Your full name",language)}</span><input type="text" autoComplete="name" value={signupName} onChange={e=>setSignupName(e.target.value)} placeholder={t("Example: Rahul Sharma",language)} disabled={otpSent}/></label>}
      <label className="auth-field"><span>{t("WhatsApp mobile number",language)}</span><div className="auth-phone-input"><span className="auth-country">🇮🇳 +91</span><input id="docbharat-whatsapp" type="tel" inputMode="tel" autoComplete="tel-national" value={loginContact} onChange={e=>setLoginContact(e.target.value)} placeholder="98765 43210" disabled={otpSent}/></div></label>
      {otpSent && <label className="auth-field"><span>{t("6-digit OTP",language)}</span><input className="auth-otp-input" id="docbharat-otp" type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g,'').slice(0,6))} placeholder="••••••"/></label>}
      <div className="auth-helper"><ShieldCheck size={14}/><span>{t("WhatsApp OTP only · No email or SMS OTP",language)}</span></div>
      {!otpSent ? <button className="auth-submit" type="button" disabled={otpBusy || (authMode === 'signup' && signupName.trim().length < 2)} onClick={requestOtp}>{otpBusy ? t('Sending OTP…',language) : authMode === 'signup' ? t('Create account with OTP',language) : t('Send WhatsApp OTP',language)} <ArrowRight size={17}/></button> : <div className="auth-submit-row"><button className="auth-submit" type="button" disabled={otpBusy} onClick={verifyOtp}>{otpBusy ? t('Verifying…',language) : authMode === 'signup' ? t('Verify & Create Account',language) : t('Verify & Login',language)} <ArrowRight size={17}/></button><button className="auth-resend" type="button" disabled={otpBusy} onClick={requestOtp}>{t("Resend OTP",language)}</button></div>}
      {notice && <p className="auth-message" role="status" aria-live="polite">{notice}</p>}
      <p className="auth-terms">{t("By continuing, you agree to DocBharat's Terms of Service and Privacy Policy. Never share your OTP.",language)}</p>
      <button type="button" className="auth-back" onClick={()=>{setShowLogin(false);setPage('Home');setAuthPortal('Patient');setAuthMode('login');setOtpSent(false);setOtp('');setChallengeId('');setNotice('')}}>{t("← Back to DocBharat home",language)}</button>
    </div>
  </div></div>;

  if (!showLogin && page === 'Home') return <PublicHome language={language} onLanguageChange={changeLanguage} doctors={[]} onPortal={(target='Patient', intent=null) => { setPendingDoctorJoin(intent === 'doctor-join'); const selectedPortal = intent === 'doctor-join' ? 'Patient' : target; setAuthPortal(selectedPortal); setAuthMode(selectedPortal === 'Patient' && intent !== 'doctor-join' ? 'signup' : 'login'); setOtpSent(false); setOtp(''); setChallengeId(''); setShowLogin(true); }} />;

  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
      <div className="brand"><div className="brand-mark"><HeartPulse size={23}/></div><div><b>DocBharat</b><small>CARE CONNECTED</small></div><button className="close-mobile" onClick={()=>setMobileOpen(false)}><X/></button></div>
      <div className="portal-label">{t('Workspace',language).toUpperCase()}</div>
      <div className="portal-switch"><span className="avatar-small">{portal[0]}</span><span className="portal-current">{t(portal,language)} Portal</span><ShieldCheck size={15}/></div>
      <div className="portal-label nav-label">{t('MENU',language)}</div>
      <nav>{navItems.map((item,i)=><button key={item} className={`nav-item ${page===item?'active':''}`} onClick={()=>{setPage(item === 'Join as a Doctor' ? 'Doctor application portal' : item);setMobileOpen(false);setNotice('')}}>
        {i===0?<LayoutDashboard/>:item.toLowerCase().includes('doctor')?<Stethoscope/>:item.toLowerCase().includes('appointment')||item.toLowerCase().includes('booking')?<CalendarDays/>:item.toLowerCase().includes('record')||item.toLowerCase().includes('prescription')?<FileHeart/>:item.toLowerCase().includes('payment')||item.toLowerCase().includes('earning')||item.toLowerCase().includes('commission')?<Wallet/>:item.toLowerCase().includes('staff')||item.toLowerCase().includes('user')||item.toLowerCase().includes('patient')?<Users/>:item.toLowerCase().includes('task')||item.toLowerCase().includes('attendance')?<ClipboardList/>:item.toLowerCase().includes('setting')?<Settings/>:<Activity/>}
        <span>{t(item,language)}</span>
      </button>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><ShieldCheck/></div><b>{t('Your care matters',language)}</b><p>{t('Keep your health information private and in your control.',language)}</p></div></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><button className="mobile-menu" onClick={()=>setMobileOpen(true)}><Menu/></button><div className="crumb">{t('Workspace',language)} <span>/</span> <b>{t(page,language)}</b></div><div className="top-actions"><label className="language-picker"><Languages size={17}/><select aria-label="Choose language" value={language} onChange={e=>changeLanguage(e.target.value)}>{languageOptions.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}</select></label><button type="button" className="secondary-btn" style={{display:"inline-flex",alignItems:"center",gap:7,whiteSpace:"nowrap"}} onClick={()=>{setShowGlobalSearch(true);setGlobalSearchQuery("");}}><Search size={17}/><span>Global Search</span></button><div className="notification-wrap" style={{position:'relative'}}>
        <button className="icon-button" type="button" aria-label="Open notifications" aria-expanded={showNotifications} onClick={()=>{const next=!showNotifications;setShowNotifications(next);if(next)loadNotifications();}}><Bell/>{unreadNotifications>0&&<i/>}{unreadNotifications>0&&<span style={{position:'absolute',top:-5,right:-5,minWidth:17,height:17,padding:'0 4px',borderRadius:10,background:'#d94848',color:'#fff',fontSize:10,lineHeight:'17px',fontWeight:700}}>{unreadNotifications>99?'99+':unreadNotifications}</span>}</button>
        {showNotifications&&<div role="dialog" aria-label="Notifications" style={{position:'absolute',right:0,top:'calc(100% + 12px)',width:Math.min(360,'85vw'),maxHeight:420,overflowY:'auto',background:'#fff',border:'1px solid #e3eceb',borderRadius:14,boxShadow:'0 16px 40px rgba(20,50,60,.16)',zIndex:100,padding:14}}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8,marginBottom:10}}><b>Notifications</b><button type="button" className="secondary-button" disabled={!unreadNotifications} onClick={markAllNotificationsRead}>Mark all read</button></div>
          {notificationError&&<p role="alert" style={{color:'#b42318',fontSize:12}}>{notificationError}</p>}
          {!notifications.length&&!notificationError?<p style={{padding:'18px 4px',color:'#667782',fontSize:13}}>You have no notifications yet.</p>:notifications.map(item=><button type="button" key={item.id} onClick={()=>{if(!item.read_at)markNotificationRead(item.id);}} style={{display:'block',width:'100%',textAlign:'left',border:0,borderTop:'1px solid #edf2f2',background:item.read_at?'#fff':'#f0faf8',padding:'11px 7px',cursor:item.read_at?'default':'pointer',color:'#203641'}}>
            <span style={{display:'flex',justifyContent:'space-between',gap:8,alignItems:'start'}}><b style={{fontSize:13}}>{item.title}</b>{!item.read_at&&<span style={{width:7,height:7,borderRadius:8,background:'#078f86',flex:'0 0 auto',marginTop:5}}/>}</span>
            <span style={{display:'block',fontSize:12,color:'#61737b',marginTop:4,whiteSpace:'normal'}}>{item.body}</span>
            <span style={{display:'block',fontSize:10,color:'#8a999f',marginTop:5}}>{item.created_at?new Date(item.created_at).toLocaleString():''}</span>
          </button>)}
          <button type="button" className="secondary-button" style={{marginTop:10,width:'100%'}} onClick={()=>setShowNotifications(false)}>Close</button>
        </div>}
      </div><div className="profile-menu-wrap"><button className="profile profile-toggle" type="button" aria-label="Open profile menu" aria-expanded={showProfileMenu} onClick={()=>setShowProfileMenu(value=>!value)}><div className="profile-avatar">{(session?.user?.name || portal)[0].toUpperCase()}</div><div><b>{session?.user?.name || portal}</b><small>{t(portal,language)} portal</small></div><ChevronDown size={15}/></button>{showProfileMenu && <div className="profile-dropdown"><div className="profile-dropdown-info"><b>{session?.user?.name || portal}</b><small>{session?.user?.phone || session?.user?.contact || ''}</small><span>{t(portal,language)} portal</span></div><button type="button" className="profile-dropdown-signout" style={{borderBottom:"1px solid #edf2f2",color:"#087f78"}} onClick={()=>{setProfileName(session?.user?.name||"");setProfileEmail(session?.user?.email||"");setShowEditProfile(true);setShowProfileMenu(false);}}><UserRound size={16}/><span>{t("Edit profile",language)}</span></button><button type="button" className="profile-dropdown-signout" onClick={()=>{sessionStorage.removeItem('docbharat_session');setSession(null);setPortal('Patient');setPage('Home');setShowLogin(false);setShowProfileMenu(false);setNotice(t('You have been signed out securely.',language))}}><LogOut size={16}/><span>{t('Sign out',language)}</span></button></div>}</div></div></header>
      {showEditProfile&&<div role="dialog" aria-modal="true" aria-label="Edit profile" onMouseDown={e=>{if(e.target===e.currentTarget&&!profileSaving)setShowEditProfile(false);}} style={{position:"fixed",inset:0,zIndex:450,background:"rgba(15,35,45,.45)",display:"flex",justifyContent:"center",alignItems:"center",padding:16}}><form onSubmit={async e=>{e.preventDefault();const name=profileName.trim(),email=profileEmail.trim();if(name.length<2||name.length>120){action("Enter a name between 2 and 120 characters.");return;}setProfileSaving(true);try{const res=await fetch(apiBase+"/me",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+session.accessToken},body:JSON.stringify({name,email})});const data=await res.json();if(!res.ok)throw new Error(data.error||"profile_update_failed");const next={...session,user:{...session.user,...data.user}};setSession(next);sessionStorage.setItem("docbharat_session",JSON.stringify(next));setShowEditProfile(false);action("Profile updated successfully.");}catch(err){action(err.message==="invalid_input"?"Please check your name and email.":"Profile could not be updated. Please try again.");}finally{setProfileSaving(false);}}} style={{width:"min(460px,100%)",background:"#fff",borderRadius:18,padding:22,boxShadow:"0 24px 70px rgba(10,35,45,.28)",display:"grid",gap:14}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><div><b style={{fontSize:19,color:"#173843"}}>{t("Edit profile",language)}</b><p style={{margin:"4px 0 0",fontSize:12,color:"#71838a"}}>{t("Update your account details",language)}</p></div><button type="button" className="icon-button" aria-label="Close" disabled={profileSaving} onClick={()=>setShowEditProfile(false)}><X/></button></div><label className="workspace-field"><span>{t("Full name",language)}</span><input value={profileName} onChange={e=>setProfileName(e.target.value)} required minLength={2} maxLength={120}/></label><label className="workspace-field"><span>{t("WhatsApp phone number",language)}</span><input value={session?.user?.phone||session?.user?.contact||""} readOnly disabled/><small style={{color:"#71838a"}}>{t("Phone number is verified and cannot be changed here.",language)}</small></label><label className="workspace-field"><span>{t("Email (optional)",language)}</span><input type="email" value={profileEmail} onChange={e=>setProfileEmail(e.target.value)} maxLength={160}/></label><div style={{display:"flex",justifyContent:"flex-end",gap:9}}><button type="button" className="secondary-button" disabled={profileSaving} onClick={()=>setShowEditProfile(false)}>{t("Cancel",language)}</button><button type="submit" className="primary-button" disabled={profileSaving}>{profileSaving?t("Saving...",language):t("Save changes",language)}</button></div></form></div>}{showGlobalSearch&&<div role="dialog" aria-modal="true" aria-label="Global Search" onMouseDown={e=>{if(e.target===e.currentTarget)setShowGlobalSearch(false);}} style={{position:"fixed",inset:0,background:"rgba(15,35,45,.42)",zIndex:300,display:"flex",justifyContent:"center",alignItems:"flex-start",padding:"min(12vh,90px) 16px 24px"}}><div style={{width:"min(620px,100%)",background:"#fff",borderRadius:18,boxShadow:"0 24px 70px rgba(10,35,45,.28)",padding:20,maxHeight:"78vh",display:"flex",flexDirection:"column",gap:14}}><div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:12}}><div><b style={{fontSize:18,color:"#173843"}}>Search all portal sections</b><div style={{fontSize:12,color:"#71838a",marginTop:3}}>Find pages, tools and settings available in your portal</div></div><button type="button" className="icon-button" aria-label="Close global search" onClick={()=>setShowGlobalSearch(false)}><X/></button></div><label style={{display:"flex",alignItems:"center",gap:10,border:"1px solid #cbdedb",borderRadius:12,padding:"11px 13px"}}><Search size={19}/><input autoFocus value={globalSearchQuery} onChange={e=>setGlobalSearchQuery(e.target.value)} placeholder="Search appointments, doctors, records, settings..." style={{border:0,outline:0,width:"100%",fontSize:15}}/></label><div style={{overflowY:"auto",display:"grid",gap:7}}>{globalSearchItems.length?globalSearchItems.map(item=><button type="button" key={item.label} onClick={()=>{setPage(item.label);setShowGlobalSearch(false);setGlobalSearchQuery("");setNotice("");}} style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,textAlign:"left",padding:"12px 13px",border:"1px solid #e5eeee",borderRadius:11,background:"#fbfdfd",color:"#23434c",cursor:"pointer"}}><span style={{display:"flex",alignItems:"center",gap:10}}><Search size={15}/><b>{t(item.label,language)}</b></span><span style={{fontSize:12,color:"#0a8f86"}}>Open →</span></button>):<div style={{padding:20,textAlign:"center",color:"#73858b"}}>No matching section found. Try another keyword.</div>}</div><div style={{fontSize:11,color:"#87979c"}}>Search is limited to sections available for your current portal and role.</div></div></div>}
      <div className="content">
        <section className="welcome-row"><div><div className="eyebrow">DOCBHARAT HEALTH PLATFORM</div><h1>{page === 'Overview' ? t('Good day, ', language) + (session?.user?.name || t(portal, language)) : t(page, language)}</h1><p>{portalInfo[portal].subtitle}</p></div>{portal !== 'Staff' && <div className="welcome-actions">{portal === 'Patient' && <button className="secondary-btn" type="button" onClick={()=>{setPage('Doctor application portal');setNotice('')}}><Stethoscope size={17}/>Join as a Doctor</button>}<button className="primary-btn" onClick={()=>{setPage(portal==='Patient'?'Find a doctor':'Appointments');setNotice('')}}><Plus size={17}/>{portal==='Patient'?'Find a doctor':'View appointments'}</button></div>}</section>
        {notice&&<div className="notice"><CheckCircle2 size={18}/>{notice}<button onClick={()=>setNotice('')}><X size={15}/></button></div>}
        {['Users & roles','Staff management','Manager management','Organization structure'].includes(page) ? <section className="workspace-panel"><div className="workspace-heading"><div><span className="eyebrow">SECURE STAFF ACCESS</span><h2>Users & roles</h2><p>Invite authorised team members. They must verify the invited WhatsApp number before activation.</p></div><Users/></div><form className="staff-invite-form" onSubmit={async e=>{e.preventDefault();setStaffInviteNotice('');const phone=staffInvitePhone.replace(/[\s()-]/g,'');if(!/^([6-9]\d{9}|\+91[6-9]\d{9})$/.test(phone)){setStaffInviteNotice('Enter a valid Indian WhatsApp number.');return;}if(staffRole!=='OWNER'&&staffInviteRole!=='STAFF'){setStaffInviteNotice('Managers can invite Staff only.');return;}setStaffInviteBusy(true);try{const res=await fetch(apiBase+'/staff/invitations',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+session.accessToken},body:JSON.stringify({name:staffInviteName.trim(),phone:phone.startsWith('+91')?phone:'+91'+phone,role:staffInviteRole,...(staffInviteRole==='STAFF'?{department:staffInviteDepartment}:{}),jobTitle:staffInviteJobTitle,workLocation:staffInviteLocation,employmentType:staffInviteEmploymentType,employmentStartDate:staffInviteStartDate})});const data=await res.json();if(!res.ok)throw new Error(data.error||'invite_failed');setStaffInviteNotice('Invitation created. Ask the team member to verify this WhatsApp number to activate their account.');setStaffInviteName('');setStaffInvitePhone('');setStaffInviteJobTitle('');setStaffInviteLocation('');setStaffInviteStartDate('');}catch(err){if(err.message==='account_already_exists'){try{const roleRes=await fetch(apiBase+'/staff/users/role-change/request',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+session.accessToken},body:JSON.stringify({phone:phone.startsWith('+91')?phone:'+91'+phone,role:staffInviteRole,...(staffInviteRole==='STAFF'?{department:staffInviteDepartment}:{}),jobTitle:staffInviteJobTitle,workLocation:staffInviteLocation,employmentType:staffInviteEmploymentType,employmentStartDate:staffInviteStartDate})});const roleData=await roleRes.json();if(!roleRes.ok)throw new Error(roleData.error||'role_change_failed');setStaffRoleChallenge(roleData.challengeId);setStaffInviteNotice('এই নম্বরে আগে থেকেই Patient account আছে। Account-এর WhatsApp নম্বরে OTP পাঠানো হয়েছে। OTP যাচাই করলে একই account-এর role পরিবর্তন হবে।');}catch(roleErr){const messages={role_change_not_allowed:'এই নম্বরটি Patient account নয়; শুধু Patient account-এর role পরিবর্তন করা যাবে।',account_not_found:'এই নম্বরে account পাওয়া যায়নি।',account_disabled:'এই account নিষ্ক্রিয়।',please_wait_before_resending:'নতুন OTP পাঠানোর আগে ৬০ সেকেন্ড অপেক্ষা করুন।',forbidden:'এই role দেওয়ার অনুমতি আপনার নেই।'};setStaffInviteNotice(messages[roleErr.message]||'Role পরিবর্তনের OTP পাঠানো যায়নি। আবার চেষ্টা করুন।');}}else{setStaffInviteNotice(err.message==='forbidden'?'You do not have permission for this role.':err.message==='invitation_exists'?'An active invitation already exists for this number.':'Invitation could not be created. Please try again.');}}finally{setStaffInviteBusy(false);}}}><label>Full name</label><input value={staffInviteName} onChange={e=>setStaffInviteName(e.target.value)} required minLength={2} maxLength={100} placeholder="Staff member name"/><label>WhatsApp number</label><input value={staffInvitePhone} onChange={e=>setStaffInvitePhone(e.target.value)} required inputMode="tel" placeholder="+91 98765 43210"/><label>Assign role</label><select value={staffInviteRole} onChange={e=>setStaffInviteRole(e.target.value)}><option value="STAFF">Staff</option>{staffRole==='OWNER'&&<option value="MANAGER">Manager</option>}</select>{staffInviteRole==='STAFF'&&<><label>Assign department</label><select value={staffInviteDepartment} onChange={e=>setStaffInviteDepartment(e.target.value)}><option value="customer_support">Customer Support</option><option value="doctor_support">Doctor Support</option><option value="engineering">Engineering</option><option value="operations">Operations</option><option value="finance">Finance & Payments</option></select></>}<label>Job title</label><input value={staffInviteJobTitle} onChange={e=>setStaffInviteJobTitle(e.target.value)} maxLength={100} placeholder={staffInviteRole==='MANAGER'?'Regional Manager':'Support Executive'}/><label>Work location / region</label><input value={staffInviteLocation} onChange={e=>setStaffInviteLocation(e.target.value)} maxLength={160} placeholder="City, State or Remote"/><label>Employment type</label><select value={staffInviteEmploymentType} onChange={e=>setStaffInviteEmploymentType(e.target.value)}><option value="full_time">Full-time</option><option value="part_time">Part-time</option><option value="contract">Contract</option><option value="intern">Intern</option></select><label>Joining date</label><input type="date" value={staffInviteStartDate} onChange={e=>setStaffInviteStartDate(e.target.value)}/><button className="primary-btn" disabled={staffInviteBusy} type="submit">{staffInviteBusy?'Creating…':'Create invitation'}</button>{staffInviteNotice&&<p role="status">{staffInviteNotice}</p>}{staffRoleChallenge&&<div className="staff-role-otp"><label>WhatsApp OTP</label><input value={staffRoleOtp} onChange={e=>setStaffRoleOtp(e.target.value.replace(/\D/g,'').slice(0,6))} inputMode="numeric" maxLength={6} placeholder="6-digit OTP"/><button className="primary-btn" type="button" disabled={staffInviteBusy||staffRoleOtp.length!==6} onClick={async()=>{setStaffInviteBusy(true);try{const phone=staffInvitePhone.replace(/[\s()-]/g,'');const res=await fetch(apiBase+'/staff/users/role-change/verify',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+session.accessToken},body:JSON.stringify({challengeId:staffRoleChallenge,otp:staffRoleOtp,phone:phone.startsWith('+91')?phone:'+91'+phone,role:staffInviteRole,...(staffInviteRole==='STAFF'?{department:staffInviteDepartment}:{}),jobTitle:staffInviteJobTitle,workLocation:staffInviteLocation,employmentType:staffInviteEmploymentType,employmentStartDate:staffInviteStartDate})});const data=await res.json();if(!res.ok)throw new Error(data.error||'role_change_failed');setStaffInviteNotice('WhatsApp OTP verified. Existing Patient account role changed successfully.');setStaffInvitePhone('');setStaffInviteName('');setStaffRoleOtp('');setStaffRoleChallenge('');}catch(err){const messages={incorrect_code:'OTP ভুল। আবার চেষ্টা করুন।',code_expired_or_invalid:'OTP মেয়াদ শেষ বা ভুল। নতুন OTP নিন।',too_many_attempts:'অনেকবার ভুল OTP দেওয়া হয়েছে। নতুন OTP নিন।',role_change_not_allowed:'এই account-এর role পরিবর্তন করা যাবে না।'};setStaffInviteNotice(messages[err.message]||'Role পরিবর্তন ব্যর্থ হয়েছে। আবার চেষ্টা করুন।');}finally{setStaffInviteBusy(false);}}}>Verify OTP & change role</button></div>}</form><StaffDirectory key={staffInviteNotice+page} apiBase={apiBase} accessToken={session.accessToken} role={staffRole} language={language} page={page}/><div className="portal-data-note"><ShieldCheck/><div><b>Role permissions</b><p>Only Owner can invite Managers. Owner and Manager can invite Staff. Staff cannot create invitations. Activation must be verified by WhatsApp OTP.</p></div></div></section> : page==='Attendance' ? <StaffAttendance apiBase={apiBase} accessToken={session.accessToken} role={staffRole} language={language}/> : page==='Doctor application portal' ? <DoctorJoining role={staffRole} language={language} onBack={()=>setPage('Overview')} apiBase={apiBase} accessToken={session.accessToken}/> : (page==='Doctor joining requests'||page==='Doctor verification') ? <DoctorJoining role={staffRole} language={language} apiBase={apiBase} accessToken={session.accessToken}/> : <PortalWorkspace portal={portal} role={staffRole} page={page} session={session} apiBase={apiBase} language={language} onNavigate={setPage} onAction={action}/>}
        <footer><span>© 2026 DocBharat</span><span><ShieldCheck size={14}/> Your health information deserves privacy</span><span>Help · Privacy · Terms</span></footer>
      </div>
    </main>
    {showBooking&&<div className="modal-backdrop" onClick={()=>setShowBooking(false)}><div className="modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setShowBooking(false)}><X/></button>{booked?<><div className="success-mark"><CheckCircle2/></div><h2>Request received</h2><p>Your demo appointment request has been recorded on this screen only. No real booking or payment was made.</p><button className="primary-btn full" onClick={()=>setShowBooking(false)}>Done</button></>:<><div className="eyebrow">APPOINTMENT REQUEST</div><h2>Book a consultation</h2><div className="selected-doc"><div className={`doc-avatar ${selectedDoctor?.color}`}>{selectedDoctor?.initials}</div><div><b>{selectedDoctor?.name}</b><small>{selectedDoctor?.specialty} · {selectedDoctor?.fee}</small></div></div><label>Appointment type</label><select className="field"><option>In-clinic visit</option><option>Video consultation (demo)</option></select><label>Preferred date</label><input className="field" type="date"/><label>Preferred time</label><select className="field"><option>10:30 AM</option><option>12:00 PM</option><option>4:30 PM</option></select><button className="primary-btn full" onClick={()=>setBooked(true)}>Submit demo request <ArrowRight size={17}/></button><p className="modal-footnote">Demo only — live booking and payments are not connected.</p></>}</div></div>}
  </div>;
}


function StaffDirectory({apiBase,accessToken,role,language,page='Organization structure'}){
 const [members,setMembers]=useState([]),[regions,setRegions]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[busy,setBusy]=useState('');
 const [query,setQuery]=useState(''),[roleFilter,setRoleFilter]=useState('ALL'),[departmentFilter,setDepartmentFilter]=useState('ALL');
 const [assignManager,setAssignManager]=useState({}),[regionForm,setRegionForm]=useState({managerId:'',state:'',district:''});
 const [drafts,setDrafts]=useState({}),[editing,setEditing]=useState('');
 const tx=(en,bn,hi)=>t(en,language);
 const headers={'Content-Type':'application/json',Authorization:'Bearer '+accessToken};
 const call=async(path,options={})=>{const r=await fetch(apiBase+path,{...options,headers:{...headers,...(options.headers||{})}});const d=await r.json();if(!r.ok)throw new Error(d.error||'request_failed');return d;};
 const load=async()=>{setLoading(true);setError('');try{const [team,area]=await Promise.all([call('/staff/users'),call('/manager/regions')]);setMembers(team.users||[]);setRegions(area.regions||[]);if(!regionForm.managerId&&team.users?.some(x=>x.role==='MANAGER'))setRegionForm(x=>({...x,managerId:team.users.find(m=>m.role==='MANAGER').id}));}catch(e){setError(e.message==='forbidden'?'You do not have permission to view this team.':'Team data could not be loaded. Please try again.');}finally{setLoading(false)}};
 useEffect(()=>{load()},[apiBase,accessToken,language]);
 const managers=members.filter(m=>m.role==='MANAGER'),staff=members.filter(m=>m.role==='STAFF');
 const active=members.filter(m=>m.is_active).length;
 const canManage=m=>role==='OWNER'?['MANAGER','STAFF'].includes(m.role):role==='MANAGER'&&m.role==='STAFF';
 const mutate=async(key,fn)=>{setBusy(key);setError('');try{await fn();await load();}catch(e){setError(e.message==='forbidden'?'You do not have permission for this action.':e.message==='invalid_input'?'Please check the information and try again.':'The change could not be saved. Please try again.');}finally{setBusy('')}};
 const assign=async(m)=>{const managerId=assignManager[m.id];if(!managerId)return;await mutate(m.id,()=>call('/staff/assignments',{method:'POST',body:JSON.stringify({managerId,staffId:m.id})}));};
 const unassign=async(id)=>{if(!window.confirm('Remove this Staff member from the Manager team? Their account and work history will remain.'))return;await mutate(id,()=>call('/staff/assignments/'+encodeURIComponent(id),{method:'DELETE'}));};
 const setDepartment=async(m,department)=>mutate(m.id,()=>call('/staff/users/'+encodeURIComponent(m.id)+'/department',{method:'PATCH',body:JSON.stringify({department})}));
 const saveProfile=async(m)=>{const d=drafts[m.id]||{};await mutate(m.id,()=>call('/staff/users/'+encodeURIComponent(m.id)+'/profile',{method:'PATCH',body:JSON.stringify({jobTitle:d.jobTitle??m.job_title??'',workLocation:d.workLocation??m.work_location??'',employmentType:d.employmentType??m.employment_type??'full_time',employmentStartDate:d.employmentStartDate??m.employment_start_date??''})}));setEditing('');};
 const createRegion=async(e)=>{e.preventDefault();await mutate('region',()=>call('/manager/regions',{method:'POST',body:JSON.stringify(regionForm)}));setRegionForm(x=>({...x,state:'',district:''}));};
 const removeRegion=async(id)=>{if(!window.confirm('Remove this region assignment?'))return;await mutate('region',()=>call('/manager/regions/'+encodeURIComponent(id),{method:'DELETE'}));};
 const deactivate=async(m)=>{if(!canManage(m)||!m.is_active)return;if(!window.confirm('Deactivate this account? Login will stop; existing work history will remain.'))return;await mutate(m.id,()=>call('/staff/users/'+encodeURIComponent(m.id)+'/deactivate',{method:'POST'}));};
 const remove=async(m)=>{if(!canManage(m)||m.is_active)return;if(!window.confirm('Permanently delete this inactive account? Linked history will block deletion.'))return;await mutate(m.id,()=>call('/staff/users/'+encodeURIComponent(m.id)+'/delete',{method:'DELETE'}));};
 const visible=members.filter(m=>(roleFilter==='ALL'||m.role===roleFilter)&&(departmentFilter==='ALL'||m.staff_department===departmentFilter)&&(!query||[m.name,m.phone,m.employee_code,m.job_title,m.work_location].join(' ').toLowerCase().includes(query.toLowerCase())));
 const departmentName={customer_support:'Customer Support',doctor_support:'Doctor Support',engineering:'Engineering',operations:'Operations',finance:'Finance & Payments'};
 const employmentName={full_time:'Full-time',part_time:'Part-time',contract:'Contract',intern:'Intern'};
 const card={background:'#fff',border:'1px solid #e4eeed',borderRadius:16,padding:18};
 return <div className="enterprise-team" style={{display:'grid',gap:20,marginTop:22}}>
  <section className="workspace-panel" style={{padding:22}}>
   <div className="workspace-heading"><div><span className="eyebrow">ENTERPRISE PEOPLE OPERATIONS</span><h2>{page==='Users & roles'?'Users & roles':page==='Staff management'?'Staff management':page==='Manager management'?'Manager management':'Organization & workforce'}</h2><p>Manage reporting lines, department ownership, employee records and regional responsibilities from one secure workspace.</p></div><Users/></div>
   <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(145px,1fr))',gap:12,marginTop:18}}>
    {[['Managers',managers.length,'Regional and department leaders'],['Staff members',staff.length,'Employees across teams'],['Active accounts',active,'Currently enabled access'],['Regions assigned',regions.length,'Manager coverage areas']].map(([label,value,sub])=><div key={label} style={{...card,background:'#f8fcfb'}}><small style={{color:'#67818a',fontWeight:700}}>{label}</small><div style={{fontSize:28,fontWeight:800,color:'#123b49',margin:'5px 0'}}>{loading?'—':value}</div><small style={{color:'#718891'}}>{sub}</small></div>)}
   </div>
   {error&&<p role="alert" style={{color:'#b42318',marginTop:14}}>{error}</p>}
  </section>
  {role==='OWNER'&&<section className="workspace-panel" style={{padding:22}}>
   <div className="workspace-heading"><div><span className="eyebrow">MANAGER GOVERNANCE</span><h2>Regional responsibility</h2><p>Assign states or districts to Managers. A Manager only sees operational records within their assigned scope.</p></div><Building2/></div>
   <form onSubmit={createRegion} style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:12,alignItems:'end',marginTop:16}}>
    <label className="workspace-field"><span>Manager</span><select required value={regionForm.managerId} onChange={e=>setRegionForm(x=>({...x,managerId:e.target.value}))}><option value="">Select Manager</option>{managers.map(m=><option key={m.id} value={m.id}>{m.name||m.phone}</option>)}</select></label>
    <label className="workspace-field"><span>State / Region</span><input required minLength={2} value={regionForm.state} onChange={e=>setRegionForm(x=>({...x,state:e.target.value}))} placeholder="e.g. West Bengal"/></label>
    <label className="workspace-field"><span>District (optional)</span><input value={regionForm.district} onChange={e=>setRegionForm(x=>({...x,district:e.target.value}))} placeholder="e.g. Kolkata"/></label>
    <button className="primary-btn" disabled={busy==='region'||!regionForm.managerId}>Assign region</button>
   </form>
   <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(230px,1fr))',gap:10,marginTop:16}}>
    {regions.map(r=><div key={r.id} style={{...card,padding:13,display:'flex',justifyContent:'space-between',alignItems:'center',gap:10}}><div><b>{r.state}{r.district?', '+r.district:''}</b><small style={{display:'block',color:'#6b8189'}}>{r.manager?.name||'Manager not found'}</small></div><button type="button" className="secondary-btn" disabled={busy==='region'} onClick={()=>removeRegion(r.id)}>Remove</button></div>)}
    {!loading&&!regions.length&&<p style={{color:'#718891'}}>No regions assigned yet. Assign a region to a Manager to define their operating scope.</p>}
   </div>
  </section>}
  {role==='MANAGER'&&<section className="workspace-panel" style={{padding:18}}><div className="workspace-heading"><div><span className="eyebrow">YOUR MANAGEMENT SCOPE</span><h2>Assigned regions</h2><p>Your operational access is limited to the regions assigned by the Owner.</p></div><Building2/></div><div style={{display:'flex',gap:10,flexWrap:'wrap',marginTop:14}}>{regions.map(r=><span key={r.id} className="staff-role-pill">{r.state}{r.district?', '+r.district:''}</span>)}{!regions.length&&<p>No region has been assigned yet. Contact the Owner.</p>}</div></section>}
  <section className="workspace-panel" style={{padding:22}}>
   <div className="workspace-heading"><div><span className="eyebrow">EMPLOYEE DIRECTORY</span><h2>Managers & Staff</h2><p>Search employee records, update job information and maintain reporting relationships. Access follows your role.</p></div><Users/></div>
   <div style={{display:'grid',gridTemplateColumns:'minmax(220px,2fr) repeat(2,minmax(145px,1fr))',gap:10,margin:'16px 0'}}>
    <input aria-label="Search employees" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search name, phone, employee ID or title"/>
    <select aria-label="Filter by role" value={roleFilter} onChange={e=>setRoleFilter(e.target.value)}><option value="ALL">All roles</option>{role==='OWNER'&&<option value="MANAGER">Managers</option>}<option value="STAFF">Staff</option></select>
    <select aria-label="Filter by department" value={departmentFilter} onChange={e=>setDepartmentFilter(e.target.value)}><option value="ALL">All departments</option>{Object.entries(departmentName).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>
   </div>
   {loading?<p>Loading employee directory…</p>:visible.length?<div className="staff-member-list">{visible.map(m=><article key={m.id} className="workspace-panel" style={{padding:16,marginBottom:12,borderRadius:14}}>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',gap:12,flexWrap:'wrap'}}>
     <div style={{minWidth:180,flex:1}}><div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap'}}><b style={{fontSize:16,color:'#163d49'}}>{m.name||'Name not provided'}</b><span className="staff-role-pill">{m.role==='MANAGER'?'Manager':'Staff'}</span><span className="staff-role-pill">{m.is_active?'Active':'Inactive'}</span></div><small style={{display:'block',color:'#718891',marginTop:5}}>{m.employee_code||'Employee ID pending'} · {m.phone||'No phone'}</small><small style={{display:'block',color:'#718891',marginTop:3}}>{m.job_title||'Job title not set'} · {m.work_location||'Location not set'} · {employmentName[m.employment_type]||'Employment type not set'}</small></div>
     {canManage(m)&&<div style={{display:'flex',gap:7,flexWrap:'wrap'}}><button className="secondary-btn" type="button" onClick={()=>setEditing(editing===m.id?'':m.id)}>{editing===m.id?'Close editor':'Edit employee'}</button>{m.is_active?<button className="secondary-btn" type="button" disabled={busy===m.id} onClick={()=>deactivate(m)}>Deactivate</button>:<button className="secondary-btn" type="button" disabled={busy===m.id} onClick={()=>remove(m)}>Delete</button>}</div>}
    </div>
    {m.role==='STAFF'&&<div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(190px,1fr))',gap:10,marginTop:14}}>
     <label className="workspace-field"><span>Department</span><select disabled={!canManage(m)||busy===m.id||!m.is_active} value={m.staff_department||''} onChange={e=>setDepartment(m,e.target.value)}><option value="">Unassigned</option>{Object.entries(departmentName).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
     {role==='OWNER'&&<label className="workspace-field"><span>Reporting Manager</span><select value={assignManager[m.id]||''} onChange={e=>setAssignManager(x=>({...x,[m.id]:e.target.value}))}><option value="">Select Manager</option>{managers.map(mgr=><option key={mgr.id} value={mgr.id}>{mgr.name||mgr.phone}</option>)}</select></label>}
     {role==='OWNER'&&<div style={{display:'flex',alignItems:'end'}}><button type="button" className="secondary-btn" disabled={!assignManager[m.id]||busy===m.id} onClick={()=>assign(m)}>Assign to Manager</button></div>}
    </div>}
    {m.role==='STAFF'&&m.managerAssignments?.length>0&&<div style={{marginTop:12,display:'flex',gap:8,flexWrap:'wrap',alignItems:'center'}}><small style={{color:'#718891',fontWeight:700}}>Reports to:</small>{m.managerAssignments.map(x=>{const mgr=managers.find(z=>z.id===x.managerId);return <span key={x.id} className="staff-role-pill">{mgr?.name||'Manager'}{role==='OWNER'&&<button type="button" aria-label="Remove Manager assignment" onClick={()=>unassign(x.id)} style={{marginLeft:7,border:0,background:'transparent',cursor:'pointer'}}>×</button>}</span>})}</div>}
    {editing===m.id&&<div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:10,marginTop:14,paddingTop:14,borderTop:'1px solid #e8efef'}}>
     <label className="workspace-field"><span>Job title</span><input value={drafts[m.id]?.jobTitle??m.job_title??''} onChange={e=>setDrafts(x=>({...x,[m.id]:{...x[m.id],jobTitle:e.target.value}}))} placeholder="e.g. Support Executive"/></label>
     <label className="workspace-field"><span>Work location</span><input value={drafts[m.id]?.workLocation??m.work_location??''} onChange={e=>setDrafts(x=>({...x,[m.id]:{...x[m.id],workLocation:e.target.value}}))} placeholder="City / State / Remote"/></label>
     <label className="workspace-field"><span>Employment type</span><select value={drafts[m.id]?.employmentType??m.employment_type??'full_time'} onChange={e=>setDrafts(x=>({...x,[m.id]:{...x[m.id],employmentType:e.target.value}}))}><option value="full_time">Full-time</option><option value="part_time">Part-time</option><option value="contract">Contract</option><option value="intern">Intern</option></select></label>
     <label className="workspace-field"><span>Joining date</span><input type="date" value={drafts[m.id]?.employmentStartDate??m.employment_start_date??''} onChange={e=>setDrafts(x=>({...x,[m.id]:{...x[m.id],employmentStartDate:e.target.value}}))}/></label>
     <button type="button" className="primary-btn" disabled={busy===m.id} onClick={()=>saveProfile(m)}>Save employee details</button>
    </div>}
   </article>)}</div>:<div className="portal-empty-state"><b>No matching employees</b><p>Change the search or filters, or invite a new Manager or Staff member.</p></div>}
   <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,flexWrap:'wrap',marginTop:12}}><small style={{color:'#718891'}}>Showing {visible.length} of {members.length} authorised team members. Employee history is preserved when access is deactivated.</small><button type="button" className="secondary-btn" onClick={load} disabled={loading}>Refresh directory</button></div>
  </section>
 </div>;
}

function StaffAttendance({apiBase,accessToken,role,language}){
  const [date,setDate]=useState(new Date().toISOString().slice(0,10)),[toDate,setToDate]=useState(new Date().toISOString().slice(0,10)),[rows,setRows]=useState([]),[loading,setLoading]=useState(true),[busy,setBusy]=useState(''),[error,setError]=useState('');
  const [automatic,setAutomatic]=useState([]);
  const tx=(en)=>t(en,language);
  const statusLabel=(status)=>({PRESENT:tx('Present'),ABSENT:tx('Absent'),LEAVE:tx('Leave'),HALF_DAY:tx('Half day')}[status]||tx('Not marked'));
  const load=async()=>{
    setLoading(true);setError('');
    try{
      if(role==='OWNER'){
        const r=await fetch(apiBase+'/owner/staff-attendance?from='+encodeURIComponent(date)+'&to='+encodeURIComponent(toDate),{headers:{Authorization:'Bearer '+accessToken}});
        const d=await r.json();if(!r.ok)throw new Error(d.error||'load_failed');setAutomatic(d.staff||[]);
      }else{
        const r=await fetch(apiBase+'/staff/attendance?date='+encodeURIComponent(date),{headers:{Authorization:'Bearer '+accessToken}});
        const d=await r.json();if(!r.ok)throw new Error(d.error||'load_failed');setRows((d.attendance||[]).map(x=>({...x,status:x.record?.status||''})));
      }
    }catch(e){setError(tx('Could not load the attendance list. Please check the connection and try again.'));}
    finally{setLoading(false)}
  };
  useEffect(()=>{load()},[apiBase,accessToken,date,toDate,language,role]);
  const save=async(item)=>{if(!item.status)return;setBusy(item.userId);setError('');try{const r=await fetch(apiBase+'/staff/attendance',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+accessToken},body:JSON.stringify({userId:item.userId,date,status:item.status})});const d=await r.json();if(!r.ok)throw new Error(d.error||'save_failed');setRows(old=>old.map(x=>x.userId===item.userId?{...x,record:d.record}:x));}catch(e){setError(tx('Could not save attendance. Please try again.'));}finally{setBusy('')}};
  const duration=(minutes)=>{const n=Math.max(0,Number(minutes)||0);return Math.floor(n/60)+'h '+(n%60)+'m';};
  if(role==='OWNER')return <section className="workspace-panel"><div className="workspace-heading"><div><span className="eyebrow">AUTOMATIC ATTENDANCE</span><h2>Staff Attendance & Activity Report</h2><p>Login and logout activity recorded from authenticated Staff and Manager sessions.</p></div><ClipboardList/></div><div className="workspace-form" style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:12}}><label className="workspace-field"><span>From date</span><input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label><label className="workspace-field"><span>To date</span><input type="date" min={date} value={toDate} onChange={e=>setToDate(e.target.value)}/></label><button type="button" className="secondary-btn" onClick={load} disabled={loading}>Refresh report</button></div>{error&&<p role="alert">{error}</p>}{loading?<p>Loading automatic attendance…</p>:automatic.length?<div className="staff-member-list">{automatic.map(member=><article key={member.userId} className="workspace-panel" style={{margin:'10px 0',padding:14}}><div className="staff-member-row"><div><b>{member.name||'Name not provided'}</b><small>{member.role} · {member.phone||''}</small></div><span className="staff-role-pill">{member.sessions?.length||0} login session(s)</span></div>{member.sessions?.length?<div className="staff-member-list">{member.sessions.map((s,i)=><div className="staff-attendance-row" key={i}><div><b>Login: {s.loginAt?new Date(s.loginAt).toLocaleString():'—'}</b><small>Logout: {s.logoutAt?new Date(s.logoutAt).toLocaleString():s.open?'Still signed in':'Not recorded'}</small></div><span>{duration(s.minutes)}{s.open?' · Active':''}</span></div>)}</div>:<p>No login sessions recorded in this date range.</p>}</article>)}</div>:<div className="portal-empty-state"><b>No Staff or Manager accounts found.</b><p>Active accounts and their login sessions will appear here automatically. Historical attendance is not fabricated.</p></div>}</section>;
  return <section className="workspace-panel"><div className="workspace-heading"><div><span className="eyebrow">STAFF ROSTER</span><h2>Attendance</h2><p>The list is generated from active Manager and Staff accounts.</p></div><ClipboardList/></div><label htmlFor="staff-attendance-date">Date</label><input id="staff-attendance-date" type="date" value={date} onChange={e=>{setDate(e.target.value);setToDate(e.target.value)}}/>{error&&<p role="alert">{error}</p>}{loading?<p>Loading attendance…</p>:rows.length?<div className="staff-member-list">{rows.map(item=><div key={item.userId} className="staff-attendance-row"><div className="staff-attendance-person"><b>{item.name||'Name not provided'}</b><small>{item.role==='MANAGER'?'Manager':'Staff'} · {item.phone||''}</small></div>{role==='STAFF'?<span>{item.record?.status?statusLabel(item.record.status):"Today's attendance has not been marked yet"}</span>:<><select aria-label={'Attendance status for '+item.name} value={item.status} onChange={e=>setRows(old=>old.map(x=>x.userId===item.userId?{...x,status:e.target.value}:x))}><option value="">Not marked</option><option value="PRESENT">{statusLabel('PRESENT')}</option><option value="ABSENT">{statusLabel('ABSENT')}</option><option value="LEAVE">{statusLabel('LEAVE')}</option><option value="HALF_DAY">{statusLabel('HALF_DAY')}</option></select><button className="primary-btn" disabled={!item.status||busy===item.userId} onClick={()=>save(item)}>{busy===item.userId?'Saving…':'Save'}</button></>}</div>)}</div>:<div className="portal-empty-state"><b>No active team members found</b><p>Active Manager and Staff accounts will appear here automatically.</p></div>}</section>;
}
function Stat({icon,label,value,note}){return <div className="stat-card"><div className="stat-icon">{icon}</div><div className="stat-text"><small>{label}</small><b>{value}</b><span>{note}</span></div></div>}
function DoctorCard({doctor,onBook}){return <article className="doctor-card"><div className="doctor-top"><div className={`doc-avatar ${doctor.color}`}>{doctor.initials}</div><span className="verified"><ShieldCheck size={13}/> Sample profile</span></div><h3>{doctor.name}</h3><p className="specialty">{doctor.specialty}</p><div className="doctor-meta"><span><Building2/>{doctor.hospital}</span><span><Clock3/>{doctor.exp}</span></div><div className="doctor-bottom"><div><span className="rating"><Star size={14} fill="currentColor"/>{doctor.rating}</span><b>{doctor.fee}</b><small> / consultation</small></div><button onClick={onBook}>Book now <ArrowRight size={15}/></button></div></article>}
export default App;
