const doctors = [
  { name: 'Dr. Ananya Sen', specialty: 'Cardiologist', hospital: 'City Heart Centre', fee: '₹800', rating: '4.9', initials: 'AS', color: 'lavender', exp: '12 years experience' },
  { name: 'Dr. Rahul Mehta', specialty: 'Dermatologist', hospital: 'SkinCare Clinic', fee: '₹600', rating: '4.8', initials: 'RM', color: 'mint', exp: '9 years experience' },
  { name: 'Dr. Farah Khan', specialty: 'Paediatrician', hospital: 'Little Steps Hospital', fee: '₹500', rating: '4.9', initials: 'FK', color: 'peach', exp: '11 years experience' },
  { name: 'Dr. Arjun Das', specialty: 'Neurologist', hospital: 'NeuroLife Institute', fee: '₹1,000', rating: '4.7', initials: 'AD', color: 'blue', exp: '15 years experience' }
];

const portalInfo = {
  Patient: { subtitle: 'Your health, all in one place', items: ['Overview', 'Find a doctor', 'My appointments', 'Medical records', 'Prescriptions', 'Payments'] },
  Doctor: { subtitle: 'Care for patients, manage your practice', items: ['Overview', 'Appointments', 'My patients', 'Prescriptions', 'Availability', 'Earnings'] },
  Manager: { subtitle: 'Coordinate your assigned department', items: ['Overview', 'Doctor approvals', 'Appointments', 'Staff tasks', 'Reports'] },
  Staff: { subtitle: 'Your assigned work and daily tasks', items: ['Overview', 'My tasks', 'Attendance', 'Leave requests', 'Messages'] },
  'Owner Admin': { subtitle: 'Complete platform operations and oversight', items: ['Overview', 'Users & roles', 'Doctor verification', 'Bookings', 'Payments & commission', 'Staff management', 'Reports & audit logs', 'Settings'] }
};
