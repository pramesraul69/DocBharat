import React from 'react';
import {
  Activity, ArrowRight, Building2, CalendarDays, CircleAlert, ClipboardList, Clock3,
  FileHeart, Settings, ShieldCheck, Stethoscope, Users, Video, Wallet as WalletIcon
} from 'lucide-react';
import { translate as t } from '../../i18n.js';

const patientModules = [
  ['Find a doctor','Browse approved doctor profiles and available services.',Stethoscope],
  ['My appointments','Your appointment requests, confirmed visits and waiting-list status.',CalendarDays],
  ['My waitlist','Track your queue position and promotion status.',Clock3],
  ['Medical records','Your securely stored medical documents and reports.',FileHeart],
  ['Prescriptions','Prescriptions shared by your treating doctors.',ClipboardList],
  ['Notice board','Read official DocBharat announcements and shared documents.',Activity],
  ['Join as a Doctor','Submit your medical qualifications and registration documents for Manager review.',Stethoscope],
  ['My profile','View your registered account details.',Users]
];
const doctorModules = [
  ['Appointments','Your real appointment schedule and patient queue.',CalendarDays],
  ['My patients','Patients connected to your approved doctor account.',Users],
  ['Prescriptions','Create and manage patient prescriptions securely.',FileHeart],
  ['Chamber & availability','Manage clinic details, working days and appointment slots.',Settings],
  ['Notice board','Read official DocBharat announcements and shared documents.',Activity],
  ['Video consultations','Secure online consultation workspace.',Video]
];
const staffModules = {
  OWNER: [
    ['Doctor verification','Review doctor applications and registration documents.',ShieldCheck],
    ['Organization structure','View reporting lines, departments and regional responsibility.',Building2],
    ['Manager management','Appoint Managers, define territory and review leadership teams.',Users],
    ['Staff management','Manage employee records, teams and workforce access.',Users],
    ['Task management','Create staff tasks, assign owners, set deadlines and track completion.',ClipboardList],
    ['Leave requests','Review leave requests, dates and approval status.',CalendarDays],
    ['Notice board','Publish official Staff announcements and urgent notices.',Activity],
    ['Users & roles','Manage authorised platform accounts and staff roles.',ShieldCheck],
    ['All bookings','Support and oversee real platform appointments.',CalendarDays],
    ['Reports & audit logs','Review verified platform activity and security events.',Activity],
    ['Attendance','Review official staff roster and attendance records.',ClipboardList]
  ],
  MANAGER: [
    ['Regional operations','Manage operations assigned to your region.',Activity],
    ['District network','View your authorised district network.',Settings],
    ['Staff management','Manage your assigned employees and team responsibilities.',Users],
    ['Task management','Assign work to your team, set due dates and monitor task progress.',ClipboardList],
    ['Leave requests','Apply for leave and review requests from your assigned team.',CalendarDays],
    ['Notice board','Read official announcements and publish team notices.',Activity],
    ['Support & issues','Review and escalate patient and doctor support cases.',ShieldCheck],
    ['Attendance','Review official staff roster and attendance records.',ClipboardList]
  ],
  STAFF: [
    ['My tasks','Tasks assigned to your staff account.',ClipboardList],
    ['Leave requests','Submit leave requests and track approval status.',CalendarDays],
    ['Notice board','Read official announcements from Owner and Managers.',Activity],
    ['My profile','View your registered account details.',Users],
    ['Doctor support','Help doctors with service requests.',Stethoscope],
    ['Patient complaints','Handle patient complaints, booking issues and support tickets.',Users],
    ['Attendance','View your official roster and attendance records.',CalendarDays]
  ]
};
const descriptions = {
  'Find a doctor':'Approved doctor profiles will appear here when the verified doctor directory is connected.',
  'My appointments':'Your appointment history and live booking status will appear here.',
  'Appointments':'Your live schedule and patient queue will appear here when booking services are connected.',
  'Medical records':'Your medical documents will appear here after secure record storage is connected.',
  'Prescriptions':'Doctor-issued prescriptions will appear here after the prescription service is connected.',
  'My patients':'Patients linked to your approved doctor account will appear here.',
  'Chamber & availability':'Your saved clinic details, working days and available slots will appear here.',
  'Video consultations':'A secure video provider must be connected before consultations can start.',
  'Doctor verification':'Doctor applications and registration documents will appear here when the review service is connected.',
  'Users & roles':'Authorised user and staff records will appear here. Changes must be saved by the secure server.',
  'All bookings':'Live booking records will appear here when the booking service is connected.',
  'Regional operations':'Regional records will appear here according to your assigned permissions.',
  'District network':'Only districts assigned to your Manager account will appear here.',
  'Staff management':'Manage employee records, reporting lines, department assignments and team operations within your authorised scope.',
  'Organization structure':'The company reporting structure, departments, Manager territories and Staff assignments.',
  'Manager management':'Create Managers, assign operating regions and review their teams.',
  'Support & issues':'Real patient and doctor support cases will appear here.',
  'Attendance':'Official check-in, roster, leave and attendance records will appear here after backend integration.',
  'Reports & audit logs':'Verified platform reports and audit events will appear here.',
  'My tasks':'Tasks assigned to your account will appear here.',
  'Leave requests':'Submit leave requests and follow approval status.',
  'Notice board':'Read official announcements and operational updates.',
  'Doctor support':'Doctor service requests assigned to your account will appear here.',
  'Patient support':'Patient service requests assigned to your account will appear here.'
};
const titles = {
  Patient: ['Your health workspace','Keep your care journey organised in one secure place.'],
  Doctor: ['Your clinical workspace','Manage your practice and patient care from one place.'],
  Staff: ['Your operations workspace','Access only the tools available to your assigned staff role.']
};

