import React, { useMemo, useState } from 'react';
import {
  Activity, CalendarDays, Users, Video, Building2, ClipboardList, FileHeart,
  ShieldCheck, Clock3, CheckCircle2, Stethoscope, Settings, ArrowRight,
  MapPin, MessageSquare, UserCheck, Search, Plus, Save, XCircle, Check,
  CalendarCheck, Clock, UserRound, FileText, BriefcaseBusiness
} from 'lucide-react';

const seedAppointments = [
  { id: 1, patient: 'Aarav Sharma', doctor: 'Dr. Ananya Sen', type: 'Chamber', place: 'City Heart Centre', date: '2026-12-05', time: '10:30 AM', status: 'Confirmed' },
  { id: 2, patient: 'Diya Roy', doctor: 'Dr. Rahul Mehta', type: 'Video', place: 'Online consultation', date: '2026-12-05', time: '12:00 PM', status: 'Waiting' },
  { id: 3, patient: 'Kabir Das', doctor: 'Dr. Farah Khan', type: 'Chamber', place: 'Little Steps Hospital', date: '2026-12-06', time: '04:30 PM', status: 'Confirmed' }
];

const portalData = {
  Patient: {
    heading: 'Your care at a glance', description: 'Manage clinic visits and online consultations in one place.',
    metrics: [['Upcoming appointments', '2', 'Chamber and video visits'], ['Saved doctors', '4', 'Your preferred specialists'], ['Medical records', '8', 'Sample documents'], ['Prescriptions', '3', 'Sample prescriptions']],
    actions: ['Book a chamber visit', 'Book a video consultation', 'View medical records', 'View prescriptions']
  },
  Doctor: {
    heading: 'Your clinical workspace', description: 'Manage your chamber schedule, patient visits and online consultations.',
    metrics: [["Today's appointments", '8', '5 chamber · 3 video'], ['Waiting patients', '3', 'Check-in pending'], ['Video consultations', '3', 'Scheduled today'], ['Availability', 'Open', 'Next slot: 4:30 PM']],
    actions: ['Manage chamber timings', 'Open appointment queue', 'Open video consultation room', 'Update doctor profile']
  },
  Manager: {
    heading: 'Department operations', description: 'Oversee doctors, appointments and staff across your assigned units.',
    metrics: [['Doctors under management', '24', '2 profile reviews pending'], ['Bookings today', '148', 'Chamber and video visits'], ['Staff on duty', '18', '2 shifts pending'], ['Open issues', '9', '3 need attention']],
    actions: ['Review doctor applications', 'Monitor chamber bookings', 'Assign staff tasks', 'Open department reports']
  },
  Staff: {
    heading: 'Your daily work', description: 'Handle patient check-ins, appointment updates and assigned tasks.',
    metrics: [['Appointments to assist', '16', '10 chamber · 6 video'], ['Patient check-ins', '5', 'Due this morning'], ['Tasks assigned', '6', '2 due today'], ['Shift status', 'On duty', 'Today']],
    actions: ['Open today’s appointments', 'Register patient arrival', 'Assist video consultation', 'View shift tasks']
  },
  'Owner Admin': {
    heading: 'Platform control centre', description: 'Monitor DocBharat operations, access and platform-wide performance.',
    metrics: [['Registered patients', '12,840', 'Demo figure'], ['Active doctors', '486', '18 verification reviews'], ['Appointments', '2,416', 'Chamber and video'], ['Team members', '132', 'Managers and staff']],
    actions: ['Manage users and roles', 'Verify doctor accounts', 'Monitor all bookings', 'Review reports and audit logs']
  }
};

const iconSet = [CalendarDays, Users, Video, ClipboardList];
const doctors = ['Dr. Ananya Sen', 'Dr. Rahul Mehta', 'Dr. Farah Khan', 'Dr. Arjun Das'];
const initialTasks = [
  { id: 1, title: 'Confirm patient arrival', detail: 'Aarav Sharma · 10:30 AM', done: false },
  { id: 2, title: 'Prepare video consultation', detail: 'Diya Roy · 12:00 PM', done: false },
  { id: 3, title: 'Update appointment notes', detail: 'Follow-up visit · 2:30 PM', done: true }
];

