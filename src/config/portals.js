const doctors = [];

const portalInfo = {
  Patient: { subtitle: 'Find doctors across India, book chamber visits or consult online', items: ['Overview', 'Find a doctor', 'Book an appointment', 'My appointments', 'Medical records', 'Prescriptions', 'Doctor registration'] },
  Doctor: { subtitle: 'Manage your clinical practice, patients and prescriptions', items: ['Overview', 'Appointments', 'My patients', 'Prescriptions', 'Chamber & availability', 'Video consultations', 'Settings'] },
  Manager: { subtitle: 'Manage assigned states, districts, regional teams and support operations', items: ['Overview', 'Regional operations', 'District network', 'Doctor registration approvals', 'Staff management', 'Staff tasks', 'Support & issues', 'Reports'] },
  Staff: { subtitle: 'Assist patients and doctors, maintain appointment records and coordinate support', items: ['Overview', 'Appointment records', 'My tasks', 'Doctor support', 'Patient support', 'Leave requests', 'Messages'] },
  'Owner Admin': { subtitle: 'Pan-India platform governance, registration audit and performance oversight', items: ['Overview', 'Users & roles', 'State & district network', 'Manager management', 'Staff management', 'Reports & audit logs', 'Settings'] }
};

export { doctors, portalInfo };
