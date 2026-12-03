const doctors = [
  { name: 'Dr. Ananya Sen', specialty: 'Cardiologist', hospital: 'City Heart Centre', fee: '₹800', rating: '4.9', initials: 'AS', color: 'lavender', exp: '12 years experience', city: 'Kolkata', online: true },
  { name: 'Dr. Rahul Mehta', specialty: 'Dermatologist', hospital: 'SkinCare Clinic', fee: '₹600', rating: '4.8', initials: 'RM', color: 'mint', exp: '9 years experience', city: 'Kolkata', online: true },
  { name: 'Dr. Farah Khan', specialty: 'Paediatrician', hospital: 'Little Steps Hospital', fee: '₹500', rating: '4.9', initials: 'FK', color: 'peach', exp: '11 years experience', city: 'Kolkata', online: true },
  { name: 'Dr. Arjun Das', specialty: 'Neurologist', hospital: 'NeuroLife Institute', fee: '₹1,000', rating: '4.7', initials: 'AD', color: 'blue', exp: '15 years experience', city: 'Kolkata', online: true }
];

const portalInfo = {
  Patient: { subtitle: 'Book chamber visits or consult doctors online', items: ['Overview', 'Find a doctor', 'My appointments', 'Medical records', 'Prescriptions'] },
  Doctor: { subtitle: 'Manage your chamber, patients and video consultations', items: ['Overview', 'Appointments', 'My patients', 'Prescriptions', 'Chamber & availability', 'Video consultations'] },
  Manager: { subtitle: 'Coordinate doctors, bookings and staff operations', items: ['Overview', 'Doctor approvals', 'Appointments', 'Staff tasks', 'Chamber operations', 'Reports'] },
  Staff: { subtitle: 'Support patient visits and daily clinic operations', items: ['Overview', 'My tasks', 'Appointments & check-in', 'Attendance', 'Leave requests', 'Messages'] },
  'Owner Admin': { subtitle: 'Platform-wide administration and oversight', items: ['Overview', 'Users & roles', 'Doctor verification', 'All bookings', 'Chamber & video operations', 'Staff management', 'Reports & audit logs', 'Settings'] }
};

export { doctors, portalInfo };
