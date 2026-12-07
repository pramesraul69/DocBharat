import React, { useMemo, useState } from 'react';
import { translate as t } from '../../i18n.js';
import {
  Activity, ArrowRight, BadgeCheck, CalendarDays, CheckCircle2, ChevronDown,
  Clock3, HeartPulse, MapPin, Menu, Search, ShieldCheck, Star, Stethoscope,
  Video, X, Building2, UserRound, ClipboardCheck, Sparkles, Phone
} from 'lucide-react';

const specialties = [
  ['General Physician', 'Family health'], ['Dentist', 'Teeth & oral care'],
  ['Dermatologist', 'Skin & hair'], ['Gynaecologist', 'Women’s health'],
  ['Paediatrician', 'Child specialists'], ['Cardiologist', 'Heart care'],
  ['Orthopedist', 'Bone & joints'], ['Neurologist', 'Brain & nerves']
];

const indianCities = [
  'Kolkata', 'Delhi', 'New Delhi', 'Mumbai', 'Navi Mumbai', 'Pune', 'Nagpur',
  'Bengaluru', 'Mysuru', 'Chennai', 'Coimbatore', 'Hyderabad', 'Visakhapatnam',
  'Vijayawada', 'Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Jaipur', 'Jodhpur',
  'Udaipur', 'Lucknow', 'Kanpur', 'Varanasi', 'Prayagraj', 'Agra', 'Noida',
  'Ghaziabad', 'Gurugram', 'Faridabad', 'Chandigarh', 'Amritsar', 'Ludhiana',
  'Dehradun', 'Haridwar', 'Shimla', 'Patna', 'Gaya', 'Ranchi', 'Jamshedpur',
  'Bhubaneswar', 'Cuttack', 'Guwahati', 'Shillong', 'Imphal', 'Aizawl',
  'Kohima', 'Itanagar', 'Gangtok', 'Thiruvananthapuram', 'Kochi', 'Kozhikode',
  'Thrissur', 'Bhopal', 'Indore', 'Gwalior', 'Raipur', 'Jabalpur', 'Panaji',
  'Margao', 'Srinagar', 'Jammu', 'Siliguri', 'Durgapur', 'Asansol'
];

const careOptions = [
  { title: 'In-clinic appointment', desc: 'Visit a doctor at their clinic or hospital.', icon: Building2, tag: 'CHAMBER VISIT' },
  { title: 'Online consultation', desc: 'Connect with a doctor from the comfort of home.', icon: Video, tag: 'VIDEO CONSULT' },
  { title: 'Find a specialist', desc: 'Explore doctors by specialty, experience and fee.', icon: Stethoscope, tag: 'DOCTOR DISCOVERY' }
];

