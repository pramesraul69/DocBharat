# DocBharat — Shared AI Project Context

Last updated: 2026-12-04

This file is the shared source of truth for AI assistants helping with DocBharat. Read it at the start of every session before making recommendations or code changes. After any verified work, update this file (or the linked progress log) with the exact change, commit/PR reference, test result, and remaining work.

## Repository

- GitHub: https://github.com/pramesraul69/DocBharat
- Product: DocBharat — doctor booking and telemedicine platform.
- The repository README currently describes an initial React + Vite frontend prototype with five demo portal views.
- The README explicitly says the repository is not yet a production healthcare service. It does not currently establish that real authentication, WhatsApp OTP, appointment persistence, payments, split settlement, video calls, prescription signing, or secure medical-record storage are implemented.
- Do not assume a feature is implemented just because it was discussed or planned. Verify code, database schema, deployment configuration, and live behavior.

## Product requirements and decisions

### Portals
1. Patient
2. Doctor
3. Manager
4. Staff
5. Owner / Super Admin

Use role-based access control. Each portal must have real working functionality, not decorative buttons or demo-only data.

### Patient and doctor workflows
- Patient registration/login, doctor discovery, profiles, appointment booking, cancellation, booking history, and profile management.
- Real doctor registration; collect professional registration details and allow certificate upload (maximum 6 MB as previously requested).
- Manager reviews doctor applications and approves/rejects them.
- Only verified/approved doctors should appear in public search.

### Booking and waiting list
- Railway-style capacity-limited booking.
- Confirm bookings while capacity remains.
- When full, add patients to a waiting list.
- On cancellation, promote the next eligible waiting patient automatically and safely.
- Prevent duplicate/over-capacity bookings; keep an auditable booking status history.

### Authentication and WhatsApp OTP
- User explicitly wants WhatsApp as the notification/OTP channel; do not build email or SMS OTP flows.
- WhatsApp Business is available to the owner, but production OTP delivery and verification must be proven end-to-end.
- Verify Meta/WhatsApp Business configuration, approved template, token handling, webhook, OTP expiry, retry/rate limits, abuse prevention, and secure verification.
- Never put access tokens, app secrets, OTP secrets, phone numbers used as credentials, or environment values in this public repository.

### Payments
- Desired model: automatic split settlement — doctor's share to the doctor's linked account and platform commission to the owner's business account.
- Gateway approval, KYC, linked accounts, fees, settlement timing, refunds, and webhook verification must be confirmed before claiming this works.
- Do not claim Razorpay or any other live payment integration is complete without code and successful test evidence.

### Branding and UX
- Use the approved DocBharat logo and a polished, responsive, Practo-inspired healthcare marketplace design.
- Desktop and mobile must both work.
- Remove demo doctors from production flows; use real verified doctor records.

## Verified status at handover

### Confirmed from the repository README
- React + Vite frontend prototype is described.
- Five demo portal views are described.
- Patient-facing doctor directory and appointment request interface are described.
- Bengali/English selector exists; full translation is not complete.
- README explicitly identifies authentication, WhatsApp OTP, appointment persistence, payment processing, split settlement, video calls, prescription signing, and secure medical-record storage as not provided by the current prototype.

### Must be inspected; do not assume complete
- Supabase project, actual tables, relationships, migrations, RLS policies, and database connectivity.
- Railway services, deployment state, environment variables, domains, logs, and API health.
- Vercel deployment and production build.
- Actual backend/API source code and endpoints.
- WhatsApp OTP send/verify/webhook flow.
- Doctor verification and certificate upload.
- Capacity/queue booking logic and concurrency safety.
- Payment gateway and split settlement.
- Security, privacy, audit logging, backups, and end-to-end tests.

## Collaboration protocol for ChatGPT, Gemini, and the owner

1. At the beginning of each work session, read this file and inspect the current repository state.
2. Treat GitHub code and this file as the shared project record; ChatGPT and Gemini do not automatically share their private chat histories.
3. Before changing code, state the files/services to be changed and the risk. Do not overwrite working features or production data.
4. Prefer separate branches and pull requests for substantial changes. Do not have two assistants edit the same branch/file simultaneously.
5. After verified work, update this file with:
   - Date
   - Assistant/tool
   - What changed (files, database migrations, services)
   - Commit or PR URL
   - Tests actually run and results
   - Remaining blockers
6. Mark each feature as VERIFIED, PARTIAL, NOT IMPLEMENTED, or NOT CHECKED. Never mark a feature complete based only on discussion.
7. Do not commit secrets, API keys, service-role keys, OTP secrets, patient data, or medical records. Keep secrets in approved environment-variable managers.
8. Do not deploy to production, change database schema/data, or alter authentication/payment settings without the owner's explicit approval.

## Current next step

Perform a read-only technical audit of the actual default branch, Supabase, Railway, Vercel, and WhatsApp integration. Produce an evidence-based report with file paths, schema/migration names, endpoint paths, deployment identifiers/status, and test results. Do not modify anything during the audit.


## Progress update — 2026-12-05 (ChatGPT)
- Branch: `feature/professional-auth-signup`
- PR: https://github.com/pramesraul69/DocBharat/pull/9 (open, draft; not merged).
- Commit `0566e7dcd49711b6d17c4c21f89823823fba9b00`: added a Staff Attendance preview panel. The control is browser-local only and is not an official attendance record.
- Commit `ef4e763a538ac44495439918296fe5e79ce10cc8`: removed unreachable/misleading automatic appointment-confirmation UI; booking request remains preview-only and creates no appointment.
- Commit `3e7dfa97fa2a68c5138e96f7e6d3d5cdfaa7a9ae`: added Bengali and Hindi translations for Attendance preview labels and caveats.
- PR description refreshed to describe actual scope and launch blockers. Latest PR state checked before these two commits: open, draft, unmerged, mergeable. Recheck after updates.
- Validation: source-level edits only. No local Vite build, browser E2E, or CI workflow run has been completed. Vercel Preview quota was previously rate-limited.
- Still not verified/implemented as production workflows: backend-enforced role permissions, live doctor application review and certificate storage, persistent staff attendance/rosters, booking capacity and automatic waitlist promotion, real medical record storage, video provider, payment split settlement, and end-to-end WhatsApp OTP (Meta template approval still pending at last check).
- No production deployment, Railway backend deployment, Supabase schema/policy mutation, or PR merge was performed.


## Progress update — 2026-12-15

- Status: PARTIAL — Notice Board UI added on branch `feature/notice-board-publishing`; not merged or deployed.
- Frontend changes: `src/features/dashboards/RoleDashboard.jsx` adds Notice Board access for Owner, Manager, and Staff workspaces. `src/features/dashboards/PortalWorkspace.jsx` loads notices from the existing authenticated `/staff/notices` API, provides Owner/Manager title, body, priority, optional expiry, and Publish controls, and shows active notices to Staff.
- Existing backend inspection: Railway production API already contains GET/POST `/staff/notices`; the current POST handler hardcodes audience to `staff`. The Supabase `public.staff_notices` table exists and RLS is enabled. No database or Railway production changes were made.
- Limitations: Individual-recipient targeting and Manager-to-own-team-only scope are not implemented by the existing backend; this UI currently publishes to the Staff audience supported by that endpoint. These need a separately reviewed backend/schema change before claiming full audience targeting.
- Validation: GitHub source read-back confirmed App.jsx uses PortalWorkspace and the new Notice Board entries are present. A Vite build, browser test, live API publish/read test, merge, and production deployment have not been run.
