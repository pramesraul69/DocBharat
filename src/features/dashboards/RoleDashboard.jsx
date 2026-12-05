import React from 'react';
import { CalendarDays, FileHeart, Stethoscope, Users, ClipboardList, Video, Settings, ShieldCheck, CircleAlert, ArrowRight } from 'lucide-react';
import { translate as t } from '../../i18n.js';

const modules = {
  Patient: [
    ['Find a doctor','Doctor directory and verified profiles',Stethoscope],
    ['My appointments','Your real appointment requests and booking status',CalendarDays],
    ['Medical records','Your securely stored health documents',FileHeart],
    ['Prescriptions','Prescriptions issued by your doctors',ClipboardList]
  ],
  Doctor: [
    ['Appointments','Your confirmed and waiting patient queue',CalendarDays],
    ['My patients','Patients assigned through real appointments',Users],
    ['Prescriptions','Create and securely share prescriptions',FileHeart],
    ['Chamber & availability','Manage clinic details and available slots',Settings],
    ['Video consultations','Secure online consultation rooms',Video]
  ],
  Staff: [
    ['Doctor verification','Review real doctor applications',ShieldCheck],
    ['Users & roles','Manage authorised staff accounts',Users],
    ['All bookings','View and support real appointments',CalendarDays],
    ['Attendance','Official staff roster and attendance',ClipboardList],
    ['Reports & audit logs','Platform activity and security history',FileHeart],
    ['My tasks','Tasks assigned to your staff account',ClipboardList]
  ]
};

const staffRoleModules = {
  OWNER: [
    ['Doctor verification','Review real doctor applications',ShieldCheck],
    ['Users & roles','Manage authorised staff accounts',Users],
    ['All bookings','View and support real appointments',CalendarDays],
    ['Attendance','Official staff roster and attendance',ClipboardList],
    ['Reports & audit logs','Platform activity and security history',FileHeart]
  ],
  MANAGER: [
    ['Regional operations','Manage your assigned region',Users],
    ['District network','View your authorised district network',Settings],
    ['Staff management','Manage staff within your permissions',ClipboardList],
    ['Support & issues','Review and escalate support cases',ShieldCheck],
    ['Attendance','Official staff roster and attendance',ClipboardList]
  ],
  STAFF: [
    ['My tasks','Tasks assigned to your staff account',ClipboardList],
    ['Doctor support','Help doctors with service requests',Stethoscope],
    ['Patient support','Help patients with service requests',Users],
    ['Attendance','Official staff roster and attendance',ClipboardList]
  ]
};

const descriptions = {
  'Find a doctor':'Verified doctor profiles will appear here after their registration is reviewed and approved.',
  'My appointments':'Your appointment history and live booking status will appear here.',
  'Appointments':'Appointments from the secure DocBharat booking service will appear here.',
  'Medical records':'Your medical documents will appear here after secure record storage is connected.',
  'Prescriptions':'Doctor-issued prescriptions will appear here.',
  'My patients':'Patients linked to your approved doctor account will appear here.',
  'Chamber & availability':'Your saved clinic details, working days and available slots will appear here.',
  'Video consultations':'A secure video provider must be connected before consultations can start.',
  'Doctor verification':'Doctor applications and registration documents will appear here when the review API is connected.',
  'Users & roles':'Authorised user and staff records will appear here. Role changes must be saved by the secure server.',
  'All bookings':'Live booking records will appear here when the booking service is connected.',
  'Attendance':'Official check-in, roster, leave and attendance records will appear here after backend integration.',
  'Reports & audit logs':'Verified platform reports and audit events will appear here.',
  'My tasks':'Tasks assigned to your account will appear here.'
};

export default function RoleDashboard({ portal='Patient', role='PATIENT', page='Overview', language='English', onNavigate }) {
  const available = portal === 'Staff' ? (staffRoleModules[role] || staffRoleModules.STAFF) : (modules[portal] || modules.Patient);
  return <div className="role-dashboard">
    {page === 'Overview' ? <>
      <div className="dashboard-intro">
        <div><span className="eyebrow">{t(portal.toUpperCase() + ' PORTAL',language)}</span><h2>{t(portal === 'Patient' ? 'Your health dashboard' : portal === 'Doctor' ? 'Clinical workspace' : 'Staff workspace',language)}</h2><p>{t('Your account is signed in. Information shown here will come from your DocBharat account and connected services.',language)}</p></div>
        <span className="dashboard-role"><ShieldCheck size={15}/> {role}</span>
      </div>
      <div className="workspace-panel">
        <div className="workspace-heading"><div><span className="eyebrow">YOUR SERVICES</span><h2>{t('Portal modules',language)}</h2><p>{t('Open a section to view its current connection status.',language)}</p></div><ArrowRight/></div>
        <div className="overview-quick-actions">{available.map(([name,detail,Icon])=><button type="button" key={name} onClick={()=>onNavigate?.(name)}><span><Icon/></span><span className="module-action-copy"><b>{t(name,language)}</b><small>{t(detail,language)}</small></span><ArrowRight size={16}/></button>)}</div>
      </div>
      <div className="demo-warning"><CircleAlert/><div><b>{t('Live data status',language)}</b><p>{t('No sample names, fake appointments, invented counts or temporary demo records are displayed. Modules that are not yet connected will remain empty until their real backend service is ready.',language)}</p></div></div>
    </> : <section className="workspace-panel">
      <div className="workspace-heading"><div><span className="eyebrow">{t(portal.toUpperCase() + ' PORTAL',language)}</span><h2>{t(page,language)}</h2><p>{t(descriptions[page] || 'This section will show information belonging to your authorised DocBharat account.',language)}</p></div><ShieldCheck/></div>
      <div className="empty-state" role="status"><CircleAlert/><b>{t('No live records available',language)}</b><p>{t('This module is not connected to its production data service yet. No demo records are shown and no action will pretend to save or confirm anything.',language)}</p></div>
    </section>}
  </div>;
}