export default function PublicHome({ doctors = [], onPortal, language = 'English', onLanguageChange }) {
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');
  const [mode, setMode] = useState('All doctors');
  const [specialty, setSpecialty] = useState('All');
  const [selected, setSelected] = useState(null);
  const [bookingDoctor, setBookingDoctor] = useState(null);
  const [visitType, setVisitType] = useState('Chamber visit');
  const [date, setDate] = useState('2026-12-08');
  const [time, setTime] = useState('10:30 AM');
  const [confirmation, setConfirmation] = useState('');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const filtered = useMemo(() => doctors.filter(d => {
    const q = query.toLowerCase();
    const matchesText = !q || [d.name, d.specialty, d.hospital, d.city].join(' ').toLowerCase().includes(q);
    const matchesSpecialty = specialty === 'All' || d.specialty.toLowerCase().includes(specialty.toLowerCase());
    const matchesLocation = !location.trim() || [d.city, d.hospital].join(' ').toLowerCase().includes(location.trim().toLowerCase());
    const matchesMode = mode === 'All doctors' || d.online === true;
    return matchesText && matchesSpecialty && matchesLocation && matchesMode;
  }), [doctors, query, location, specialty, mode]);

  const scrollToDoctors = () => document.getElementById('doctor-search-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const submitBooking = (e) => {
    e.preventDefault();
    setBookingDoctor(null);
    setConfirmation(t('Your demo request has been prepared. No real appointment was created.',language));
  };

  return <div className="public-site">
    <header className="public-header">
      <a className="public-brand" href="#top" aria-label="DocBharat home"><span className="public-brand-mark"><HeartPulse/></span><span><b>DocBharat</b><small>CARE CONNECTED</small></span></a>
      <nav className={mobileMenu ? 'public-nav open' : 'public-nav'}>
        <a href="#find-doctors" onClick={()=>setMobileMenu(false)}>{t("Find Doctors",language)}</a>
        <a href="#care-options" onClick={()=>setMobileMenu(false)}>{t("Online Consultation",language)}</a>
        <a href="#specialties" onClick={()=>setMobileMenu(false)}>{t("Specialties",language)}</a>
        <a href="#for-doctors" onClick={()=>setMobileMenu(false)}>{t("For Providers",language)}</a>
      </nav>
      <div className="public-header-actions"><label className="public-language"><span aria-hidden="true">文A</span><select aria-label="Choose language" value={language} onChange={e=>onLanguageChange?.(e.target.value)}>{[{value:'English',label:'English'},{value:'বাংলা',label:'বাংলা'},{value:'हिन्दी',label:'हिन्दी'}].map(option=><option key={option.value} value={option.value}>{option.label}</option>)}</select></label><button className="public-login" onClick={()=>onPortal('Patient')}>{t("Patient Login",language)}</button><button className="public-login" onClick={()=>onPortal('Staff')}>{t("Staff Portal",language)}</button><button className="public-join" onClick={()=>onPortal('Patient','doctor-join')}>{t("Join as doctor",language)} <ArrowRight size={15}/></button></div>
      <button className="public-mobile-toggle" onClick={()=>setMobileMenu(v=>!v)} aria-label="Toggle menu">{mobileMenu?<X/>:<Menu/>}</button>
    </header>

    <main id="top">
      <section className="public-hero">
        <div className="public-hero-inner">
          <div className="public-hero-copy">
            <div className="public-kicker"><span></span> {t("YOUR HEALTH, YOUR WAY",language)}</div>
            <h1>{t("Healthcare that",language)}<br/><em>{t("puts you first.",language)}</em></h1>
            <p>{t("Find the right doctor, book a clinic visit or consult online. Better care starts with a simple connection.",language)}</p>
            <div className="public-search-card">
              <div className="public-search-field"><Search/><div><label>{t("Find a doctor",language)}</label><input value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>e.key==='Enter'&&scrollToDoctors()} placeholder={t("Doctor name or speciality",language)}/></div></div>
              <div className="public-search-divider"/>
              <div className="public-search-field location"><MapPin/><div><label>{t("Location",language)}</label><input list="docbharat-city-options" value={location} onChange={e=>setLocation(e.target.value)} placeholder={t("Select or type a city",language)} autoComplete="off"/><datalist id="docbharat-city-options">{indianCities.map(city=><option key={city} value={city}/>)}</datalist></div></div>
              <button onClick={scrollToDoctors}>{t('Search doctors',language)} <ArrowRight/></button>
            </div>
            <div className="public-trust-line"><span><ShieldCheck/> {t('Privacy-minded care',language)}</span><span><CalendarDays/> {t('Simple booking',language)}</span><span><Video/> {t('Online or in person',language)}</span></div>
          </div>
          <div className="public-hero-visual" aria-hidden="true">
            <div className="hero-orbit orbit-one"></div><div className="hero-orbit orbit-two"></div>
            <div className="hero-doctor-card"><div className="hero-doctor-photo"><Stethoscope/></div><div className="hero-doctor-lines"><b>{t('Your care team',language)}</b><span>{t('Doctors, connected',language)}</span><div className="hero-mini-stars"><Star/><Star/><Star/><Star/><Star/></div></div><span className="hero-check"><CheckCircle2/></span></div>
            <div className="hero-floating-note note-top"><span><Video/></span><div><b>{t('Online care',language)}</b><small>{t('From wherever you are',language)}</small></div></div>
            <div className="hero-floating-note note-bottom"><span><CalendarDays/></span><div><b>{t('Easy appointments',language)}</b><small>{t('Choose a time that works',language)}</small></div></div>
            <div className="hero-cross"><HeartPulse/></div>
          </div>
        </div>
        <div className="public-hero-bottom"><span>{t('One platform for your healthcare journey',language)}</span><div><b>01</b > {t('Discover',language)} <i/> <b>02</b> {t('Choose',language)} <i/> <b>03</b> {t('Get care',language)}</div></div>
      </section>

      <section className="public-care-strip" id="care-options">
        {careOptions.map((item,i)=>{const Icon=item.icon;return <button className="public-care-tile" key={item.title} onClick={()=>{setMode(i===1?'Online consultation':'All doctors');scrollToDoctors()}}><span className="care-tile-icon"><Icon/></span><span className="care-tile-copy"><small>{t(item.tag,language)}</small><b>{t(item.title,language)}</b><em>{t(item.desc,language)}</em></span><ArrowRight className="care-tile-arrow"/></button>})}
      </section>

      <section className="public-section public-specialties" id="specialties">
        <div className="public-section-heading"><div><span className="public-eyebrow">{t('CARE BY SPECIALITY',language)}</span><h2>{t('What kind of care',language)}<br/>{t('are you looking for?',language)}</h2><p>{t('Explore doctors across popular medical specialties.',language)}</p></div><button className="public-text-link" onClick={()=>{setSpecialty('All');scrollToDoctors()}}>{t("Explore all doctors",language)} <ArrowRight/></button></div>
        <div className="specialty-grid">{specialties.map(([name,desc],i)=><button className={specialty===name?'specialty-card selected':'specialty-card'} key={name} onClick={()=>{setSpecialty(name);setQuery('');scrollToDoctors()}}><span className={'specialty-icon specialty-'+i}><Stethoscope/></span><b>{t(name,language)}</b><small>{t(desc,language)}</small><ArrowRight/></button>)}</div>
      </section>

      <section className="public-section public-doctors" id="find-doctors">
        <div className="public-section-heading doctors-heading"><div><span className="public-eyebrow">{t('MEET YOUR DOCTOR',language)}</span><h2>{t('Find care you can feel',language)}<br/>{t('confident about.',language)}</h2><p>{t('Verified doctor profiles will appear here after approval and publication.',language)}</p></div><div className="doctor-filters"><button className={mode==='All doctors'?'active':''} onClick={()=>setMode('All doctors')}>{t("All doctors",language)}</button><button className={mode==='Online consultation'?'active':''} onClick={()=>setMode('Online consultation')}><Video/> Online</button></div></div>
        <div className="doctor-search-toolbar" id="doctor-search-results"><div className="doctor-search-input"><Search/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t("Search by doctor, speciality or clinic",language)}/></div><select value={specialty} onChange={e=>setSpecialty(e.target.value)}><option value="All">{t("All specialities",language)}</option>{specialties.map(([s])=><option key={s} value={s}>{s}</option>)}</select><span>{filtered.length} {t("approved profiles",language)}</span></div>
        <div className="public-doctor-grid">{(showAll?filtered:filtered.slice(0,4)).map((d,i)=><article className="public-doctor-card" key={d.name}><div className="public-doctor-top"><div className={'public-doc-avatar '+(d.color||'mint')}>{d.initials||'DR'}</div><span className="sample-profile-label">VERIFIED PROFILE</span></div><h3>{d.name}</h3><p className="public-doc-specialty">{d.specialty}</p><div className="public-doc-rating"><Star/><b>{d.rating||'—'}</b><span>{t("Doctor rating",language)}</span></div><div className="public-doc-detail"><span><BriefcaseIcon/> {d.exp||t('Experience not listed',language)}</span><span><MapPin/> {d.hospital}</span></div><div className="public-doc-footer"><div><small>{t("Consultation fee",language)}</small><b>{d.fee}</b></div><button className="profile-view-btn" onClick={()=>setSelected(d)}>{t("View profile",language)}</button><button className="profile-book-btn" onClick={()=>{setBookingDoctor(d);setVisitType(mode==='Online consultation'?'Video consultation':'Chamber visit')}}>{t("Book",language)}</button></div></article>)}</div>
        {filtered.length===0&&<div className="public-empty-results"><Search/><b>{t("No verified doctors listed yet",language)}</b><span>{t("Approved doctor profiles will appear here once they are published.",language)}</span></div>}
        {filtered.length>4&&<div className="public-view-all"><button onClick={()=>setShowAll(v=>!v)}>{showAll?'Show fewer doctors':'View all doctors'} <ArrowRight/></button></div>}
      </section>

      <section className="public-how-section">
        <div><span className="public-eyebrow">SIMPLE BY DESIGN</span><h2>Care, in three<br/>thoughtful steps.</h2><p>From finding a specialist to choosing how you want to meet, DocBharat keeps your next step clear.</p><button className="public-dark-btn" onClick={()=>scrollToDoctors()}>Find your doctor <ArrowRight/></button></div>
        <div className="public-steps"><div><span>01</span><div><b>Discover the right doctor</b><p>Search by speciality, doctor name or clinic.</p></div><Search/></div><div><span>02</span><div><b>Choose your appointment</b><p>Select a chamber visit or an online consultation.</p></div><CalendarDays/></div><div><span>03</span><div><b>Get the care you need</b><p>Keep your appointments and care journey organised.</p></div><HeartPulse/></div></div>
      </section>

      <section className="public-provider-section" id="for-doctors"><div className="provider-art"><div className="provider-circle"><Stethoscope/></div><span><BadgeCheck/> Built for care teams</span></div><div><span className="public-eyebrow">FOR DOCTORS & CLINICS</span><h2>Bring your practice<br/>closer to patients.</h2><p>Manage your professional profile, chamber availability and patient appointments from a dedicated workspace.</p><ul><li><CheckCircle2/> Create a professional doctor profile</li><li><CheckCircle2/> Manage clinic hours and availability</li><li><CheckCircle2/> Organise chamber and video appointments</li></ul><button className="public-dark-btn" onClick={()=>onPortal('Doctor')}>Explore doctor workspace <ArrowRight/></button></div></section>

      <section className="public-safety-section"><div><ShieldCheck/><span><b>Privacy comes first</b><small>Real patient records should only be added after secure sign-in and protected storage are enabled.</small></span></div><div><ClipboardCheck/><span><b>Clear appointment choices</b><small>Choose an in-person chamber visit or an online consultation.</small></span></div><div><Sparkles/><span><b>Designed around people</b><small>A simpler way for patients and care teams to connect.</small></span></div></section>
    </main>

    <footer className="public-footer"><a className="public-brand" href="#top"><span className="public-brand-mark"><HeartPulse/></span><span><b>DocBharat</b><small>CARE CONNECTED</small></span></a><p>Healthcare, connected with care.</p><div><a href="#find-doctors">{t("Find doctors",language)}</a><a href="#for-doctors">{t("For providers",language)}</a><button onClick={()=>onPortal('Patient')}>{t("Patient workspace",language)}</button></div><small>© 2026 DocBharat. Find verified doctors and manage your care.</small></footer>

    {selected&&<div className="public-modal-backdrop" onClick={()=>setSelected(null)}><div className="public-profile-modal" onClick={e=>e.stopPropagation()}><button className="public-modal-close" onClick={()=>setSelected(null)}><X/></button><div className={'public-doc-avatar large '+(selected.color||'mint')}>{selected.initials||'DR'}</div><span className="sample-profile-label">VERIFIED PROFILE</span><h2>{selected.name}</h2><p>{selected.specialty}</p><div className="public-profile-facts"><span><BriefcaseIcon/>{selected.exp}</span><span><MapPin/>{selected.hospital}</span><span><Star/>{selected.rating} rating</span></div><div className="public-profile-fee"><span>Consultation fee</span><b>{selected.fee}</b></div><p className="public-profile-disclaimer">Doctor information is displayed after the profile is verified and approved.</p><button className="public-primary-btn" onClick={()=>{setBookingDoctor(selected);setSelected(null)}}>Book appointment <ArrowRight/></button></div></div>}

    {bookingDoctor&&<div className="public-modal-backdrop" onClick={()=>setBookingDoctor(null)}><form className="public-profile-modal booking-modal" onSubmit={submitBooking} onClick={e=>e.stopPropagation()}><button type="button" className="public-modal-close" onClick={()=>setBookingDoctor(null)}><X/></button><span className="public-eyebrow">APPOINTMENT REQUEST</span><h2>{t("Choose how you want to meet",language)}</h2><p className="booking-doctor-name">{bookingDoctor.name} · {bookingDoctor.specialty}</p><label>{t("Appointment type",language)}<select value={visitType} onChange={e=>setVisitType(e.target.value)}><option>{t("Chamber visit",language)}</option><option>{t("Video consultation",language)}</option></select></label><label>{t("Preferred date",language)}<input type="date" required value={date} onChange={e=>setDate(e.target.value)}/></label><label>{t("Preferred time",language)}<select value={time} onChange={e=>setTime(e.target.value)}>{['09:00 AM','10:30 AM','12:00 PM','02:30 PM','04:30 PM','05:00 PM'].map(t=><option key={t}>{t}</option>)}</select></label><button className="public-primary-btn" type="submit">Submit appointment request <ArrowRight/></button><small className="booking-disclaimer">Booking will be enabled when live appointment services are connected.</small></form></div>}

    {confirmation&&<div className="public-toast" role="status"><CheckCircle2/>{confirmation}<button onClick={()=>setConfirmation('')}><X/></button></div>}
  </div>;
}

function BriefcaseIcon(){ return <Activity/>; }
