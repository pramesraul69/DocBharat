import React from 'react';
import {
  Activity, CalendarDays, Users, Wallet, Video, Building2, ClipboardList,
  FileHeart, ShieldCheck, Clock3, CheckCircle2, Stethoscope, UserRound,
  Settings, ArrowRight, MapPin, MessageSquare, UserCheck, BriefcaseBusiness
} from 'lucide-react';

const portalDashboards = {
  Patient: {
    heading: 'Your care at a glance',
    description: 'Manage clinic visits and online consultations in one place.',
    metrics: [['Upcoming appointments', '2', '1 chamber visit · 1 video visit'], ['Saved doctors', '4', 'Your preferred specialists'], ['Medical records', '8', 'Documents in your profile'], ['Prescriptions', '3', 'Recent prescriptions']],
    focusTitle: 'Your next appointments',
    activity: [['Chamber visit · Dr. Ananya Sen', 'City Heart Centre · Tomorrow, 10:30 AM', 'Upcoming'], ['Video consultation · Dr. Rahul Mehta', 'Online · Friday, 5:00 PM', 'Upcoming'], ['Prescription added', 'Your recent prescription is ready to view', 'Yesterday']],
    actions: ['Find a doctor', 'Book a chamber visit', 'Book a video consultation', 'View medical records']
  },
  Doctor: {
    heading: 'Your clinical workspace',
    description: 'Manage your chamber schedule, patient visits and online consultations.',
    metrics: [["Today's appointments", '8', '5 chamber · 3 video'], ['Waiting patients', '3', 'Check-in pending'], ['Video consultations', '3', 'Scheduled today'], ['Availability', 'Open', 'Next slot: 4:30 PM']],
    focusTitle: "Today's patient schedule",
    activity: [['Chamber · Dr. patient slot', '10:30 AM · City Heart Centre', 'Checked in'], ['Video consultation', '12:00 PM · Online appointment', 'Upcoming'], ['Chamber · Follow-up visit', '2:30 PM · Room 204', 'Upcoming']],
    actions: ['Manage chamber timings', 'Open appointment queue', 'Start scheduled video call', 'Update doctor profile']
  },
  Manager: {
    heading: 'Department operations',
    description: 'Oversee doctors, appointments and staff across your assigned units.',
    metrics: [['Doctors under management', '24', '2 profile reviews pending'], ['Bookings today', '148', 'Chamber and video visits'], ['Staff on duty', '18', '2 shifts pending'], ['Open issues', '9', '3 need attention']],
    focusTitle: 'Management overview',
    activity: [['Doctor verification', '2 doctor profiles awaiting review', 'Needs review'], ['Booking operations', '148 appointments across assigned units', 'In progress'], ['Staff coverage', 'Evening shift needs 1 staff member', 'Attention']],
    actions: ['Review doctor applications', 'Monitor chamber bookings', 'Assign staff tasks', 'Open department reports']
  },
  Staff: {
    heading: 'Your daily work',
    description: 'Handle patient check-ins, appointment updates and assigned tasks.',
    metrics: [['Appointments to assist', '16', '10 chamber · 6 video'], ['Patient check-ins', '5', 'Due this morning'], ['Tasks assigned', '6', '2 due today'], ['Shift status', 'On duty', 'Today']],
    focusTitle: 'Your assigned tasks',
    activity: [['Patient check-in', 'Confirm arrival for chamber appointment', '10:30 AM'], ['Appointment update', 'Notify patient about doctor schedule', '11:15 AM'], ['Video visit support', 'Help patient join online consultation', '12:00 PM']],
    actions: ['Open today’s appointments', 'Register patient arrival', 'Assist video consultation', 'View shift tasks']
  },
  'Owner Admin': {
    heading: 'Platform control centre',
    description: 'Monitor DocBharat operations, access and platform-wide performance.',
    metrics: [['Registered patients', '12,840', 'Platform demo figure'], ['Active doctors', '486', '18 verification reviews'], ['Appointments', '2,416', 'Chamber and video bookings'], ['Team members', '132', 'Managers and staff']],
    focusTitle: 'Platform activity and oversight',
    activity: [['Doctor verification queue', '18 doctor profiles require review', 'Pending'], ['Booking operations', 'Chamber and video appointments across the platform', 'Monitoring'], ['Access review', 'Review staff and manager permissions', 'Scheduled']],
    actions: ['Manage users and roles', 'Verify doctor accounts', 'Monitor all bookings', 'Review reports and audit logs']
  }
};

const icons = [CalendarDays, Users, Video, ClipboardList];
const actionIcons = [SearchIcon, Building2, Video, FileHeart];
function SearchIcon(){ return <Stethoscope/>; }

export default function RoleDashboard({ portal, page, onAction }) {
  const data = portalDashboards[portal] || portalDashboards.Patient;
  const isOverview = page === 'Overview';
  return <div className="role-dashboard">
    {isOverview && <div className="dashboard-intro"><div><span className="eyebrow">{portal.toUpperCase()} WORKSPACE</span><h2>{data.heading}</h2><p>{data.description}</p></div><span className="dashboard-role"><ShieldCheck size={15}/> {portal} portal</span></div>}
    <section className="stats-grid dashboard-stats">
      {data.metrics.map((metric, i) => { const Icon = icons[i]; return <div className="stat-card" key={metric[0]}><div className="stat-icon"><Icon/></div><div className="stat-text"><small>{metric[0]}</small><b>{metric[1]}</b><span>{metric[2]}</span></div></div>; })}
    </section>
    <section className="panel-grid">
      <div className="panel">
        <div className="panel-head"><div><h2>{isOverview ? data.focusTitle : page}</h2><p>{data.description}</p></div><button className="text-btn" onClick={()=>onAction('This section is a preview; live records are not connected yet.')}>View details <ArrowRight size={15}/></button></div>
        {data.activity.map((item, i)=><div className="activity-row" key={item[0]}><div className="activity-icon">{i===0?<CalendarDays/>:i===1?<ClipboardList/>:<FileHeart/>}</div><div><b>{item[0]}</b><p>{item[1]}</p></div><small>{item[2]}</small></div>)}
      </div>
      <div className="panel quick-panel"><h2>{portal==='Patient'?'Book care':portal==='Doctor'?'Practice tools':portal==='Manager'?'Management tools':portal==='Staff'?'Work tools':'Administration'}</h2><p>Shortcuts for your {portal.toLowerCase()} workspace</p>
        {data.actions.map((item,i)=>{const Icon=actionIcons[i];return <button className="quick-action" key={item} onClick={()=>onAction(item+': this preview is ready; live service is not connected yet.')}><span><Icon/>{item}</span><ArrowRight size={16}/></button>;})}
      </div>
    </section>
    <div className="demo-warning"><ShieldCheck/><div><b>Preview dashboard</b><p>These are role-specific dashboard layouts with sample information. Secure role permissions, live booking records, video calling and protected medical records still need implementation and testing.</p></div></div>
  </div>;
}
