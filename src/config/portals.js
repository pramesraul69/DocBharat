const doctors = [
  { name: 'Dr. Ananya Sen', specialty: 'Cardiologist', hospital: 'City Heart Centre', fee: '₹800', rating: '4.9', initials: 'AS', color: 'lavender', exp: '12 years experience', city: 'Kolkata', online: true },
  { name: 'Dr. Rahul Mehta', specialty: 'Dermatologist', hospital: 'SkinCare Clinic', fee: '₹600', rating: '4.8', initials: 'RM', color: 'mint', exp: '9 years experience', city: 'Kolkata', online: true },
  { name: 'Dr. Farah Khan', specialty: 'Paediatrician', hospital: 'Little Steps Hospital', fee: '₹500', rating: '4.9', initials: 'FK', color: 'peach', exp: '11 years experience', city: 'Kolkata', online: true },
  { name: 'Dr. Arjun Das', specialty: 'Neurologist', hospital: 'NeuroLife Institute', fee: '₹1,000', rating: '4.7', initials: 'AD', color: 'blue', exp: '15 years experience', city: 'Kolkata', online: true }
];

const portalInfo = {
  Patient: { subtitle: 'Find doctors across India, book chamber visits or consult online', items: ['Overview', 'Find a doctor', 'Book an appointment', 'My appointments', 'Medical records', 'Prescriptions', 'Doctor registration'] },
  Doctor: { subtitle: 'Manage your clinical practice, patients and prescriptions', items: ['Overview', 'Appointments', 'My patients', 'Prescriptions', 'Chamber & availability', 'Video consultations', 'Settings'] },
  Manager: { subtitle: 'Manage assigned states, districts, regional teams and support operations', items: ['Overview', 'Regional operations', 'District network', 'Doctor registration approvals', 'Staff management', 'Staff tasks', 'Support & issues', 'Reports'] },
  Staff: { subtitle: 'Assist patients and doctors, maintain appointment records and coordinate support', items: ['Overview', 'Appointment records', 'My tasks', 'Doctor support', 'Patient support', 'Leave requests', 'Messages'] },
  'Owner Admin': { subtitle: 'Pan-India platform governance, verification and performance oversight', items: ['Overview', 'Users & roles', 'State & district network', 'Manager management', 'Staff management', 'Reports & audit logs', 'Settings'] }
};

export { doctors, portalInfo };
