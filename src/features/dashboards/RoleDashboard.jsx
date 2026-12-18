import React, { useEffect, useMemo, useState } from 'react';
import { apiRequest, uploadPrivateFile } from '../../lib/api.js';
import {
  Activity, CalendarDays, Users, Video, Building2, ClipboardList, FileHeart,
  ShieldCheck, Clock3, CheckCircle2, Stethoscope, Settings, ArrowRight,
  MapPin, Search, Plus, Save, XCircle, Check, CalendarCheck, UserRound,
  FileText, BriefcaseBusiness, Wallet, Filter, Download, ChevronRight,
  Phone, Mail, MoreHorizontal, CircleAlert, TrendingUp, Clock, UserCheck
} from 'lucide-react';

const portalData = {
  Patient: { heading: 'Your health dashboard', description: 'Everything you need to manage your care, appointments and health records.', metrics: [['Upcoming visits','—','Live appointments'],['Saved doctors','—','Your saved specialists'],['Health records','—','Your uploaded documents'],['Prescriptions','—','Your prescriptions']], actions: ['Book a chamber visit','Book a video consultation','View medical records','View prescriptions'] },
  Doctor: { heading: 'Clinical dashboard', description: 'A clear view of your schedule, patient queue and clinical workload.', metrics: [["Today's appointments",'—','Live schedule'],['Waiting patients','—','Live waiting list'],['Video consultations','—','Scheduled video visits'],['Availability','Not set','Set your working hours']], actions: ['Manage chamber timings','Open appointment queue','Open video consultation room','Review clinical records'] },
  Manager: { heading: 'Regional operations dashboard', description: 'Coordinate doctors, patients and support teams across your assigned states and districts.', metrics: [['Doctors in territory','—','Verified doctors in assigned districts'],['Staff assigned','—','Assigned regional support team'],['Open support issues','—','Live regional support tickets'],['Tasks in progress','—','Live regional tasks']], actions: ['Manage district network','Manage regional staff','Resolve support issues','Review reports'] },
  Staff: { heading: 'Care support workspace', description: 'Help doctors and patients with appointments, onboarding guidance and technical support.', metrics: [['Support requests','—','Live patient and doctor queries'],['Doctor support requests','—','Live doctor support requests'],['Tasks assigned','—','Live assigned tasks'],['Open escalations','—','Manager follow-up']], actions: ['View appointment records','View shift tasks','Support a doctor','Message manager'] },
  'Owner Admin': { heading: 'Platform overview', description: 'Monitor platform activity, access governance and operational performance.', metrics: [['Registered patients','—','Live platform count'],['Active doctors','—','Verified doctors only'],['Pending verifications','—','Live application queue'],['Team members','—','Live managers and staff']], actions: ['Manage users and roles','Review registration audit','Manage staff and managers','Review reports and audit logs'] }
};
const iconSet = [CalendarDays, Users, Video, ClipboardList];
const initialTasks = [];
export default function RoleDashboard({ portal, page, onAction, onNavigate, accessToken, demoMode = false }) {
  const data = portalData[portal] || portalData.Patient;
  const [appointments, setAppointments] = useState([]);
  const [tasks, setTasks] = useState(initialTasks);
  const [query, setQuery] = useState('');
  const [bookingType, setBookingType] = useState('Chamber');
  const [bookingDoctor, setBookingDoctor] = useState('');
  const [bookingDate, setBookingDate] = useState(new Date().toLocaleDateString('en-CA'));
  const [bookingTime, setBookingTime] = useState('');
  const [clinic, setClinic] = useState('');
  const [clinicAddress, setClinicAddress] = useState('');
  const [clinicCity, setClinicCity] = useState('');
  const [clinicState, setClinicState] = useState('');
  const [slotMinutes, setSlotMinutes] = useState('15');
  const [maxPatientsPerSlot, setMaxPatientsPerSlot] = useState('1');
  const [visitTypes, setVisitTypes] = useState(['chamber','video']);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');
  const [days, setDays] = useState(['Mon','Tue','Wed','Thu','Fri']);
  const [approval, setApproval] = useState({});
  const [newTask, setNewTask] = useState('');
  const [users, setUsers] = useState([]);
  const [reportRange, setReportRange] = useState('Last 7 days');
  const [notice, setNotice] = useState('');
  const [bookingDone, setBookingDone] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [fee, setFee] = useState('0');
  const [saved, setSaved] = useState(false);
  const [prescriptions, setPrescriptions] = useState([]);
  const [regionState, setRegionState] = useState('West Bengal');
  const [regionDistrict, setRegionDistrict] = useState('Kolkata');
  const [assignedStaff, setAssignedStaff] = useState([]);
  const [staffCandidate, setStaffCandidate] = useState('');
  const [issueTitle, setIssueTitle] = useState('');
  const [issues, setIssues] = useState([]);
  const [staffSupport, setStaffSupport] = useState('');
  const [liveApplications, setLiveApplications] = useState([]);
  const [liveDoctors, setLiveDoctors] = useState([]);
  const [liveClinics, setLiveClinics] = useState([]);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [applicationStatus, setApplicationStatus] = useState(null);
  const [liveSupportTickets, setLiveSupportTickets] = useState([]);
  const [liveStaff, setLiveStaff] = useState([]);
  const [liveAssignedDoctors, setLiveAssignedDoctors] = useState([]);
  const [staffAssignment, setStaffAssignment] = useState({ staffId: '', doctorId: '' });
  const [liveTasks, setLiveTasks] = useState([]);
  const [taskDocuments, setTaskDocuments] = useState({});
  const [uploadingTaskId, setUploadingTaskId] = useState('');
  const [taskAssignee, setTaskAssignee] = useState('');
  const [taskAttachment, setTaskAttachment] = useState(null);
  const [liveRecords, setLiveRecords] = useState([]);
  const [livePrescriptions, setLivePrescriptions] = useState([]);
  const [liveAppointments, setLiveAppointments] = useState([]);
  const [liveWaitlist, setLiveWaitlist] = useState([]);
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveError, setLiveError] = useState('');
  const [bookingBusy, setBookingBusy] = useState(false);

  const notify = (message) => { setNotice(message); if (onAction) onAction(message); };
  const filteredAppointments = useMemo(() => appointments.filter(a => [a.patient,a.doctor,a.type,a.status,a.place].join(' ').toLowerCase().includes(query.toLowerCase())), [appointments,query]);
  const updateAppointment = (id,status) => setAppointments(rows => rows.map(row => row.id === id ? {...row,status} : row));
  const addBooking = async (event) => {
    event.preventDefault();
    if (!accessToken) { notify('Please sign in to book with a verified DocBharat doctor.'); return; }
    if (accessToken) {
      const slot = availableSlots.find(s => s.label === bookingTime || s.scheduledAt === bookingTime);
      if (!slot) { notify('Please select an available time slot.'); return; }
      setBookingBusy(true);
      try {
        const data = await apiRequest('/appointments', accessToken, {
          method: 'POST',
          body: JSON.stringify({ doctorId: bookingDoctor, scheduledAt: slot.scheduledAt, visitType: bookingType.toLowerCase(), clinicId: bookingType === 'Chamber' ? clinic : null })
        });
        setBookingDone(true);
        const result = data.appointment || {};
        if (result.status === 'WAITING') notify('Slot full. You are on the waiting list at position #' + result.queuePosition + '. Reference: ' + result.bookingReference);
        else notify('Appointment confirmed. Reference: ' + (result.bookingReference || result.id || 'created'));
        const [appointmentsData, waitData] = await Promise.all([apiRequest('/appointments', accessToken), apiRequest('/waitlist', accessToken)]);
        setAppointments((appointmentsData.appointments || []).map(a => ({...a,patient:a.patientName || (a.patient_id ? 'Patient '+a.patient_id.slice(0,6) : 'Patient'),doctor:a.doctorName || (a.doctor_id ? 'Doctor '+a.doctor_id.slice(0,6) : 'Doctor'),type:a.visit_type==='video'?'Video':'Chamber',place:a.clinic_id || 'Online consultation',date:new Date(a.scheduled_at).toLocaleDateString('en-CA'),time:new Date(a.scheduled_at).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}),reference:a.booking_reference || a.id,status:String(a.status).toLowerCase().replace(/(^|_)([a-z])/g,(_,s,l)=>(s?' ':'')+l.toUpperCase())})));
        setLiveWaitlist(waitData.entries || []);
      } catch (error) { notify('Booking failed: ' + error.message); }
      finally { setBookingBusy(false); }
      return;
    }
    notify('Live booking requires an available, verified doctor account. No demo booking is created.');
    return;
  };
  const toggleDay = day => setDays(old => old.includes(day) ? old.filter(d=>d!==day) : [...old,day]);
  const addTask = async event => {
    event.preventDefault();
    if (!newTask.trim()) return;
    if (accessToken && ['Manager','Owner Admin'].includes(portal)) {
      const selectedStaff = liveStaff.find(person => person.id === taskAssignee);
      if (!selectedStaff) { notify('Please select the Staff member for this task.'); return; }
      try {
        const created = await apiRequest('/tasks',accessToken,{method:'POST',body:JSON.stringify({assignedTo:selectedStaff.id,title:newTask.trim(),description:'Assigned from '+portal+' workspace'})});
        const task = created.task;
        if (taskAttachment && task) {
          const form = new FormData(); form.append('file',taskAttachment,taskAttachment.name);
          await apiRequest('/tasks/'+encodeURIComponent(task.id)+'/documents',accessToken,{method:'POST',body:form});
        }
        const data=await apiRequest('/tasks',accessToken);
        setLiveTasks(data.tasks||[]);
        if(task){const docs=await apiRequest('/tasks/'+encodeURIComponent(task.id)+'/documents',accessToken);setTaskDocuments(old=>({...old,[task.id]:docs.documents||[]}));}
        setNewTask('');setTaskAttachment(null);setTaskAssignee('');
        notify('Task assigned to '+(selectedStaff.name||'Staff')+(taskAttachment?' with document.':'.'));return;
      } catch(error) { notify('Task assignment failed: '+error.message);return; }
    }
    setTasks(old=>[...old,{id:Date.now(),title:newTask.trim(),detail:'Newly assigned · Today',done:false}]);setNewTask('');notify('Task added to the demo work queue.');
  };
  const changeUserRole = (id,role) => setUsers(rows=>rows.map(u=>u.id===id?{...u,role}:u));
  const routes = {
    'Manage prescriptions':'Prescriptions','Regional operations':'Regional operations','Manage district network':'District network','Manage regional staff':'Staff management','Resolve support issues':'Support & issues','Get help':'Messages',
    'Book a chamber visit':'Book an appointment','Book a video consultation':'Book an appointment',
    'View medical records':'Medical records','View prescriptions':'Prescriptions',
    'Manage chamber timings':'Chamber & availability','Open appointment queue':'Appointments',
    'Open video consultation room':'Video consultations','Start scheduled video call':'Video consultations',
    'Review clinical records':'Prescriptions','Review doctor applications':'Doctor registration approvals',
    'Assign staff tasks':'Staff tasks','Review reports':'Reports',
    'Open department reports':'Reports','Open today’s appointments':'Appointments',
    'Register patient arrival':'Appointments', 'Support a doctor':'Doctor support', 'Help a patient':'Patient support','Assist video consultation':'Video consultations',
    'View shift tasks':'My tasks','View appointment records':'Appointment records','Message manager':'Messages','Manage users and roles':'Users & roles',
    'Review registration audit':'Doctor registration approvals','Manage staff and managers':'Staff management',
    'Review reports and audit logs':'Reports & audit logs'
  };
  const openAction = item => onNavigate?.(routes[item] || item);
  const isOverview = page === 'Overview';
  const isBooking = portal === 'Patient' && page === 'Book an appointment';
  const showAppointments = (['Patient','Doctor'].includes(portal) && ['My appointments','Appointments'].includes(page)) || (portal === 'Staff' && page === 'Appointment records');
  const showSchedule = ['Chamber & availability','Chamber operations'].includes(page);
  const showApprovals = (portal === 'Manager' && page === 'Doctor registration approvals') || (portal === 'Owner Admin' && page === 'Doctor registration approvals');
  const showDoctorApplication = portal === 'Patient' && ['Doctor registration','Apply as Doctor'].includes(page);
  const showTasks = ['My tasks','Staff tasks'].includes(page);
  const showUsers = portal === 'Owner Admin' && ['Users & roles','Staff management','Manager management','State & district network'].includes(page);
  const showVideo = ['Video consultations'].includes(page);
  const showRecords = page === 'Medical records';
  const showPrescriptions = page === 'Prescriptions';
  const showRegionalOps = portal === 'Manager' && ['Regional operations','District network','Staff management','Support & issues'].includes(page);
  const showStaffSupport = portal === 'Staff' && ['Messages','Help & support','Doctor support','Patient support'].includes(page);
  const showReports = ['Reports','Reports & audit logs'].includes(page);
  const showSettings = ['Settings'].includes(page);


  useEffect(() => {
    if (!accessToken || portal !== 'Doctor' || !showSchedule) return;
    let active=true;
    apiRequest('/doctor/schedules',accessToken).then(({schedules=[],clinics=[]})=>{
      if(!active)return;
      const clinicSchedule=schedules.find(s=>s.clinic_id);
      const videoSchedule=schedules.find(s=>!s.clinic_id);
      const selected=clinicSchedule||videoSchedule;
      if(selected){
        setStartTime(String(selected.start_time).slice(0,5));setEndTime(String(selected.end_time).slice(0,5));
        setSlotMinutes(String(selected.slot_minutes));setMaxPatientsPerSlot(String(selected.max_patients_per_slot||1));
        const dayNames=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
        setDays([...new Set(schedules.map(s=>dayNames[Number(s.weekday)]))]);
        setVisitTypes([...new Set(schedules.map(s=>s.clinic_id?'chamber':'video'))]);
      }
      if(clinicSchedule&&clinics.length){const cl=clinics.find(x=>x.id===clinicSchedule.clinic_id)||clinics[0];setClinic(cl.clinic_name||'');setClinicAddress(cl.address||'');setClinicCity(cl.city||'');setClinicState(cl.state||'');}
    }).catch(error=>{if(active)setLiveError(error.message||'Could not load doctor availability.');});
    return()=>{active=false;};
  },[accessToken,portal,page]);
  const saveDoctorSchedule = async () => {
    if(!accessToken){notify('Please sign in as a verified Doctor.');return;}
    const weekdayMap={Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6};
    try{
      setBookingBusy(true);
      const result=await apiRequest('/doctor/schedules',accessToken,{method:'POST',body:JSON.stringify({
        weekdays:days.map(d=>weekdayMap[d]),startTime,endTime,slotMinutes:Number(slotMinutes),
        maxPatientsPerSlot:Number(maxPatientsPerSlot),visitTypes,
        clinicName:clinic,clinicAddress,city:clinicCity,state:clinicState
      })});
      notify('Your real doctor availability has been saved.');
      setLiveClinics(result.clinicId?[{id:result.clinicId,clinic_name:clinic,city:clinicCity}]:[]);
    }catch(error){notify('Could not save availability: '+error.message);}
    finally{setBookingBusy(false);}
  };
  const toggleVisitType = type => setVisitTypes(old=>old.includes(type)?old.filter(x=>x!==type):[...old,type]);
  useEffect(() => {
    if(!accessToken||!isOverview)return;
    let active=true;
    const loadOverview=async()=>{
      try{
        if(portal==='Patient'||portal==='Doctor'){
          const data=await apiRequest('/appointments',accessToken);
          const doctorRows=portal==='Patient'?(await apiRequest('/doctors',accessToken)).doctors||[]:[];
          const mapped=(data.appointments||[]).map(a=>{
            const d=doctorRows.find(x=>x.id===a.doctor_id);
            const date=new Date(a.scheduled_at);
            return {id:a.id,patient:a.patientName||(a.patient_id?'Patient '+a.patient_id.slice(0,6):'Patient'),doctor:d?.display_name||'Assigned doctor',type:a.visit_type==='video'?'Video':'Chamber',place:a.clinic_id||'Online consultation',date:Number.isNaN(date.getTime())?'—':date.toLocaleDateString('en-CA'),time:Number.isNaN(date.getTime())?'—':date.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}),status:String(a.status||'').toLowerCase().replace(/(^|_)([a-z])/g,(_,s,l)=>(s?' ':'')+l.toUpperCase())};
          });
          if(active)setAppointments(mapped);
        }else if(portal==='Staff'||portal==='Manager'){
          const data=await apiRequest('/tasks',accessToken);
          if(active)setLiveTasks(data.tasks||[]);
        }
      }catch(error){if(active)setLiveError(error.message||'Could not load dashboard activity.');}
    };
    loadOverview();
    return()=>{active=false;};
  },[accessToken,portal,page]);
  useEffect(() => {
    if (!accessToken || !showTasks || !['Manager','Owner Admin'].includes(portal)) return;
    let active = true;
    const loadAssignableStaff = async () => {
      try {
        const data = await apiRequest(portal === 'Owner Admin' ? '/staff/users' : '/manager/staff', accessToken);
        const members = portal === 'Owner Admin' ? (data.users || []).filter(user => user.role === 'STAFF') : (data.staff || []);
        if (active) {
          setLiveStaff(members);
          setTaskAssignee(current => members.some(person => person.id === current) ? current : (members[0]?.id || ''));
        }
      } catch (error) { if (active) notify('Could not load Staff list: ' + error.message); }
    };
    loadAssignableStaff();
    return () => { active = false; };
  }, [accessToken, showTasks, portal]);

  useEffect(() => {
    if (!accessToken || !showTasks) return;
    let active = true;
    const loadTaskWorkspace = async () => {
      try {
        const data = await apiRequest('/tasks', accessToken);
        const rows = data.tasks || [];
        if (!active) return;
        setLiveTasks(rows);
        const pairs = await Promise.all(rows.map(async task => {
          try {
            const result = await apiRequest('/tasks/' + encodeURIComponent(task.id) + '/documents', accessToken);
            return [task.id, result.documents || []];
          } catch (error) {
            return [task.id, [], error.message];
          }
        }));
        if (active) setTaskDocuments(Object.fromEntries(pairs.map(([id, docs]) => [id, docs])));
      } catch (error) {
        if (active) setLiveError(error.message || 'Could not load task documents.');
      }
    };
    loadTaskWorkspace();
    return () => { active = false; };
  }, [accessToken, showTasks, portal, page]);

  const uploadTaskDocument = async (task, file, input) => {
    if (!file || !accessToken) return;
    const form = new FormData();
    form.append('file', file, file.name);
    setUploadingTaskId(task.id);
    try {
      await apiRequest('/tasks/' + encodeURIComponent(task.id) + '/documents', accessToken, { method: 'POST', body: form });
      const result = await apiRequest('/tasks/' + encodeURIComponent(task.id) + '/documents', accessToken);
      setTaskDocuments(old => ({ ...old, [task.id]: result.documents || [] }));
      notify('Document uploaded successfully.');
    } catch (error) {
      notify('Document upload failed: ' + error.message);
    } finally {
      setUploadingTaskId('');
      if (input) input.value = '';
    }
  };

  useEffect(() => {
    if (!accessToken || !isBooking) return;
    let active = true;
    apiRequest('/doctors', accessToken).then(data => {
      if (!active) return;
      const rows = data.doctors || [];
      setLiveDoctors(rows);
      if (rows.length && !rows.some(d => d.id === bookingDoctor)) setBookingDoctor(rows[0].id);
    }).catch(error => { if (active) setLiveError(error.message); });
    return () => { active = false; };
  }, [accessToken, isBooking]);

  useEffect(() => {
    if (!accessToken || !isBooking || !bookingDoctor) return;
    let active = true;
    const load = async () => {
      try {
        if (bookingType === 'Chamber') {
          const data = await apiRequest('/doctors/' + bookingDoctor + '/clinics', accessToken);
          if (!active) return;
          setLiveClinics(data.clinics || []);
          if (data.clinics?.length && !data.clinics.some(c => c.id === clinic)) setClinic(data.clinics[0].id);
        } else setLiveClinics([]);
        setAvailableSlots([]);
        const params = new URLSearchParams({ doctorId: bookingDoctor, date: bookingDate, visitType: bookingType.toLowerCase() });
        if (bookingType === 'Chamber' && clinic) params.set('clinicId', clinic);
        const slots = await apiRequest('/availability?' + params.toString(), accessToken);
        if (active) {
          const nextSlots = slots.slots || [];
          setAvailableSlots(nextSlots);
          if (nextSlots.length && !nextSlots.some(s => s.label === bookingTime)) setBookingTime(nextSlots[0].label);
        }
      } catch (error) { if (active) setLiveError(error.message); }
    };
    load();
    return () => { active = false; };
  }, [accessToken, isBooking, bookingDoctor, bookingType, bookingDate, clinic]);
  useEffect(() => {
    if (!accessToken) return;
    let active = true;
    const load = async () => {
      setLiveLoading(true);
      setLiveError('');
      try {
        if (showAppointments) {
          const path = portal === 'Staff' ? '/staff/appointments' : '/appointments';
          const data = await apiRequest(path, accessToken);
          const rows = data.appointments || [];
          const doctorRows = portal === 'Patient' ? (await apiRequest('/doctors', accessToken)).doctors || [] : [];
          const mapped = rows.map((a) => {
            const date = new Date(a.scheduledAt || a.scheduled_at);
            const doctor = doctorRows.find(d => d.id === a.doctor_id);
            return {
              id: a.id,
              patient: a.patientName || (a.patient_id ? 'Patient ' + a.patient_id.slice(0, 6) : 'Patient'),
              doctor: doctor?.display_name || (a.doctor_id ? 'Doctor ' + a.doctor_id.slice(0, 6) : 'Assigned doctor'),
              type: (a.visitType || a.visit_type) === 'video' ? 'Video' : 'Chamber',
              place: a.clinic_id || 'Online consultation',
              date: Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('en-CA'),
              time: Number.isNaN(date.getTime()) ? '—' : date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              status: String(a.status || 'CONFIRMED').toLowerCase().replace(/(^|_)([a-z])/g, (_,s,l)=> (s?' ':'')+l.toUpperCase()),
              reference: a.booking_reference || a.id,
              readOnly: true
            };
          });
          let waitRows = [];
          if (portal === 'Patient') {
            const waitData = await apiRequest('/waitlist', accessToken);
            waitRows = waitData.entries || [];
          }
          if (active) { setAppointments(mapped); setLiveWaitlist(waitRows); }
        }
        if (showApprovals) {
          const data = await apiRequest('/doctor-applications', accessToken);
          if (active) setLiveApplications(data.applications || []);
        }
        if (showDoctorApplication) {
          const data = await apiRequest('/doctor-applications/mine', accessToken);
          if (active) setApplicationStatus((data.applications || [])[0] || null);
        }
        if (showTasks) {
          const data = await apiRequest('/tasks', accessToken);
          if (active) setLiveTasks(data.tasks || []);
        }
        if (showStaffSupport || (portal === 'Manager' && page === 'Staff management')) {
          const data = await apiRequest('/support/tickets', accessToken);
          if (active) setLiveSupportTickets(data.tickets || []);
        }
        if (portal === 'Manager' && page === 'Staff management') {
          const [team, roster] = await Promise.all([
            apiRequest('/manager/staff', accessToken),
            apiRequest('/manager/staff-assignments', accessToken)
          ]);
          if (active) {
            setLiveStaff(team.staff || []);
            setLiveAssignedDoctors(roster.doctors || []);
          }
        }
        if (showRecords) {
          const data = await apiRequest('/medical-records', accessToken);
          if (active) setLiveRecords(data.records || []);
        }
        if (showPrescriptions) {
          const data = await apiRequest('/prescriptions', accessToken);
          if (active) setLivePrescriptions(data.prescriptions || []);
          if (portal === 'Doctor') {
            const appointmentsData = await apiRequest('/appointments', accessToken);
            if (active) setLiveAppointments((appointmentsData.appointments || []).filter(a => ['CONFIRMED','COMPLETED'].includes(a.status)));
          }
        }
      } catch (error) {
        if (active) setLiveError(error.message || 'Could not load live information.');
      } finally {
        if (active) setLiveLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, [accessToken, portal, page]);

  const reviewApplication = async (id, decision) => {
    try {
      const status = decision === 'MANAGER_REVIEWED' ? 'MANAGER_REVIEWED' : decision;
      await apiRequest('/doctor-applications/' + id + '/review', accessToken, {
        method: 'PATCH', body: JSON.stringify({ status, reason: status === 'MANAGER_REVIEWED' ? 'Manager reviewed the submitted credentials.' : 'Final decision by Owner Admin.' })
      });
      const data = await apiRequest('/doctor-applications', accessToken);
      setLiveApplications(data.applications || []);
      notify(status === 'MANAGER_REVIEWED' ? 'Manager review recorded. Awaiting Owner Admin final decision.' : 'Doctor application ' + status.toLowerCase() + ' successfully.');
    } catch (error) { notify('Could not review application: ' + error.message); }
  };

  const updateLiveTask = async (task, done) => {
    const status = done ? 'completed' : 'in_progress';
    try {
      await apiRequest('/tasks/' + task.id, accessToken, { method: 'PATCH', body: JSON.stringify({ status }) });
      setLiveTasks(rows => rows.map(row => row.id === task.id ? { ...row, status } : row));
    } catch (error) { notify('Could not update task: ' + error.message); }
  };

  return <div className="role-dashboard">
    {accessToken && liveLoading && <div className="workspace-notice"><Clock3 size={16}/> Loading secure workspace data…</div>}
    {liveError && <div className="workspace-notice"><CircleAlert size={16}/><span>{liveError}</span></div>}
    {notice && <div className="workspace-notice"><CheckCircle2 size={17}/><span>{notice}</span><button onClick={()=>setNotice('')}>Dismiss</button></div>}
    {isOverview && <>
      <div className="dashboard-intro"><div><span className="eyebrow">{portal.toUpperCase()} WORKSPACE</span><h2>{data.heading}</h2><p>{data.description}</p></div><span className="dashboard-role"><ShieldCheck size={15}/> {portal} workspace</span></div>
      <section className="stats-grid dashboard-stats">{data.metrics.map((metric,i)=>{const Icon=iconSet[i];return <div className="stat-card" key={metric[0]}><div className="stat-icon"><Icon/></div><div className="stat-text"><small>{metric[0]}</small><b>{metric[1]}</b><span>{metric[2]}</span></div></div>;})}</section>
      <div className="workspace-overview-grid">
        <section className="workspace-panel"><div className="workspace-heading"><div><span className="eyebrow">YOUR WORKSPACE</span><h2>{portal==='Patient'?'Upcoming appointments':portal==='Doctor'?'Today’s schedule':portal==='Staff'?'My work queue':portal==='Manager'?'Operational activity':'Platform activity'}</h2><p>{portal==='Patient'?'Keep track of your next visits and consultation details.':'A live-style preview of the most important work in this portal.'}</p></div><CalendarDays/></div>
          <div className="overview-list">{portal==='Staff'||portal==='Manager' ? liveTasks.slice(0,3).map(task=><div className="overview-list-row" key={task.id}><div className="overview-list-icon"><ClipboardList/></div><div className="overview-list-main"><b>{task.title}</b><small>{task.description||task.detail||'Assigned task'}</small></div><span className={'status-chip '+String(task.status||'pending').toLowerCase()}>{task.status||'Pending'}</span></div>) : appointments.slice(0,3).map(a=><div className="overview-list-row" key={a.id}><div className="overview-list-icon">{a.type==='Video'?<Video/>:<Building2/>}</div><div className="overview-list-main"><b>{a.patient}</b><small>{a.doctor} · {a.date} · {a.time}</small></div><span className={'status-chip '+a.status.toLowerCase()}>{a.status}</span></div>)}{((portal==='Staff'||portal==='Manager')?!liveTasks.length:!appointments.length)&&<p className="empty-state">No live records are available yet.</p>}</div>
          <button className="workspace-link" onClick={()=>onNavigate?.(portal==='Patient'?'My appointments':portal==='Staff'?'My tasks':'Appointments')}>{portal==='Staff'?'View my tasks':'Open appointment list'} <ArrowRight size={15}/></button>
        </section>
        <section className="workspace-panel"><div className="workspace-heading"><div><span className="eyebrow">QUICK ACCESS</span><h2>Common tasks</h2><p>Go directly to the tools you use most.</p></div><Activity/></div>
          <div className="overview-quick-actions">{data.actions.map((item,i)=><button key={item} onClick={()=>openAction(item)}><span>{[<CalendarCheck/>,<Video/>,<FileHeart/>,<Settings/>][i]}</span>{item}<ChevronRight size={16}/></button>)}</div>
        </section>
      </div>

    </>}

    {isBooking && <section className="workspace-panel"><div className="workspace-heading"><div><span className="eyebrow">PATIENT SERVICES</span><h2>Book an appointment</h2><p>Choose a verified doctor and select an available real-time consultation slot.</p></div><CalendarCheck/></div>
      {bookingDone ? <div className="inline-success"><CheckCircle2/><div><b>Appointment confirmed automatically</b><p>Your request was processed by the live booking system. Check the booking reference and current status in My appointments.</p><button className="secondary-btn" onClick={()=>{setBookingDone(false);onNavigate?.('My appointments')}}>View my appointments <ArrowRight size={14}/></button></div></div> :
      <form className="workspace-form" onSubmit={addBooking}>
        <label>Choose verified doctor<select required value={bookingDoctor} onChange={e=>setBookingDoctor(e.target.value)}><option value="">Select a verified doctor</option>{liveDoctors.map(d=><option key={d.id} value={d.id}>{d.display_name} · {d.specialty}</option>)}</select></label>{accessToken&&liveDoctors.length===0&&<p className="field-hint">No verified doctors are registered yet. Doctors appear here only after Manager approval.</p>}
        <label>Consultation type<select value={bookingType} onChange={e=>setBookingType(e.target.value)}><option>Chamber</option><option>Video</option></select></label>
        {bookingType==='Chamber'&&<label>Clinic / chamber<select required value={clinic} onChange={e=>setClinic(e.target.value)}><option value="">Select chamber</option>{liveClinics.map(c=><option key={c.id} value={c.id}>{c.clinic_name} · {c.city}</option>)}</select></label>}
        <label>Preferred date<input type="date" min={new Date().toLocaleDateString('en-CA')} required value={bookingDate} onChange={e=>setBookingDate(e.target.value)}/></label>
        <label>Available time<select required value={bookingTime} onChange={e=>setBookingTime(e.target.value)}><option value="">Select an available time</option>{availableSlots.map(s=><option key={s.scheduledAt} value={s.label}>{s.label} · {s.status==='WAITING'?'Waiting list ('+s.waitingCount+')':(s.availableSpots+' spots left / '+s.capacity)}</option>)}</select></label>
        <button className="primary-btn" type="submit" disabled={bookingBusy || !accessToken || !bookingDoctor || !bookingTime || (bookingType==='Chamber'&&!clinic) || !availableSlots.length}><CalendarDays size={16}/> {bookingBusy ? 'Booking…' : (availableSlots.find(s=>s.label===bookingTime)?.status==='WAITING'?'Join waiting list':'Book appointment')}</button>{accessToken && !availableSlots.length && <p className="field-hint">No future appointment times found for this date. Choose another date or consultation type.</p>}{accessToken && availableSlots.find(s=>s.label===bookingTime)?.status==='WAITING' && <p className="field-hint">This time has reached its patient limit. You can still join the waiting list; confirmation is automatic if a place opens.</p>}
      </form>}
    </section>}

    {showAppointments && <section className="workspace-panel"><div className="workspace-heading"><div><span className="eyebrow">DOCTOR-LED APPOINTMENT FLOW</span><h2>{page}</h2><p>Each appointment time has a fixed patient capacity. Full slots enter a numbered waiting list; cancellations automatically promote the next patient. Staff and managers cannot approve bookings.</p></div><CalendarDays/></div>
      <div className="workspace-toolbar"><div className="workspace-search"><Search/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search patient, doctor, clinic or status"/></div><span>{filteredAppointments.length} appointments</span></div>
      <div className="data-table-wrap"><table className="workspace-table"><thead><tr><th>Patient</th><th>Doctor</th><th>Visit type</th><th>Date & time</th><th>Status / Queue</th><th>{portal==='Doctor'?'Doctor decision':portal==='Staff'?'Staff record':'Action'}</th></tr></thead><tbody>{filteredAppointments.map(a=><tr key={a.id}><td><b>{a.patient}</b><small>{a.place}</small></td><td>{a.doctor}</td><td><span className="type-chip">{a.type==='Video'?<Video/>:<Building2/>}{a.type}</span></td><td>{a.date}<small>{a.time}</small></td><td><span className={'status-chip '+a.status.toLowerCase().replace(/\s+/g,'-')}>{a.status}</span>{a.reference&&<small>Ref: {a.reference}</small>}</td><td>{portal==='Patient' && ['Confirmed','Pending Payment'].includes(a.status) ? <button className="secondary-btn" onClick={async()=>{try{await apiRequest('/appointments/cancel',accessToken,{method:'POST',body:JSON.stringify({bookingId:a.id})});const [ap,wl]=await Promise.all([apiRequest('/appointments',accessToken),apiRequest('/waitlist',accessToken)]);setAppointments((ap.appointments||[]).map(x=>({...x,patient:'Patient '+String(x.patient_id||'').slice(0,6),doctor:'Doctor '+String(x.doctor_id||'').slice(0,6),type:x.visit_type==='video'?'Video':'Chamber',place:x.clinic_id||'Online consultation',date:new Date(x.scheduled_at).toLocaleDateString('en-CA'),time:new Date(x.scheduled_at).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}),reference:x.booking_reference||x.id,status:String(x.status).toLowerCase().replace(/(^|_)([a-z])/g,(_,s,l)=>(s?' ':'')+l.toUpperCase())})));setLiveWaitlist(wl.entries||[]);notify('Appointment cancelled. Next waiting patient is promoted automatically when capacity is available.');}catch(error){notify('Cancellation failed: '+error.message);}}}>Cancel booking</button> : <span className="field-hint">{portal==='Staff'?'Record view · no booking approval':portal==='Doctor'?'System-managed queue':'Waiting list managed automatically'}</span>}</td></tr>)}</tbody></table>{filteredAppointments.length===0&&<p className="empty-state">No appointments match your search.</p>}</div>
      {portal==='Patient'&&<div className="workspace-subheading"><h3>Waiting list</h3><p>When a confirmed patient cancels, the earliest waiting patient is automatically confirmed.</p></div>}
      {portal==='Patient'&&liveWaitlist.map(w=><div className="review-row" key={w.id}><div className="review-info"><b>{w.booking_reference || 'Waiting list entry'}</b><small>{new Date(w.scheduled_at).toLocaleString()} · {w.visit_type==='video'?'Video':'Chamber'} · Queue position {w.queue_position ?? '—'}</small></div><span className={'status-chip '+String(w.status).toLowerCase()}>{w.status}</span></div>)}
    </section>}

    {showSchedule && <section className="workspace-panel"><div className="workspace-heading"><div><span className="eyebrow">CLINIC MANAGEMENT</span><h2>Chamber & availability</h2><p>Manage your practice location, weekly availability and consultation hours.</p></div><Clock3/></div>
      {!accessToken?<p className="field-hint">Sign in with your approved Doctor account to manage availability.</p>:<div className="workspace-form">
        <div className="day-picker"><b>Consultation type</b><div><button type="button" className={visitTypes.includes('chamber')?'selected':''} onClick={()=>toggleVisitType('chamber')}>Chamber</button><button type="button" className={visitTypes.includes('video')?'selected':''} onClick={()=>toggleVisitType('video')}>Video</button></div></div>
        {visitTypes.includes('chamber')&&<><label>Clinic / chamber name<input value={clinic} onChange={e=>setClinic(e.target.value)} required/></label><label>Full chamber address<input value={clinicAddress} onChange={e=>setClinicAddress(e.target.value)} required/></label><label>City<input value={clinicCity} onChange={e=>setClinicCity(e.target.value)} required/></label><label>State<input value={clinicState} onChange={e=>setClinicState(e.target.value)} required/></label></>}
        <label>Start time<input type="time" value={startTime} onChange={e=>setStartTime(e.target.value)} required/></label><label>End time<input type="time" value={endTime} onChange={e=>setEndTime(e.target.value)} required/></label>
        <label>Appointment duration<select value={slotMinutes} onChange={e=>setSlotMinutes(e.target.value)}><option value="10">10 minutes</option><option value="15">15 minutes</option><option value="20">20 minutes</option><option value="30">30 minutes</option><option value="45">45 minutes</option><option value="60">60 minutes</option></select></label>
        <label>Maximum patients per time slot<input type="number" min="1" max="100" value={maxPatientsPerSlot} onChange={e=>setMaxPatientsPerSlot(e.target.value)} required/></label>
        <div className="day-picker"><b>Working days</b><div>{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(day=><button type="button" key={day} className={days.includes(day)?'selected':''} onClick={()=>toggleDay(day)}>{day}</button>)}</div></div>
        <button className="primary-btn" type="button" disabled={bookingBusy||!days.length||!visitTypes.length} onClick={saveDoctorSchedule}><Save size={16}/> {bookingBusy?'Saving…':'Save live availability'}</button><p className="field-hint">Selected: {days.join(', ')||'No working days'} · {startTime}–{endTime} · {maxPatientsPerSlot} patients per slot</p>
      </div>}
    </section>}

    {showDoctorApplication && <section className="workspace-panel"><div className="workspace-heading"><div><span className="eyebrow">DOCTOR ONBOARDING</span><h2>Doctor registration</h2><p>Register yourself as a Doctor. Submit your medical registration details and certificate; only your assigned-area Manager can approve your application.</p></div><Stethoscope/></div>{!accessToken ? <p className="field-hint">{demoMode ? 'Demo preview: this is the Doctor self-registration area. Real applications can be submitted after secure applicant sign-in.' : 'Sign in as a Doctor applicant to submit your own registration. Your account becomes a Doctor account only after Manager approval.'}</p> : ['PENDING','MANAGER_REVIEWED'].includes(applicationStatus?.status) ? <div className="review-row"><div className="review-info"><b>{applicationStatus.status==='MANAGER_REVIEWED'?'Manager review completed':'Your application is under review'}</b><small>{applicationStatus.specialty} · {applicationStatus.district}, {applicationStatus.state} · Awaiting Owner Admin final approval</small></div><span className="status-chip pending">{applicationStatus.status==='MANAGER_REVIEWED'?'Manager reviewed':'Pending'}</span></div> : applicationStatus?.status==='APPROVED' ? <div className="review-row"><div className="review-info"><b>Doctor registration approved</b><small>Your registration is approved. Sign out, then sign in through Approved Doctor login to access your Doctor workspace.</small></div><span className="status-chip approved">Approved</span></div> : <form className="workspace-form" onSubmit={async e=>{e.preventDefault();const form=e.currentTarget;const d=new FormData(form);try{setBookingBusy(true);const file=d.get('document');if(!file||!file.size||file.size>6*1024*1024)throw new Error('A valid registration document up to 6 MB is required.');if(!['application/pdf','image/jpeg','image/png'].includes(file.type))throw new Error('Upload a PDF, JPG or PNG document.');const payload=new FormData();for(const key of ['fullName','specialty','qualification','experienceYears','registrationNumber','city','district','state','clinicName','clinicAddress','bio'])payload.append(key,String(d.get(key)||''));payload.append('consultationFee',String(d.get('fee')||'0'));payload.append('medicalRegistration',file,file.name);const result=await apiRequest('/doctor-applications',accessToken,{method:'POST',body:payload});setApplicationStatus(result.application);notify('Doctor application submitted for Manager review and Owner Admin final approval.');form.reset();}catch(error){notify('Application failed: '+error.message);}finally{setBookingBusy(false);}}}><label>Full name<input name="fullName" required/></label><label>Specialty<input name="specialty" required/></label><label>Qualification<input name="qualification" required/></label><label>Medical registration number<input name="registrationNumber" required/></label><label>Experience (years)<input name="experienceYears" type="number" min="0" max="80" defaultValue="0" required/></label><label>Consultation fee (₹)<input name="fee" type="number" min="0" defaultValue="0"/></label><label>City<input name="city" required/></label><label>District<input name="district" required/></label><label>State<input name="state" required/></label><label>Clinic name<input name="clinicName"/></label><label>Clinic address<input name="clinicAddress"/></label><label>Professional profile<textarea name="bio" rows="3"/></label><label>Medical registration certificate (required, PDF/JPG/PNG/WEBP, max 6 MB)<input name="document" type="file" accept=".pdf,.jpg,.jpeg,.png" required/></label><button className="primary-btn" disabled={bookingBusy}>{bookingBusy?'Submitting…':'Submit my Doctor registration'}</button></form>}{applicationStatus&&<div className="review-row"><div className="review-info"><b>{applicationStatus.status==='REJECTED'?'Application needs changes':applicationStatus.status==='APPROVED'?'Doctor registration approved':'Application submitted'}</b><small>{applicationStatus.status} · {applicationStatus.created_at ? new Date(applicationStatus.created_at).toLocaleString() : 'Awaiting review'}{applicationStatus.review_reason?' · '+applicationStatus.review_reason:''}</small></div><span className="status-chip pending">{applicationStatus.status}</span></div>}</section>}
    {showApprovals && <section className="workspace-panel"><div className="workspace-heading"><div><span className="eyebrow">DOCTOR ONBOARDING</span><h2>Doctor registration approvals</h2><p>Manager reviews applications first. Owner Admin makes the final approval or rejection decision.</p></div><ShieldCheck/></div>
      {accessToken ? (liveApplications.length ? liveApplications.map(app=><div className="review-row" key={app.id}><div className="review-avatar"><Stethoscope/></div><div className="review-info"><b>{app.full_name}</b><small>{app.specialty} · {app.qualification} · {app.district}, {app.state} · Reg. {app.registration_number}</small><small>Experience: {app.experience_years} years · Submitted {new Date(app.created_at).toLocaleDateString()}</small><small>{app.manager_reviewed?'Manager review completed':'Waiting for Manager review'}{app.review_reason?' · '+app.review_reason:''}</small></div><span className="status-chip pending">{app.status==='APPROVED'?'Approved':app.status==='REJECTED'?'Rejected':app.manager_reviewed?'Manager reviewed':'Pending'}</span><div className="table-actions"><button onClick={async()=>{try{const docs=await apiRequest('/doctor-applications/'+app.id+'/documents',accessToken);const first=Object.values(docs.documents||{})[0];if(!first){notify('Registration document is missing.');return;}window.open(first,'_blank','noopener,noreferrer');}catch(error){notify('Could not open registration document: '+error.message);}}} title="View registration document"><FileText/></button>{portal==='Manager'&&!app.manager_reviewed&&app.status==='PENDING'&&<button onClick={()=>reviewApplication(app.id,'MANAGER_REVIEWED')} title="Mark Manager review complete"><Check/></button>}{portal==='Owner Admin'&&app.manager_reviewed&&app.status==='PENDING'&&<><button onClick={()=>reviewApplication(app.id,'APPROVED')} title="Final approve"><Check/></button><button onClick={()=>reviewApplication(app.id,'REJECTED')} title="Final reject"><XCircle/></button></>}</div></div>) : <p className="empty-state">No applications are waiting in this review queue.</p>) : <p className="field-hint">Sign in with your authorised {portal} account to review Doctor applications.</p>}
    </section>}

    {showRegionalOps && <section className="workspace-panel"><div className="workspace-heading"><div><span className="eyebrow">PAN-INDIA OPERATIONS</span><h2>{page}</h2><p>{page==='Regional operations'?'Monitor your assigned territory and its service performance.':page==='District network'?'Review district coverage and underserved locations.':page==='Staff management'?'Assign support staff to districts and regional duties.':'Track support cases and escalate issues to the right team.'}</p></div><MapPin/></div>
      <div className="workspace-form"><label>Assigned State / Union Territory<select value={regionState} onChange={e=>setRegionState(e.target.value)}>{['Andhra Pradesh','Assam','Bihar','Delhi','Gujarat','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Odisha','Punjab','Rajasthan','Tamil Nadu','Telangana','Uttar Pradesh','West Bengal'].map(s=><option key={s}>{s}</option>)}</select></label><label>District<select value={regionDistrict} onChange={e=>setRegionDistrict(e.target.value)}>{(regionState==='West Bengal'?['Kolkata','Howrah','Darjeeling','North 24 Parganas','South 24 Parganas','Hooghly','Paschim Medinipur','Purba Bardhaman']:['District HQ','Urban district','Rural district']).map(s=><option key={s}>{s}</option>)}</select></label></div>
      {page==='Regional operations'&&<><div className="region-metrics"><div><b>—</b><small>Verified doctors in assigned territory</small></div><div><b>—</b><small>Live support activity</small></div><div><b>{liveStaff.length}</b><small>Staff accounts returned by the server</small></div></div><div className="workspace-subheading"><h3>Regional priorities</h3><p>Monitor doctor onboarding support, patient service and district coverage. Appointment decisions remain with doctors.</p></div><div className="review-row"><div className="review-info"><b>Support queue</b><small>{issues.filter(i=>i.status!=='Resolved').length} active cases</small></div><button className="secondary-btn" onClick={()=>onNavigate?.('Support & issues')}>Open issues</button></div><div className="review-row"><div className="review-info"><b>District coverage</b><small>{regionDistrict}, {regionState}</small></div><button className="secondary-btn" onClick={()=>onNavigate?.('District network')}>View network</button></div></>}
      {page==='District network'&&<><div className="workspace-subheading"><h3>District coverage</h3><p>Preview coverage list for the selected state. An official India district directory must be connected before launch.</p></div><p className="empty-state">District coverage will appear here after the official state and district directory is connected to your Manager region.</p></>}
      {page==='Staff management'&&<><div className="workspace-subheading"><h3>Regional team assignments</h3><p>Assign existing Staff users to verified doctors in your assigned territory.</p></div>{accessToken ? <><div className="task-create"><select value={staffAssignment.staffId} onChange={e=>setStaffAssignment(x=>({...x,staffId:e.target.value}))}><option value="">Choose assigned staff</option>{liveStaff.map(s=><option key={s.id} value={s.id}>{s.name || s.email || s.id}</option>)}</select><select value={staffAssignment.doctorId} onChange={e=>setStaffAssignment(x=>({...x,doctorId:e.target.value}))}><option value="">Choose doctor</option>{liveAssignedDoctors.map(d=><option key={d.id} value={d.id}>{d.display_name} · {d.city}</option>)}</select><button className="primary-btn" disabled={!staffAssignment.staffId||!staffAssignment.doctorId} onClick={async()=>{try{await apiRequest('/manager/staff-assignments',accessToken,{method:'POST',body:JSON.stringify(staffAssignment)});notify('Staff assigned to doctor successfully.');}catch(error){notify('Assignment failed: '+error.message);}}}><Plus size={15}/> Assign staff</button></div>{liveStaff.map(s=><div className="review-row" key={s.id}><div className="review-info"><b>{s.name || s.email}</b><small>Manager-assigned Staff account</small></div><span className="status-chip active">Active</span></div>)}</> : <p className="field-hint">Sign in as a Manager to manage team assignments.</p>}</>}
      {page==='Support & issues'&&<><div className="workspace-subheading"><h3>Regional support issues</h3><p>Track support tickets and update cases assigned to your regional team.</p></div>{accessToken ? (liveSupportTickets.length ? liveSupportTickets.map(t=><div className="review-row" key={t.id}><div className="review-info"><b>{t.subject}</b><small>{t.category} · {t.priority} · {t.status}</small></div><span className="status-chip pending">{t.status}</span></div>) : <p className="empty-state">No support tickets assigned to your team.</p>) : <p className="field-hint">Sign in as a Manager to view live support tickets.</p>}</>}
    </section>}
    {showStaffSupport && <section className="workspace-panel"><div className="workspace-heading"><div><span className="eyebrow">STAFF SUPPORT DESK</span><h2>{page}</h2><p>Support patients and doctors, report technical problems and escalate issues to your manager. Staff do not approve doctors.</p></div><ShieldCheck/></div><form className="workspace-form" onSubmit={async e=>{e.preventDefault();const form=e.currentTarget;const d=new FormData(form);try{if(!accessToken)throw new Error('Sign in required');await apiRequest('/support/tickets',accessToken,{method:'POST',body:JSON.stringify({subject:d.get('subject'),description:d.get('description'),category:d.get('category'),priority:'normal'})});const data=await apiRequest('/support/tickets',accessToken);setLiveSupportTickets(data.tickets||[]);form.reset();notify('Support ticket created.');}catch(error){notify('Could not create ticket: '+error.message);}}}><label>Subject<input name="subject" required placeholder="Short summary"/></label><label>Support category<select name="category"><option>Doctor assistance</option><option>Patient appointment support</option><option>Technical issue</option><option>Video consultation help</option></select></label><label>Describe the problem<textarea name="description" rows="4" required placeholder="What help is needed?"/></label><button className="primary-btn"><Plus size={15}/> Create support ticket</button></form>{accessToken ? liveSupportTickets.map(t=><div className="review-row" key={t.id}><div className="review-info"><b>{t.subject}</b><small>{t.category} · {t.priority} · {t.status}</small></div><span className="status-chip pending">{t.status}</span></div>) : <p className="field-hint">Sign in to access support tickets.</p>}</section>}
    {showTasks && <section className="workspace-panel"><div className="workspace-heading"><div><span className="eyebrow">TEAM WORKFLOW</span><h2>{page}</h2><p>Assign work, track progress and close completed tasks.</p></div><ClipboardList/></div>
      {portal!=='Staff'&&<form className="task-create task-create-with-document" onSubmit={addTask}><input value={newTask} onChange={e=>setNewTask(e.target.value)} placeholder="Add a task for your team..." required/><select value={taskAssignee} onChange={e=>setTaskAssignee(e.target.value)} required><option value="">Select Staff member</option>{liveStaff.map(person=><option key={person.id} value={person.id}>{person.name || person.phone || 'Staff member'}</option>)}</select><label className="secondary-btn task-attach-label">{taskAttachment ? taskAttachment.name : 'Attach document (optional)'}<input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={e=>setTaskAttachment(e.target.files?.[0]||null)} hidden/></label><button className="primary-btn" type="submit" disabled={!taskAssignee}><Plus size={15}/> Assign task</button></form>}
      {accessToken ? (liveTasks.length ? liveTasks.map(t=>{const done=t.status==='completed';const docs=taskDocuments[t.id]||[];return <div className="task-document-card" key={t.id}><label className={'task-row '+(done?'done':'')}><input type="checkbox" checked={done} onChange={()=>updateLiveTask(t,!done)}/><span><b>{t.title}</b><small>{t.description || (t.due_at ? new Date(t.due_at).toLocaleString() : 'Assigned task')}</small></span><span className="task-state">{done?'Completed':String(t.status||'pending').replace('_',' ')}</span></label><div className="task-document-area"><b>Task documents</b>{docs.length ? docs.map(doc=><div className="review-row" key={doc.id}><div className="review-info"><b>{doc.title}</b><small>{doc.mime_type || 'Document'} · {doc.created_at ? new Date(doc.created_at).toLocaleString() : ''}</small></div><a className="secondary-btn" href={doc.url} target="_blank" rel="noreferrer">View / Download</a></div>) : <p className="field-hint">No documents attached to this task yet.</p>}<label className="secondary-btn task-document-upload">{uploadingTaskId===t.id?'Uploading…':portal==='Staff'?'Upload completed work / document':'Upload document for Staff'}<input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" disabled={uploadingTaskId===t.id} onChange={e=>uploadTaskDocument(t,e.target.files?.[0],e.target)} hidden/></label></div></div>}) : <p className="empty-state">No tasks assigned.</p>) : tasks.map(t=><label className={'task-row '+(t.done?'done':'')} key={t.id}><input type="checkbox" checked={t.done} onChange={()=>setTasks(rows=>rows.map(x=>x.id===t.id?{...x,done:!x.done}:x))}/><span><b>{t.title}</b><small>{t.detail}</small></span><span className="task-state">{t.done?'Completed':'In progress'}</span></label>)}
    </section>}

    {showUsers && <section className="workspace-panel"><div className="workspace-heading"><div><span className="eyebrow">PEOPLE & ACCESS</span><h2>{page}</h2><p>Role changes must be performed through a verified, server-authorized administration workflow.</p></div><Users/></div>
      <p className="empty-state">No live user directory is connected to this screen yet. Browser-side role changes are disabled to protect account access.</p>
    </section>}

    {showVideo && <section className="workspace-panel"><div className="workspace-heading"><div><span className="eyebrow">ONLINE CONSULTATION</span><h2>Video consultation centre</h2><p>Prepare a scheduled video visit. Live calling is not connected in this demo.</p></div><Video/></div><div className="video-preview"><div className="video-preview-icon"><Video/></div><b>Consultation room preview</b><p>Check the planned visit and confirm readiness before connecting a real video provider.</p><div className="video-controls"><button onClick={()=>notify('Camera test is a preview action; no camera stream is transmitted.')}><Video/> Camera check</button><button onClick={()=>notify('Microphone check is a preview action; no audio is transmitted.')}><Phone/> Audio check</button><button onClick={()=>notify('Room checklist completed in this preview.')}><CheckCircle2/> Mark room ready</button></div></div></section>}

    {showPrescriptions && <section className="workspace-panel"><div className="workspace-heading"><div><span className="eyebrow">CLINICAL DOCUMENTATION</span><h2>{portal==='Doctor'?'Create & upload prescriptions':'Prescriptions'}</h2><p>Prescriptions are separate from medical reports. Doctors can prepare treatment instructions and attach signed files.</p></div><FileText/></div>{portal==='Doctor'&&<form className="workspace-form" onSubmit={async e=>{e.preventDefault();const form=e.currentTarget;const d=new FormData(form);try{if(!accessToken){notify('Sign in as a doctor to issue a prescription.');return;}setBookingBusy(true);const bookingId=d.get('bookingId');const notes=String(d.get('notes')||'').trim();const medicines=notes.split('\n').map(x=>x.trim()).filter(Boolean).map(name=>({name,instructions:'As directed by the prescribing doctor'}));if(!medicines.length)throw new Error('Add at least one medicine and dosage instruction.');let storagePath=null;const file=d.get('file');if(file?.size){const uploaded=await uploadPrivateFile(file,accessToken,'prescriptions');storagePath=uploaded.storagePath;}await apiRequest('/prescriptions',accessToken,{method:'POST',body:JSON.stringify({bookingId,diagnosis:d.get('diagnosis'),medicines,advice:d.get('advice'),notes,storagePath})});const data=await apiRequest('/prescriptions',accessToken);setLivePrescriptions(data.prescriptions||[]);form.reset();notify('Prescription saved to the patient clinical record.');}catch(error){notify('Could not save prescription: '+error.message);}finally{setBookingBusy(false);}}}><label>Patient appointment<select name="bookingId" required><option value="">Select confirmed appointment</option>{liveAppointments.map(a=><option key={a.id} value={a.id}>{a.booking_reference || a.id} · {a.scheduled_at ? new Date(a.scheduled_at).toLocaleString() : 'Appointment'} · Patient {String(a.patient_id).slice(0,7)}</option>)}</select></label><label>Diagnosis<input name="diagnosis" required placeholder="Clinical diagnosis"/></label><label>Medicine, dosage and instructions (one medicine per line)<textarea name="notes" rows="4" required placeholder="Medicine name — dose — frequency — duration"/></label><label>Additional advice<textarea name="advice" rows="3" placeholder="Follow-up and care instructions"/></label><label>Upload signed prescription<input name="file" type="file" accept=".pdf,.jpg,.jpeg,.png"/></label><button className="primary-btn" disabled={bookingBusy}><Plus size={16}/> {bookingBusy?'Saving…':'Save prescription'}</button></form>}{accessToken ? livePrescriptions.map(p=><div className="review-row" key={p.id}><div className="review-info"><b>{p.diagnosis || 'Prescription'}</b><small>{p.advice || p.notes || 'Doctor-issued prescription'} · {new Date(p.created_at).toLocaleDateString()}</small></div>{p.storage_path ? <button className="secondary-btn" onClick={async()=>{try{const d=await apiRequest('/files/signed-url',accessToken,{method:'POST',body:JSON.stringify({storagePath:p.storage_path})});window.open(d.signedUrl,'_blank','noopener,noreferrer')}catch(e){notify('File access failed: '+e.message)}}}>Open signed file</button> : <span className="status-chip pending">Digital record</span>}</div>) : prescriptions.map(p=><div className="review-row" key={p.id}><div className="review-info"><b>{p.title} · {p.patient}</b><small>{p.file} · {p.notes}</small></div><span className="status-chip pending">Preview only</span></div>)}{portal!=='Doctor'&&<p className="field-hint">Your doctor-issued prescriptions will appear here when secure patient records are connected.</p>}</section>}
    {showRecords && <section className="workspace-panel"><div className="workspace-heading"><div><span className="eyebrow">HEALTH LIBRARY</span><h2>{page}</h2><p>Upload and securely store your health documents. Sharing with a doctor is optional.</p></div><FileHeart/></div>{portal==='Patient'&&accessToken&&<form className="workspace-form" onSubmit={async e=>{e.preventDefault();const form=e.currentTarget;const d=new FormData(form);try{setBookingBusy(true);const file=d.get('file');const uploaded=await uploadPrivateFile(file,accessToken,'records');await apiRequest('/medical-records',accessToken,{method:'POST',body:JSON.stringify({title:d.get('title'),category:d.get('category'),storagePath:uploaded.storagePath,mimeType:uploaded.mimeType,fileSizeBytes:uploaded.sizeBytes,recordDate:d.get('recordDate')||null,sharedWithDoctor:d.get('shared')==='on'})});const data=await apiRequest('/medical-records',accessToken);setLiveRecords(data.records||[]);form.reset();notify('Medical record securely uploaded.');}catch(error){notify('Upload failed: '+error.message);}finally{setBookingBusy(false);}}}><label>Document title<input name="title" required placeholder="Blood test report"/></label><label>Category<select name="category"><option>Lab report</option><option>Imaging</option><option>Discharge summary</option><option>Other</option></select></label><label>Record date<input name="recordDate" type="date"/></label><label>File (PDF/JPG/PNG/WebP, max 6 MB)<input name="file" type="file" required accept=".pdf,.jpg,.jpeg,.png"/></label><label><input name="shared" type="checkbox"/> Share this record with my linked doctor</label><button className="primary-btn" disabled={bookingBusy}>{bookingBusy?'Uploading…':'Upload medical record'}</button></form>}{accessToken ? (liveRecords.length ? liveRecords.map(item=><div className="review-row" key={item.id}><div className="review-avatar"><FileText/></div><div className="review-info"><b>{item.title}</b><small>{item.category} · {item.record_date || new Date(item.created_at).toLocaleDateString()}</small></div><button className="secondary-btn" onClick={async()=>{try{const d=await apiRequest('/files/signed-url',accessToken,{method:'POST',body:JSON.stringify({storagePath:item.storage_path})});window.open(d.signedUrl,'_blank','noopener,noreferrer')}catch(e){notify('File access failed: '+e.message)}}}>Open secure file</button></div>) : <p className="empty-state">No medical records have been added yet.</p>) : <p className="field-hint">Sign in to access your private health library.</p>}</section>}

    {showReports && <section className="workspace-panel"><div className="workspace-heading"><div><span className="eyebrow">BUSINESS INTELLIGENCE</span><h2>{page}</h2><p>Review verified platform activity. Unavailable metrics are not estimated.</p></div><TrendingUp/></div><label className="report-filter">Reporting period<select value={reportRange} onChange={e=>setReportRange(e.target.value)}><option>Last 7 days</option><option>Last 30 days</option><option>This quarter</option></select></label><div className="inline-success"><CircleAlert/><div><b>Live reporting is not connected yet</b><p>Reports will populate after verified appointment, registration and support events are available. No sample figures are displayed.</p></div></div></section>}

    {showSettings && <section className="workspace-panel"><div className="workspace-heading"><div><span className="eyebrow">PROFILE & PREFERENCES</span><h2>Workspace settings</h2><p>Update your account details. Changes are saved only when the secure profile API confirms them.</p></div><Settings/></div><div className="workspace-form"><label>Display name<input value={profileName} onChange={e=>{setProfileName(e.target.value);setSaved(false)}}/></label>{portal==='Doctor'&&<><label>Specialty<input value={specialty} onChange={e=>{setSpecialty(e.target.value);setSaved(false)}}/></label><label>Consultation fee (₹)<input type="number" min="0" value={fee} onChange={e=>{setFee(e.target.value);setSaved(false)}}/></label></>}<button className="primary-btn" disabled><Save size={16}/> Profile editing not connected</button>{saved&&<p className="field-hint"><CheckCircle2/> Preview profile saved: {profileName}{portal==='Doctor'?' · '+specialty+' · ₹'+fee:''}</p>}</div></section>}

    {!isOverview&&!isBooking&&!showAppointments&&!showSchedule&&!showApprovals&&!showTasks&&!showUsers&&!showVideo&&!showRecords&&!showPrescriptions&&!showRegionalOps&&!showStaffSupport&&!showReports&&!showSettings&&<section className="workspace-panel"><div className="workspace-heading"><div><span className="eyebrow">{portal.toUpperCase()} WORKSPACE</span><h2>{page}</h2><p>This section is being prepared for the DocBharat preview.</p></div><BriefcaseBusiness/></div><div className="inline-success"><CircleAlert/><div><b>Workspace section</b><p>Use the navigation on the left to open the available demo tools.</p></div></div></section>}
  </div>;
}
