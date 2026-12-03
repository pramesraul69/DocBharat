# DocBharat application structure

This branch is the first structural cleanup step. Keep the existing demo UI available while replacing placeholder behaviour incrementally.

## Product areas

- `auth/`: authentication screens and session lifecycle. OTP delivery is intentionally out of scope for this phase.
- `layouts/`: shared app shell, top bar, sidebar, responsive navigation.
- `features/patient/`: doctor discovery, doctor profile, appointment request/list, medical records, prescriptions.
- `features/doctor/`: doctor profile, schedule/availability, appointments, patient list, prescriptions.
- `features/manager/`: doctor review queue, operational appointments, staff task assignment, reports.
- `features/staff/`: assigned tasks, attendance, leave and messages.
- `features/admin/`: user/role administration, verification, settings, audit views.
- `components/`: reusable cards, forms, dialogs, notices and loading/error/empty states.
- `services/`: typed API client and domain services. UI components must not call the database directly.
- `lib/`: environment parsing, shared constants and safe utilities.
- `styles/`: global tokens and shared styles.

## Delivery order (payments excluded)

1. Establish a stable app shell and route/page map for Patient, Doctor, Manager, Staff and Owner Admin.
2. Separate shared components and portal-specific pages from the current monolithic `App.jsx`.
3. Add a single API client with consistent loading, error and empty states.
4. Connect read-only doctor directory and profile data.
5. Implement appointment creation/list/cancellation with server-side validation and database persistence.
6. Add role-aware access checks and protected medical-record workflows before using real patient data.
7. Add video consultation only after appointment ownership and access rules are enforced.
8. Add tests and production build checks for each milestone.

## Safety and scope

- Do not implement or enable payment, commission, payout, gateway or settlement flows in this phase.
- Do not treat a selected portal in the browser as proof of identity or authorization.
- Never expose Supabase service-role credentials in the browser.
- Do not store real patient data until authentication, authorization, RLS policies, storage rules and audit logging have been reviewed and tested.
- Keep demo content visibly marked as demo until backed by real verified records.
- Do not claim an integration is live until an end-to-end test proves it.
