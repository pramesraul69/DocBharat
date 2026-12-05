import React, { useState } from 'react';
import { FileCheck2, ShieldCheck, UploadCloud, AlertCircle, ClipboardCheck } from 'lucide-react';
import { translate as t } from '../../i18n.js';

const documentFields = [
  ['medicalRegistration','Medical registration certificate','Required · clear original scan/photo'],
  ['degreeCertificate','Medical degree certificate','Required · MBBS / MD / MS / equivalent'],
  ['identityProof','Government identity proof','Required · Aadhaar / PAN / Passport'],
  ['profilePhoto','Professional profile photo','Required · recent photo']
];
const initial = {
  fullName:'', whatsapp:'', email:'', dateOfBirth:'', gender:'', address:'', state:'', district:'', pin:'',
  specialty:'', professionalRole:'', degree:'', college:'', graduationYear:'', council:'', registrationNumber:'', registrationState:'', registrationDate:'', registrationVerificationUrl:'', experience:'', languages:'', chamberName:'', chamberAddress:'',
  consultationFee:''
};
const maxBytes = 6 * 1024 * 1024;

export default function DoctorJoining({ role='PATIENT', language='English', onBack }) {
  const [form,setForm] = useState(initial);
  const [files,setFiles] = useState({});
  const [error,setError] = useState('');
  const isReviewer = ['OWNER','MANAGER'].includes(String(role).toUpperCase());
  const update = (key,value) => setForm(old=>({...old,[key]:value}));
  const upload = (key,file) => {
    setError('');
    if (!file) return;
    if (file.size > maxBytes) { setError('Each document must be 6 MB or smaller.'); return; }
    if (!['application/pdf','image/jpeg','image/png'].includes(file.type)) { setError('Upload PDF, JPG or PNG files only.'); return; }
    setFiles(old=>({...old,[key]:file}));
  };
  const submit = e => { e.preventDefault(); setError('Doctor application submission is not connected to the secure backend yet. Your documents have not been uploaded or saved.'); };
  const field = (label,key,type='text',required=false,placeholder='') => <label className="workspace-field"><span>{t(label,language)}{required?' *':''}</span><input type={type} value={form[key]} onChange={e=>update(key,e.target.value)} placeholder={placeholder} required={required}/></label>;

  if (isReviewer) return <section className="workspace-panel doctor-joining-panel manager-review-portal">
    <div className="workspace-heading"><div><span className="eyebrow">MANAGER WORKSPACE · RESTRICTED ACCESS</span><h2>Doctor Application Review Portal</h2><p>One dedicated workspace for receiving and reviewing Patient-to-Doctor joining applications.</p></div><ClipboardCheck/></div>
    <div className="doctor-review-steps">
      <div><ShieldCheck/><b>1. Identity & qualification</b><small>Check applicant name, identity proof, medical degree and issuing institution.</small></div>
      <div><FileCheck2/><b>2. Registration verification</b><small>Check the original registration certificate, council, registration number and validity.</small></div>
      <div><ClipboardCheck/><b>3. Manager decision</b><small>Approve, reject or request corrections with a mandatory reason and audit history.</small></div>
    </div>
    <div className="portal-data-note"><span><ShieldCheck size={18}/></span><div><b>Manager-only review area</b><p>Doctor applications are intended to arrive here after patients submit the joining form. Only an authorised Manager or Owner should review sensitive certificates. Staff members without review permission must not access this workspace.</p></div></div>
    <div className="portal-empty-state"><span><AlertCircle size={22}/></span><b>No submitted applications available</b><p>The application queue is not connected to the secure backend yet. No fake applicants are shown, and Approve/Reject controls remain disabled until secure document storage, reviewer permissions and audit logging are connected.</p></div>
  </section>;

  return <main className="doctor-application-portal-page">
    <header className="doctor-application-portal-header"><div className="brand"><div className="brand-mark"><ShieldCheck size={23}/></div><div><b>DocBharat</b><small>DOCTOR APPLICATION PORTAL</small></div></div><button type="button" className="secondary-btn" onClick={onBack}>← Back to Patient Portal</button></header>
    <div className="doctor-application-portal-content"><section className="workspace-panel doctor-joining-panel">
    <div className="workspace-heading"><div><span className="eyebrow">DOCTOR JOINING REQUEST ONLY</span><h2>Doctor Application Portal</h2><p>Submit your professional details and original credentials to request approval to join DocBharat. This portal is only for applications, not doctor appointments or clinical work.</p></div><StethoscopeIcon/></div>
    <div className="doctor-joining-notice"><ShieldCheck size={18}/><p><b>Verification required</b><br/>Your profile will not be published in the Doctor Directory until the registration and credentials are reviewed and approved.</p></div>
    <form className="workspace-form doctor-joining-form" onSubmit={submit}>
      <h3>Personal information</h3>
      {field('Full legal name','fullName','text',true,'As shown on your medical documents')}
      {field('WhatsApp mobile number','whatsapp','tel',true,'+91')}
      {field('Email (optional)','email','email')}
      {field('Date of birth','dateOfBirth','date',true)}
      <label className="workspace-field"><span>Gender *</span><select value={form.gender} onChange={e=>update('gender',e.target.value)} required><option value="">Select</option><option>Female</option><option>Male</option><option>Other</option><option>Prefer not to say</option></select></label>
      {field('Residential address','address','text',true)}
      {field('State','state','text',true)}
      {field('District / City','district','text',true)}
      {field('PIN code','pin','text',true)}

      <h3>Medical education & qualification</h3>
      {field('Primary speciality','specialty','text',true,'e.g. General Medicine')}
      <label className="workspace-field"><span>Professional doctor role *</span><select value={form.professionalRole} onChange={e=>update('professionalRole',e.target.value)} required><option value="">Select doctor role</option><option value="General Physician">General Physician</option><option value="Specialist">Specialist</option><option value="Super Specialist">Super Specialist</option><option value="Surgeon">Surgeon</option><option value="Consultant">Consultant</option></select></label>
      {field('Highest medical degree','degree','text',true,'e.g. MBBS, MD, MS, DNB')}
      {field('Medical college / university','college','text',true)}
      {field('Year of graduation','graduationYear','number',true)}
      {field('Additional qualifications','languages','text',false,'Additional degree, fellowship or languages')}

      <h3>Medical council registration</h3>
      {field('Medical council name','council','text',true,'State Medical Council / NMC')}
      {field('Registration number','registrationNumber','text',true)}
      {field('Registration state','registrationState','text',true)}
      {field('Registration date','registrationDate','date',true)}
      {field('Official council verification webpage (optional)','registrationVerificationUrl','url',false,'https://...')}
      {field('Clinical experience (years)','experience','number',true)}
      <h3>Practice details</h3>
      {field('Clinic / chamber name','chamberName')}
      {field('Clinic / chamber address','chamberAddress')}
      {field('Proposed consultation fee (₹)','consultationFee','number')}

      <h3>Required original documents</h3>
      <p className="field-hint"><UploadCloud/> Upload a clear, complete scan or photo of the original document. PDF, JPG or PNG · maximum 6 MB per file.</p>
      {documentFields.map(([key,label,hint])=><label className="doctor-document-upload" key={key}><span><b>{label} *</b><small>{hint}</small></span><input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={e=>upload(key,e.target.files?.[0])} required/><small>{files[key] ? files[key].name : 'No file selected'}</small></label>)}
      <label className="doctor-declaration"><input type="checkbox" required/> I confirm that the information and documents are genuine, belong to me, and may be verified with the issuing medical council or institution.</label>
      {error && <p className="auth-message" role="alert">{error}</p>}
      <button className="primary-btn" type="submit" >Submit for Manager review</button>
      <p className="field-hint"><AlertCircle/> Secure application submission is not active yet. This form is a preview; files are not uploaded or stored.</p>
    </form>
    </section></div>
  </main>;
}

function StethoscopeIcon(){ return <span className="workspace-heading-icon"><ShieldCheck/></span>; }