export default function RoleDashboard({ portal, page, onAction }) {
  const data = portalData[portal] || portalData.Patient;
  const [appointments, setAppointments] = useState(seedAppointments);
  const [tasks, setTasks] = useState(initialTasks);
  const [query, setQuery] = useState('');
  const [bookingType, setBookingType] = useState('Chamber');
  const [bookingDoctor, setBookingDoctor] = useState(doctors[0]);
  const [bookingDate, setBookingDate] = useState('2026-12-07');
  const [bookingTime, setBookingTime] = useState('10:30 AM');
  const [bookingDone, setBookingDone] = useState(false);
  const [clinic, setClinic] = useState('City Heart Centre');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');
  const [days, setDays] = useState(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
  const [savedSchedule, setSavedSchedule] = useState(false);
  const [approval, setApproval] = useState({ 'Dr. Nikhil Bose': 'Pending', 'Dr. Sana Ali': 'Pending' });
  const [newTask, setNewTask] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [selectedUserRole, setSelectedUserRole] = useState('Patient');
  const [profileSaved, setProfileSaved] = useState(false);
  const [reportRange, setReportRange] = useState('Last 7 days');
  const [message, setMessage] = useState('');

  const notify = (text) => { setMessage(text); if (onAction) onAction(text); };
  const filteredAppointments = useMemo(() => appointments.filter(a => [a.patient, a.doctor, a.type, a.status].join(' ').toLowerCase().includes(query.toLowerCase())), [appointments, query]);
  const updateAppointment = (id, status) => setAppointments(rows => rows.map(row => row.id === id ? { ...row, status } : row));
  const addBooking = (event) => {
    event.preventDefault();
    const next = { id: Date.now(), patient: 'Demo patient', doctor: bookingDoctor, type: bookingType, place: bookingType === 'Video' ? 'Online consultation' : clinic, date: bookingDate, time: bookingTime, status: 'Requested' };
    setAppointments(rows => [next, ...rows]);
    setBookingDone(true);
    setMessage('Demo appointment request added to My appointments.');
  };
  const toggleDay = (day) => setDays(old => old.includes(day) ? old.filter(d => d !== day) : [...old, day]);
  const toggleTask = (id) => setTasks(old => old.map(t => t.id === id ? { ...t, done: !t.done } : t));
  const addTask = (event) => { event.preventDefault(); if (!newTask.trim()) return; setTasks(old => [...old, { id: Date.now(), title: newTask.trim(), detail: 'Newly assigned · Today', done: false }]); setNewTask(''); };
  const isOverview = page === 'Overview';
  const openAction = (item) => {
    const routes = {
      'Book a chamber visit': 'Book an appointment',
      'Book a video consultation': 'Book an appointment',
      'View medical records': 'View medical records',
      'View prescriptions': 'View prescriptions',
      'Manage chamber timings': 'Manage chamber timings',
      'Open appointment queue': 'Open appointment queue',
      'Start scheduled video call': 'Open video consultation room',
      'Open video consultation room': 'Open video consultation room',
      'Update doctor profile': 'Update doctor profile',
      'Review doctor applications': 'Review doctor applications',
      'Monitor chamber bookings': 'Monitor chamber bookings',
      'Assign staff tasks': 'Assign staff tasks',
      'Open department reports': 'Open department reports',
      'Open today’s appointments': 'Open today’s appointments',
      'Register patient arrival': 'Open today’s appointments',
      'Assist video consultation': 'Assist video consultation',
      'View shift tasks': 'View shift tasks',
      'Manage users and roles': 'Manage users and roles',
      'Verify doctor accounts': 'Verify doctor accounts',
      'Monitor all bookings': 'Monitor all bookings',
      'Review reports and audit logs': 'Review reports and audit logs'
    };
    if (onNavigate && routes[item]) onNavigate(routes[item]);
    else notify(item + ' opened in preview.');
  };
  const isPatientBooking = portal === 'Patient' && page === 'Book an appointment';
  const showAppointments = ['My appointments', 'Appointments', 'Appointments & check-in', 'All bookings', 'Monitor chamber bookings', 'Open appointment queue', 'Open today’s appointments'].includes(page);
  const showSchedule = ['Chamber & availability', 'Manage chamber timings', 'Chamber operations'].includes(page);
  const showApprovals = ['Doctor approvals', 'Review doctor applications', 'Doctor verification', 'Verify doctor accounts'].includes(page);
  const showTasks = ['My tasks', 'Staff tasks', 'Assign staff tasks', 'View shift tasks'].includes(page);
  const showUsers = ['Users & roles', 'Manage users and roles', 'Staff management'].includes(page);
  const showVideo = ['Video consultations', 'Open video consultation room', 'Assist video consultation'].includes(page);
  const showRecords = ['Medical records', 'View medical records', 'Prescriptions', 'View prescriptions'].includes(page);
  const showReports = ['Reports', 'Open department reports', 'Review reports and audit logs'].includes(page);
  const showProfile = ['Settings', 'Update doctor profile'].includes(page);
  const showGeneric = !isOverview && !isPatientBooking && !showAppointments && !showSchedule && !showApprovals && !showTasks && !showUsers && !showVideo && !showRecords && !showReports && !showProfile;
  const [genericDone, setGenericDone] = useState(false);

  return <div className="role-dashboard">
    {isOverview && <div className="dashboard-intro"><div><span className="eyebrow">{portal.toUpperCase()} WORKSPACE</span><h2>{data.heading}</h2><p>{data.description}</p></div><span className="dashboard-role"><ShieldCheck size={15}/> {portal} portal</span></div>}
    {isOverview && <section className="stats-grid dashboard-stats">{data.metrics.map((metric, i) => { const Icon = iconSet[i]; return <div className="stat-card" key={metric[0]}><div className="stat-icon"><Icon/></div><div className="stat-text"><small>{metric[0]}</small><b>{metric[1]}</b><span>{metric[2]}</span></div></div>; })}</section>}

    {isPatientBooking && <section className="workspace-panel"><div className="workspace-heading"><div><span className="eyebrow">PATIENT SERVICES</span><h2>Book an appointment</h2><p>Choose a doctor, consultation type and preferred time.</p></div><CalendarCheck/></div>
      {bookingDone ? <div className="inline-success"><CheckCircle2/><div><b>Your demo request has been added</b><p>Open My appointments to see the request. It is stored only in this preview session.</p></div></div> :
      <form className="workspace-form" onSubmit={addBooking}><label>Choose doctor<select value={bookingDoctor} onChange={e=>setBookingDoctor(e.target.value)}>{doctors.map(d=><option key={d}>{d}</option>)}</select></label>
      <label>Appointment type<select value={bookingType} onChange={e=>setBookingType(e.target.value)}><option>Chamber</option><option>Video</option></select></label>
      {bookingType === 'Chamber' && <label>Clinic / chamber<select value={clinic} onChange={e=>setClinic(e.target.value)}><option>City Heart Centre</option><option>SkinCare Clinic</option><option>Little Steps Hospital</option></select></label>}
      <label>Preferred date<input type="date" required value={bookingDate} onChange={e=>setBookingDate(e.target.value)}/></label>
      <label>Preferred time<select value={bookingTime} onChange={e=>setBookingTime(e.target.value)}>{['09:00 AM','10:30 AM','12:00 PM','02:30 PM','04:30 PM','05:00 PM'].map(t=><option key={t}>{t}</option>)}</select></label>
      <button className="primary-btn" type="submit"><CalendarDays size={16}/> Submit demo booking</button></form>}
    </section>}

    {showAppointments && <section className="workspace-panel"><div className="workspace-heading"><div><span className="eyebrow">APPOINTMENT MANAGEMENT</span><h2>{page}</h2><p>Search and update sample chamber and video appointment records.</p></div><CalendarDays/></div>
      <div className="workspace-toolbar"><div className="workspace-search"><Search/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search patient, doctor or status"/></div><span>{filteredAppointments.length} records</span></div>
      <div className="data-table-wrap"><table className="workspace-table"><thead><tr><th>Patient</th><th>Doctor</th><th>Visit</th><th>Date & time</th><th>Status</th><th>Action</th></tr></thead><tbody>{filteredAppointments.map(a=><tr key={a.id}><td><b>{a.patient}</b><small>{a.place}</small></td><td>{a.doctor}</td><td><span className="type-chip">{a.type === 'Video' ? <Video/> : <Building2/>}{a.type}</span></td><td>{a.date}<small>{a.time}</small></td><td><span className={'status-chip '+a.status.toLowerCase()}>{a.status}</span></td><td><div className="table-actions">{a.status !== 'Checked in' && <button onClick={()=>updateAppointment(a.id,'Checked in')} title="Mark checked in"><Check size={15}/></button>}<button onClick={()=>updateAppointment(a.id,'Cancelled')} title="Cancel"><XCircle size={15}/></button></div></td></tr>)}</tbody></table>{filteredAppointments.length===0&&<p className="empty-state">No matching appointments found.</p>}</div>
    </section>}

    {showSchedule && <section className="workspace-panel"><div className="workspace-heading"><div><span className="eyebrow">DOCTOR SETTINGS</span><h2>Chamber & availability</h2><p>Set your clinic, working days and consultation hours.</p></div><Clock3/></div>
      <div className="workspace-form"><label>Clinic / chamber name<input value={clinic} onChange={e=>setClinic(e.target.value)} /></label><label>Start time<input type="time" value={startTime} onChange={e=>setStartTime(e.target.value)}/></label><label>End time<input type="time" value={endTime} onChange={e=>setEndTime(e.target.value)}/></label><div className="day-picker"><b>Working days</b><div>{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(day=><button type="button" key={day} className={days.includes(day)?'selected':''} onClick={()=>toggleDay(day)}>{day}</button>)}</div></div><button className="primary-btn" onClick={()=>{setSavedSchedule(true);notify('Chamber schedule saved in this demo session.')}}><Save size={16}/> Save availability</button>{savedSchedule&&<p className="field-hint"><CheckCircle2/> Saved: {days.join(', ') || 'No working days'} · {startTime}–{endTime}</p>}</div>
    </section>}

    {showApprovals && <section className="workspace-panel"><div className="workspace-heading"><div><span className="eyebrow">VERIFICATION QUEUE</span><h2>Doctor applications</h2><p>Review sample doctor profiles and update their review status.</p></div><ShieldCheck/></div>
      {Object.entries(approval).map(([name,status])=><div className="review-row" key={name}><div className="review-avatar"><Stethoscope/></div><div className="review-info"><b>{name}</b><small>Medical registration submitted · Profile documents sample</small></div><span className={'status-chip '+status.toLowerCase()}>{status}</span><div className="table-actions"><button onClick={()=>setApproval(s=>({...s,[name]:'Approved'}))} title="Approve"><Check/></button><button onClick={()=>setApproval(s=>({...s,[name]:'Rejected'}))} title="Reject"><XCircle/></button></div></div>)}
    </section>}

    {showTasks && <section className="workspace-panel"><div className="workspace-heading"><div><span className="eyebrow">TEAM WORKFLOW</span><h2>Tasks & check-ins</h2><p>Track daily clinic support tasks and mark work complete.</p></div><ClipboardList/></div>
      <form className="task-create" onSubmit={addTask}><input value={newTask} onChange={e=>setNewTask(e.target.value)} placeholder="Write a new task..."/><button className="primary-btn" type="submit"><Plus size={15}/> Add task</button></form>
      {tasks.map(t=><label className={'task-row '+(t.done?'done':'')} key={t.id}><input type="checkbox" checked={t.done} onChange={()=>toggleTask(t.id)}/><span><b>{t.title}</b><small>{t.detail}</small></span><span className="task-state">{t.done?'Completed':'Pending'}</span></label>)}
    </section>}

    {showUsers && <section className="workspace-panel"><div className="workspace-heading"><div><span className="eyebrow">ACCESS MANAGEMENT</span><h2>Users & roles</h2><p>Preview role assignment controls. Changes stay in this browser session.</p></div><Users/></div>
      <div className="user-row"><div className="review-avatar"><UserRound/></div><div className="review-info"><b>Sample user · user@example.com</b><small>Demo account · Access control preview</small></div><select value={selectedUserRole} onChange={e=>{setSelectedUserRole(e.target.value);setProfileSaved(false)}}>{['Patient','Doctor','Staff','Manager','Owner Admin'].map(r=><option key={r}>{r}</option>)}</select></div><button className="primary-btn" onClick={()=>setProfileSaved(true)}><Save size={16}/> Save role assignment</button>{profileSaved&&<p className="field-hint"><CheckCircle2/> Demo role updated to {selectedUserRole}.</p>}
    </section>}

    {showVideo && <section className="workspace-panel"><div className="workspace-heading"><div><span className="eyebrow">ONLINE CONSULTATION</span><h2>Video consultation workspace</h2><p>Prepare a scheduled online visit. Live video calling is not connected yet.</p></div><Video/></div><div className="video-preview"><div className="video-preview-icon"><Video/></div><b>Consultation room preview</b><p>Check the appointment details before the real video service is connected.</p><div className="video-controls"><button onClick={()=>notify('Camera permission and live video service are not connected in this preview.')}><Video/> Camera test</button><button onClick={()=>notify('Microphone permission and live audio service are not connected in this preview.')}><MessageSquare/> Audio test</button><button onClick={()=>notify('Demo consultation room is ready for integration.')}><ArrowRight/> Enter preview room</button></div></div></section>}

    {showRecords && <section className="workspace-panel"><div className="workspace-heading"><div><span className="eyebrow">PATIENT HEALTH FILE</span><h2>{page}</h2><p>Sample information only. No real patient records are stored here.</p></div><FileHeart/></div>
      {['Consultation summary · 02 Dec 2026','Blood test report · 28 Nov 2026','Prescription · 20 Nov 2026'].map((item,i)=><div className="review-row" key={item}><div className="review-avatar"><FileText/></div><div className="review-info"><b>{item}</b><small>{i===2?'Dr. Ananya Sen · Sample prescription':'Demo patient file · Preview document'}</small></div><button className="secondary-btn" onClick={()=>notify('This sample document is a preview; secure document storage is not connected.')}>View details</button></div>)}
    </section>}

    {showReports && <section className="workspace-panel"><div className="workspace-heading"><div><span className="eyebrow">OPERATIONS ANALYTICS</span><h2>Reports & audit overview</h2><p>Explore sample operational indicators by reporting period.</p></div><Activity/></div><label className="report-filter">Reporting period<select value={reportRange} onChange={e=>setReportRange(e.target.value)}><option>Last 7 days</option><option>Last 30 days</option><option>This quarter</option></select></label><div className="report-cards"><div><small>Appointments</small><b>{reportRange==='Last 7 days'?'148':reportRange==='Last 30 days'?'624':'1,840'}</b><span>Sample count</span></div><div><small>Chamber visits</small><b>{reportRange==='Last 7 days'?'96':'410'}</b><span>Sample count</span></div><div><small>Video visits</small><b>{reportRange==='Last 7 days'?'52':'214'}</b><span>Sample count</span></div></div></section>}

    {showProfile && <section className="workspace-panel"><div className="workspace-heading"><div><span className="eyebrow">WORKSPACE PREFERENCES</span><h2>{page}</h2><p>Update the visible demo profile settings.</p></div><Settings/></div><div className="workspace-form"><label>Display name<input defaultValue={portal==='Doctor'?'Doctor Account':portal==='Owner Admin'?'Platform Owner':portal+' Account'}/></label><label>Contact email<input type="email" defaultValue="demo@docbharat.example"/></label><button className="primary-btn" onClick={()=>{setProfileSaved(true);notify('Profile preview updated for this session.')}}><Save size={16}/> Save profile</button>{profileSaved&&<p className="field-hint"><CheckCircle2/> Profile changes saved in this demo.</p>}</div></section>}

    {showGeneric && <section className="workspace-panel"><div className="workspace-heading"><div><span className="eyebrow">WORKSPACE TOOLS</span><h2>{page}</h2><p>Review and update this sample workspace section.</p></div><BriefcaseBusiness/></div><div className="inline-success"><CheckCircle2/><div><b>{genericDone ? 'Section reviewed' : 'Section ready for review'}</b><p>This is a demo-only task. No real user or clinic data is changed.</p></div></div><button className="primary-btn" style={{marginTop:16}} onClick={()=>setGenericDone(v=>!v)}>{genericDone ? 'Undo review' : 'Mark section reviewed'}</button></section>}

    {isOverview && <section className="panel-grid">
      <div className="panel"><div className="panel-head"><div><h2>{portal==='Patient'?'Your next appointments':portal==='Doctor'?"Today's patient schedule":portal==='Manager'?'Management overview':portal==='Staff'?'Your assigned tasks':'Platform activity and oversight'}</h2><p>{data.description}</p></div></div>
        {appointments.slice(0,3).map((a,i)=><div className="activity-row" key={a.id}><div className="activity-icon">{a.type==='Video'?<Video/>:<CalendarDays/>}</div><div><b>{portal==='Patient'?a.doctor+' · '+a.type:a.patient+' · '+a.doctor}</b><p>{a.place} · {a.date} · {a.time}</p></div><small>{a.status}</small></div>)}
      </div>
      <div className="panel quick-panel"><h2>{portal==='Patient'?'Book care':portal==='Doctor'?'Practice tools':portal==='Manager'?'Management tools':portal==='Staff'?'Work tools':'Administration'}</h2><p>Choose an action to open its working demo.</p>
        {data.actions.map((item,i)=>{const Icon=iconSet[i];return <button className="quick-action" key={item} onClick={()=>openAction(item)}><span><Icon/>{item}</span><ArrowRight size={16}/></button>;})}
      </div>
    </section>}

    {message && <div className="workspace-message" role="status"><CheckCircle2/>{message}<button onClick={()=>setMessage('')}><XCircle/></button></div>}
    <div className="demo-warning"><ShieldCheck/><div><b>Interactive demo workspace</b><p>Forms, schedules, approvals and task updates work in this preview session. They are sample data and do not save to a live account. Secure sign-in, database persistence, real appointments, protected medical records and live video calling still require backend implementation.</p></div></div>
  </div>;
}