export default function RoleDashboard({ portal='Patient', role='PATIENT', staffDepartment=null, page='Overview', language='English', onNavigate }) {
  const departmentModules = {
    customer_support: [['Patient support','Handle patient login, booking, cancellation and general service cases.',Users],['My tasks','Tasks assigned to your support account.',ClipboardList],['Attendance','View your official attendance records.',CalendarDays]],
    doctor_support: [['Doctor support','Resolve doctor onboarding, profile, availability and payout requests.',Stethoscope],['My tasks','Tasks assigned to your doctor-support account.',ClipboardList],['Attendance','View your official attendance records.',CalendarDays]],
    engineering: [['Engineering queue','Review technical bugs, backend, frontend, database and security incidents.',Settings],['My tasks','Track assigned engineering work and fixes.',ClipboardList],['Attendance','View your official attendance records.',CalendarDays]],
    operations: [['Operations queue','Coordinate clinics, regions, districts and service operations.',Activity],['My tasks','Track assigned operations work.',ClipboardList],['Attendance','View your official attendance records.',CalendarDays]],
    finance: [['Finance & payments','Review commissions, refunds, doctor payouts and reconciliation cases.',WalletIcon],['My tasks','Track assigned finance work.',ClipboardList],['Attendance','View your official attendance records.',CalendarDays]]
  };
  const modules = portal === 'Staff' ? (role === 'STAFF' ? [...(departmentModules[staffDepartment] || []), ...staffModules.STAFF.filter(([name]) => !(departmentModules[staffDepartment] || []).some(([existing]) => existing === name))] : (staffModules[role] || staffModules.STAFF)) : portal === 'Doctor' ? doctorModules : patientModules;
  const [heading, subheading] = titles[portal] || titles.Patient;
  const departmentNames={customer_support:'Customer Support',doctor_support:'Doctor Support',engineering:'Engineering',operations:'Operations',finance:'Finance & Payments'};
  const departmentGuidance={
    customer_support:['Patient care operations','Handle login, booking, cancellation and general patient service cases. Record every action and escalate sensitive complaints.','Patient Support Supervisor'],
    doctor_support:['Doctor success operations','Support doctor onboarding, profile corrections, chamber availability, appointments and payout queries.','Doctor Support Supervisor'],
    engineering:['Technical operations','Triage bugs, reproduce issues, document impact and route production incidents to authorised engineers.','Engineering Lead'],
    operations:['Regional operations','Coordinate clinic readiness, district coverage and service delivery. Escalate location or capacity blockers.','Operations Manager'],
    finance:['Finance operations','Review payment, refund, commission and payout cases. Keep reconciliation notes and escalate financial exceptions.','Finance Supervisor']
  };
  const guidance=role==='STAFF'?departmentGuidance[staffDepartment]:null;
  return <div className="role-dashboard staff-enterprise-dashboard">
    {page === 'Overview' ? <>
      <section className="dashboard-intro">
        <div className="dashboard-intro-copy">
          <span className="eyebrow">{t(portal.toUpperCase() + ' PORTAL',language)}</span>
          <h2>{t(heading,language)}</h2>
          <p>{t(subheading,language)}</p>
        </div>
        <div className="dashboard-account-chip"><ShieldCheck size={16}/><span><b>{t('Signed in securely',language)}</b><small>{t(role,language)} · {t('Authorised access',language)}</small></span></div>
      </section>
      {portal==='Staff'&&role==='STAFF'&&<section className="staff-command-panel">
        <div className="staff-command-heading"><div><span className="eyebrow">YOUR DEPARTMENT</span><h2>{departmentNames[staffDepartment]||'Department not assigned'}</h2><p>{guidance?.[1]||'Your department access will appear here after your Manager assigns a department.'}</p></div><span className="staff-department-mark"><ShieldCheck size={21}/></span></div>
        <div className="staff-command-grid">
          <article><small>YOUR RESPONSIBILITY</small><b>{guidance?.[0]||'Awaiting department assignment'}</b><p>Work only on records and tasks permitted for your account.</p></article>
          <article><small>ESCALATION CONTACT</small><b>{guidance?.[2]||'Your reporting Manager'}</b><p>Escalate unresolved, urgent or access-sensitive cases through your Manager.</p></article>
          <article><small>WORKPLACE STANDARD</small><b>Record · Resolve · Handover</b><p>Keep notes clear, update task status and leave a useful handover for the next team member.</p></article>
        </div>
      </section>}
      <section className="portal-section-heading">
        <div><span className="eyebrow">{t('YOUR WORKSPACE',language)}</span><h2>{t('Services & tools',language)}</h2><p>{t('Choose a section to continue.',language)}</p></div>
        <span className="portal-section-count">{modules.length} {t('sections',language)}</span>
      </section>
      <div className="portal-module-grid">
        {modules.map(([name,detail,Icon],index)=><button className="portal-module-card" type="button" key={name} onClick={()=>onNavigate?.(name)}>
          <span className="portal-module-icon"><Icon size={20}/></span>
          <span className="portal-module-index">{String(index+1).padStart(2,'0')}</span>
          <b>{t(name,language)}</b>
          <small>{t(detail,language)}</small>
          <span className="portal-module-footer"><span>{t('Open section',language)}</span><ArrowRight size={16}/></span>
        </button>)}
      </div>
      <div className="portal-data-note"><span><CircleAlert size={18}/></span><div><b>{t('Your data, accurately presented',language)}</b><p>{t('Connected sections now load your real DocBharat account data. Any module not yet enabled remains clearly empty—no sample patients, appointments, counts or reports are shown.',language)}</p></div></div>
    </> : <section className="workspace-panel portal-empty-panel">
      <div className="workspace-heading"><div><span className="eyebrow">{t(portal.toUpperCase() + ' PORTAL',language)}</span><h2>{t(page,language)}</h2><p>{t(descriptions[page] || 'This section will show information belonging to your authorised DocBharat account.',language)}</p></div><ShieldCheck/></div>
      <div className="portal-empty-state" role="status"><span><CircleAlert size={22}/></span><b>{t('Live records are not connected yet',language)}</b><p>{t('This section displays real account data from the secure backend when available. No demo records are shown and no action pretends to save or confirm anything.',language)}</p></div>
    </section>}
  </div>;
}
